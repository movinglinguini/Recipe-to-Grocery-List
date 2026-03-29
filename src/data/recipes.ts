/**
 * Mock recipe database.
 *
 * Each entry maps a set of keywords to a list of categorised ingredients.
 * The lookup function below does a simple keyword match against the user's
 * prompt -- no AI needed. The categories let us group the final grocery list
 * in a way that mirrors how a real grocery store is laid out.
 */

export interface Ingredient {
  id: string;
  name: string;
  quantity: string;
  category: IngredientCategory;
}

export type IngredientCategory =
  | "Produce"
  | "Meat & Seafood"
  | "Dairy"
  | "Pantry"
  | "Spices"
  | "Bakery"
  | "Frozen";

interface RecipeEntry {
  keywords: string[];
  name: string;
  ingredients: Omit<Ingredient, "id">[];
}

const recipeDatabase: RecipeEntry[] = [
  {
    keywords: ["spaghetti", "bolognese", "bolognaise", "pasta meat sauce"],
    name: "Spaghetti Bolognese",
    ingredients: [
      { name: "Spaghetti", quantity: "1 lb", category: "Pantry" },
      { name: "Ground beef", quantity: "1 lb", category: "Meat & Seafood" },
      { name: "Crushed tomatoes", quantity: "28 oz can", category: "Pantry" },
      { name: "Onion", quantity: "1 large", category: "Produce" },
      { name: "Garlic", quantity: "4 cloves", category: "Produce" },
      { name: "Carrot", quantity: "2 medium", category: "Produce" },
      { name: "Celery", quantity: "2 stalks", category: "Produce" },
      { name: "Olive oil", quantity: "2 tbsp", category: "Pantry" },
      { name: "Dried oregano", quantity: "1 tsp", category: "Spices" },
      { name: "Dried basil", quantity: "1 tsp", category: "Spices" },
      { name: "Salt", quantity: "to taste", category: "Spices" },
      { name: "Black pepper", quantity: "to taste", category: "Spices" },
      { name: "Parmesan cheese", quantity: "1/2 cup grated", category: "Dairy" },
    ],
  },
  {
    keywords: ["chicken", "stir fry", "stir-fry", "stirfry"],
    name: "Chicken Stir Fry",
    ingredients: [
      { name: "Chicken breast", quantity: "1.5 lbs", category: "Meat & Seafood" },
      { name: "Soy sauce", quantity: "3 tbsp", category: "Pantry" },
      { name: "Sesame oil", quantity: "1 tbsp", category: "Pantry" },
      { name: "Cornstarch", quantity: "1 tbsp", category: "Pantry" },
      { name: "Bell pepper", quantity: "2 mixed colors", category: "Produce" },
      { name: "Broccoli", quantity: "2 cups florets", category: "Produce" },
      { name: "Snap peas", quantity: "1 cup", category: "Produce" },
      { name: "Garlic", quantity: "3 cloves", category: "Produce" },
      { name: "Fresh ginger", quantity: "1 tbsp minced", category: "Produce" },
      { name: "Green onion", quantity: "4 stalks", category: "Produce" },
      { name: "Rice", quantity: "2 cups", category: "Pantry" },
      { name: "Vegetable oil", quantity: "2 tbsp", category: "Pantry" },
    ],
  },
  {
    keywords: ["tacos", "taco", "mexican"],
    name: "Tacos",
    ingredients: [
      { name: "Ground beef", quantity: "1 lb", category: "Meat & Seafood" },
      { name: "Taco seasoning", quantity: "1 packet", category: "Spices" },
      { name: "Taco shells", quantity: "12 count", category: "Pantry" },
      { name: "Shredded lettuce", quantity: "2 cups", category: "Produce" },
      { name: "Tomato", quantity: "2 medium", category: "Produce" },
      { name: "Shredded cheddar", quantity: "1 cup", category: "Dairy" },
      { name: "Sour cream", quantity: "8 oz", category: "Dairy" },
      { name: "Avocado", quantity: "2", category: "Produce" },
      { name: "Lime", quantity: "2", category: "Produce" },
      { name: "Cilantro", quantity: "1 bunch", category: "Produce" },
      { name: "Salsa", quantity: "16 oz jar", category: "Pantry" },
    ],
  },
  {
    keywords: ["pizza", "margherita"],
    name: "Homemade Pizza",
    ingredients: [
      { name: "Pizza dough", quantity: "1 lb", category: "Bakery" },
      { name: "Tomato sauce", quantity: "1 cup", category: "Pantry" },
      { name: "Mozzarella cheese", quantity: "8 oz", category: "Dairy" },
      { name: "Fresh basil", quantity: "1 bunch", category: "Produce" },
      { name: "Olive oil", quantity: "2 tbsp", category: "Pantry" },
      { name: "Garlic", quantity: "2 cloves", category: "Produce" },
      { name: "Dried oregano", quantity: "1 tsp", category: "Spices" },
      { name: "Red pepper flakes", quantity: "1/2 tsp", category: "Spices" },
      { name: "Parmesan cheese", quantity: "1/4 cup grated", category: "Dairy" },
    ],
  },
  {
    keywords: ["caesar", "salad"],
    name: "Caesar Salad",
    ingredients: [
      { name: "Romaine lettuce", quantity: "2 heads", category: "Produce" },
      { name: "Parmesan cheese", quantity: "1/2 cup shaved", category: "Dairy" },
      { name: "Croutons", quantity: "1 cup", category: "Bakery" },
      { name: "Lemon", quantity: "1", category: "Produce" },
      { name: "Garlic", quantity: "2 cloves", category: "Produce" },
      { name: "Anchovy paste", quantity: "1 tsp", category: "Pantry" },
      { name: "Dijon mustard", quantity: "1 tsp", category: "Pantry" },
      { name: "Olive oil", quantity: "1/3 cup", category: "Pantry" },
      { name: "Egg yolk", quantity: "1", category: "Dairy" },
      { name: "Black pepper", quantity: "to taste", category: "Spices" },
    ],
  },
  {
    keywords: ["pancake", "pancakes", "breakfast"],
    name: "Fluffy Pancakes",
    ingredients: [
      { name: "All-purpose flour", quantity: "1.5 cups", category: "Pantry" },
      { name: "Milk", quantity: "1.25 cups", category: "Dairy" },
      { name: "Egg", quantity: "1 large", category: "Dairy" },
      { name: "Butter", quantity: "3 tbsp melted", category: "Dairy" },
      { name: "Sugar", quantity: "2 tbsp", category: "Pantry" },
      { name: "Baking powder", quantity: "2 tsp", category: "Pantry" },
      { name: "Salt", quantity: "1/2 tsp", category: "Spices" },
      { name: "Vanilla extract", quantity: "1 tsp", category: "Pantry" },
      { name: "Maple syrup", quantity: "to serve", category: "Pantry" },
      { name: "Fresh berries", quantity: "1 cup", category: "Produce" },
    ],
  },
  {
    keywords: ["curry", "indian", "tikka", "masala"],
    name: "Chicken Tikka Masala",
    ingredients: [
      { name: "Chicken thighs", quantity: "2 lbs", category: "Meat & Seafood" },
      { name: "Plain yogurt", quantity: "1 cup", category: "Dairy" },
      { name: "Heavy cream", quantity: "1 cup", category: "Dairy" },
      { name: "Crushed tomatoes", quantity: "14 oz can", category: "Pantry" },
      { name: "Onion", quantity: "1 large", category: "Produce" },
      { name: "Garlic", quantity: "4 cloves", category: "Produce" },
      { name: "Fresh ginger", quantity: "1 tbsp minced", category: "Produce" },
      { name: "Garam masala", quantity: "2 tsp", category: "Spices" },
      { name: "Cumin", quantity: "1 tsp", category: "Spices" },
      { name: "Turmeric", quantity: "1 tsp", category: "Spices" },
      { name: "Paprika", quantity: "1 tsp", category: "Spices" },
      { name: "Basmati rice", quantity: "2 cups", category: "Pantry" },
      { name: "Cilantro", quantity: "for garnish", category: "Produce" },
      { name: "Naan bread", quantity: "4 pieces", category: "Bakery" },
    ],
  },
  {
    keywords: ["burger", "hamburger", "cheeseburger"],
    name: "Classic Cheeseburger",
    ingredients: [
      { name: "Ground beef (80/20)", quantity: "2 lbs", category: "Meat & Seafood" },
      { name: "Burger buns", quantity: "6", category: "Bakery" },
      { name: "American cheese slices", quantity: "6", category: "Dairy" },
      { name: "Lettuce", quantity: "1 head", category: "Produce" },
      { name: "Tomato", quantity: "2 large", category: "Produce" },
      { name: "Red onion", quantity: "1", category: "Produce" },
      { name: "Dill pickles", quantity: "1 jar", category: "Pantry" },
      { name: "Ketchup", quantity: "1 bottle", category: "Pantry" },
      { name: "Mustard", quantity: "1 bottle", category: "Pantry" },
      { name: "Salt", quantity: "to taste", category: "Spices" },
      { name: "Black pepper", quantity: "to taste", category: "Spices" },
    ],
  },
  {
    keywords: ["salmon", "fish", "baked salmon", "grilled salmon"],
    name: "Baked Salmon",
    ingredients: [
      { name: "Salmon fillets", quantity: "4 (6 oz each)", category: "Meat & Seafood" },
      { name: "Lemon", quantity: "2", category: "Produce" },
      { name: "Garlic", quantity: "4 cloves", category: "Produce" },
      { name: "Fresh dill", quantity: "1 bunch", category: "Produce" },
      { name: "Olive oil", quantity: "2 tbsp", category: "Pantry" },
      { name: "Butter", quantity: "2 tbsp", category: "Dairy" },
      { name: "Asparagus", quantity: "1 bunch", category: "Produce" },
      { name: "Salt", quantity: "to taste", category: "Spices" },
      { name: "Black pepper", quantity: "to taste", category: "Spices" },
      { name: "Paprika", quantity: "1/2 tsp", category: "Spices" },
    ],
  },
  {
    keywords: ["soup", "tomato soup"],
    name: "Creamy Tomato Soup",
    ingredients: [
      { name: "Crushed tomatoes", quantity: "28 oz can", category: "Pantry" },
      { name: "Heavy cream", quantity: "1/2 cup", category: "Dairy" },
      { name: "Onion", quantity: "1 medium", category: "Produce" },
      { name: "Garlic", quantity: "3 cloves", category: "Produce" },
      { name: "Butter", quantity: "2 tbsp", category: "Dairy" },
      { name: "Chicken broth", quantity: "2 cups", category: "Pantry" },
      { name: "Fresh basil", quantity: "1/4 cup", category: "Produce" },
      { name: "Sugar", quantity: "1 tsp", category: "Pantry" },
      { name: "Salt", quantity: "to taste", category: "Spices" },
      { name: "Black pepper", quantity: "to taste", category: "Spices" },
      { name: "Crusty bread", quantity: "1 loaf", category: "Bakery" },
    ],
  },
];

/**
 * Given a user prompt like "I want to make spaghetti bolognese",
 * find the best matching recipe and return its ingredients with unique IDs.
 *
 * The matching is intentionally simple: we lowercase both the prompt and each
 * recipe's keywords, then score by how many keywords appear in the prompt.
 * The recipe with the highest score wins. If nothing matches, we return null.
 */
export function findRecipe(
  prompt: string
): { name: string; ingredients: Ingredient[] } | null {
  const normalised = prompt.toLowerCase();

  let bestMatch: RecipeEntry | null = null;
  let bestScore = 0;

  for (const entry of recipeDatabase) {
    const score = entry.keywords.reduce((acc, keyword) => {
      return acc + (normalised.includes(keyword) ? 1 : 0);
    }, 0);

    if (score > bestScore) {
      bestScore = score;
      bestMatch = entry;
    }
  }

  if (!bestMatch || bestScore === 0) return null;

  return {
    name: bestMatch.name,
    ingredients: bestMatch.ingredients.map((ing, index) => ({
      ...ing,
      id: `${bestMatch!.name.toLowerCase().replace(/\s+/g, "-")}-${index}`,
    })),
  };
}
