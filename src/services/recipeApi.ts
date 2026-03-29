/**
 * recipeApi — calls our backend proxy to generate a recipe and grocery list.
 *
 * Why a dedicated service file?
 * Separation of concerns: the hook manages React state transitions (loading,
 * error, success), while this module owns the network call and response
 * parsing. If we ever swap to a different backend, add caching, or change
 * the API shape, only this file changes — the hook and components stay
 * untouched.
 *
 * Architecture note:
 * This file used to import @anthropic-ai/sdk and call Claude directly from
 * the browser (with dangerouslyAllowBrowser: true). Now it calls our own
 * Express backend at /api/recipe, which proxies the request to Claude
 * server-side. The API key never touches the browser.
 *
 * The /api/recipe URL is relative — in development, Vite's proxy forwards
 * it to localhost:3001 (where our Express server runs). In production, a
 * reverse proxy (nginx, Caddy, etc.) would handle the routing.
 */
import type { Ingredient } from "../data/recipes";

/**
 * Calls our backend to generate a recipe from a user prompt.
 *
 * Returns the recipe name and a typed Ingredient[] array with generated IDs,
 * or null if no recipe could be generated.
 */
export interface RecipeResult {
  name: string;
  ingredients: Ingredient[];
  guide: string | null;
}

export async function fetchRecipeFromClaude(
  prompt: string
): Promise<RecipeResult | null> {
  const response = await fetch("/api/recipe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });

  // If the server returned an error status, try to extract the message
  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);
    const message =
      errorBody?.error ?? `Server error (${response.status})`;
    throw new Error(message);
  }

  // The server returns null when Claude couldn't produce a valid recipe
  const data = await response.json();
  if (!data) {
    return null;
  }

  return data as RecipeResult;
}
