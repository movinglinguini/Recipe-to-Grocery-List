/**
 * Express server that proxies recipe requests to the Claude API.
 *
 * Why does this exist?
 * The frontend used to call Claude directly from the browser, which required
 * exposing the API key to the client (dangerouslyAllowBrowser: true). That's
 * a non-starter for anything beyond local dev. This server keeps the API key
 * on the server side where it belongs.
 *
 * The server is intentionally thin — it's just a proxy. It receives a prompt,
 * forwards it to Claude, parses the response, and sends back typed JSON. All
 * the "intelligence" (the system prompt, the schema, the validation) lives
 * here so the frontend only needs to make a simple fetch call.
 */
import express from "express";
import cors from "cors";
import Anthropic from "@anthropic-ai/sdk";
import dotenv from "dotenv";

// Load .env from the project root (one level up from /server)
dotenv.config();

const app = express();
const PORT = 3001;

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------

/**
 * CORS is needed during development because the Vite dev server (port 5173)
 * and this Express server (port 3001) are different origins. Without CORS,
 * the browser would block the fetch request.
 *
 * In production you'd typically serve both from the same origin behind a
 * reverse proxy (nginx, Caddy, etc.), making CORS unnecessary. But we keep
 * it here as a safety net.
 */
app.use(cors());

/**
 * express.json() parses incoming request bodies with Content-Type:
 * application/json. Without this, req.body would be undefined.
 */
app.use(express.json());

// ---------------------------------------------------------------------------
// Types (mirrored from the frontend's data/recipes.ts)
// ---------------------------------------------------------------------------

type IngredientCategory =
  | "Produce"
  | "Meat & Seafood"
  | "Dairy"
  | "Pantry"
  | "Spices"
  | "Bakery"
  | "Frozen";

interface Ingredient {
  id: string;
  name: string;
  quantity: string;
  category: IngredientCategory;
}

interface ClaudeRecipeResponse {
  recipeName: string;
  ingredients: {
    name: string;
    quantity: string;
    category: IngredientCategory;
  }[];
  guide: string;
}

// ---------------------------------------------------------------------------
// Claude configuration
// ---------------------------------------------------------------------------

const CLAUDE_MODEL = "claude-sonnet-4-0";

const VALID_CATEGORIES: Set<string> = new Set([
  "Produce",
  "Meat & Seafood",
  "Dairy",
  "Pantry",
  "Spices",
  "Bakery",
  "Frozen",
]);

const SYSTEM_PROMPT = `You are a recipe assistant. Given a user's description of what they want to cook, respond with a JSON object containing the recipe name, a complete grocery list of ingredients, and a step-by-step cooking guide.

You MUST respond with ONLY valid JSON — no markdown fences, no commentary, no extra text. Just the raw JSON object.

The JSON must match this exact schema:
{
  "recipeName": "string — the name of the recipe",
  "ingredients": [
    {
      "name": "string — ingredient name (e.g., 'Chicken breast')",
      "quantity": "string — amount needed (e.g., '2 lbs', '1 cup', '3 cloves')",
      "category": "string — MUST be one of: 'Produce', 'Meat & Seafood', 'Dairy', 'Pantry', 'Spices', 'Bakery', 'Frozen'"
    }
  ],
  "guide": "string — a step-by-step cooking guide in Markdown format"
}

Rules:
- Include ALL ingredients needed, including basics like salt, oil, etc.
- Use practical grocery-store quantities (not "a pinch" — say "to taste" instead)
- Every ingredient MUST have a category from the allowed list above
- Respond with 8–15 ingredients for a typical recipe
- If the user's prompt is vague (e.g., "something Italian"), pick a specific recipe
- The guide should be written in Markdown with numbered steps, prep tips, and cooking times
- Use headers (##), bold for key terms, and keep each step concise but informative
- Include a brief intro paragraph before the steps and any helpful tips at the end`;

// ---------------------------------------------------------------------------
// Anthropic client (lazy init so we can validate the key at call time)
// ---------------------------------------------------------------------------

function getClient(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Missing ANTHROPIC_API_KEY environment variable. " +
        "Add it to your .env file (see .env.example)."
    );
  }
  return new Anthropic({ apiKey });
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

/**
 * POST /api/recipe
 *
 * Accepts: { prompt: string }
 * Returns: { name: string, ingredients: Ingredient[] } | { error: string }
 *
 * This endpoint is the only thing the frontend needs to know about. It
 * encapsulates the entire Claude interaction — prompt construction, API call,
 * response parsing, and validation.
 */
app.post("/api/recipe", async (req, res) => {
  const { prompt } = req.body;

  if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
    res.status(400).json({ error: "A non-empty prompt is required." });
    return;
  }

  try {
    const client = getClient();

    const response = await client.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: prompt.trim() }],
    });

    // Extract the text content from Claude's response
    const textBlock = response.content.find((block) => block.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      res.status(502).json({ error: "Claude did not return a text response." });
      return;
    }

    const rawText = textBlock.text.trim();

    // Defensively strip markdown fences if Claude wraps the JSON
    const cleaned = rawText
      .replace(/^```(?:json)?\s*/, "")
      .replace(/\s*```$/, "");

    let parsed: ClaudeRecipeResponse;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      res.status(502).json({
        error:
          "Claude returned invalid JSON. This can happen occasionally — try again.",
      });
      return;
    }

    // Runtime validation
    if (
      typeof parsed.recipeName !== "string" ||
      !Array.isArray(parsed.ingredients)
    ) {
      res.status(502).json({
        error: "Claude returned JSON that doesn't match the expected schema.",
      });
      return;
    }

    // Map to typed Ingredient[], filtering out any hallucinated categories
    const recipeSlug = parsed.recipeName.toLowerCase().replace(/\s+/g, "-");
    const ingredients: Ingredient[] = parsed.ingredients
      .filter(
        (ing) => ing.name && ing.quantity && VALID_CATEGORIES.has(ing.category)
      )
      .map((ing, index) => ({
        id: `${recipeSlug}-${index}`,
        name: ing.name,
        quantity: ing.quantity,
        category: ing.category as IngredientCategory,
      }));

    if (ingredients.length === 0) {
      res.json(null);
      return;
    }

    res.json({
      name: parsed.recipeName,
      ingredients,
      guide: typeof parsed.guide === "string" ? parsed.guide : null,
    });
  } catch (err) {
    console.error("Error calling Claude API:", err);
    const message =
      err instanceof Error ? err.message : "Internal server error";
    res.status(500).json({ error: message });
  }
});

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------

app.listen(PORT, () => {
  console.log(`Recipe API server running on http://localhost:${PORT}`);
});
