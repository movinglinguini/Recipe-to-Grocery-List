import { useState, useCallback, useMemo } from "react";
import type { Ingredient, IngredientCategory } from "../data/recipes";

const CART_STORAGE_KEY = "recipe-grocery:shoppingCart";

/**
 * A single entry in the shopping cart.
 *
 * Why `sources` instead of a single recipe name?
 * The same ingredient (e.g. "Garlic") can appear in multiple recipes. Rather
 * than showing duplicate lines, we aggregate them: one cart item per unique
 * ingredient name + category, with a `sources` array tracking which recipe
 * contributed it and how much.
 *
 * The `cartId` is a stable key derived from the normalized ingredient name
 * and category — this means "Garlic / Produce" from spaghetti bolognese and
 * "Garlic / Produce" from caesar salad will merge into one CartItem.
 */
export interface CartItemSource {
  recipeName: string;
  quantity: string;
}

export interface CartItem {
  cartId: string;
  name: string;
  category: IngredientCategory;
  sources: CartItemSource[];
}

/**
 * Generates a stable cart ID from an ingredient name and category.
 *
 * Why normalize? Because AI-generated recipes might return "garlic" vs
 * "Garlic" — lowercasing + trimming prevents false duplicates.
 */
function makeCartId(name: string, category: string): string {
  return `${name.trim().toLowerCase()}::${category.trim().toLowerCase()}`;
}

/**
 * Saves the cart Map to localStorage as an array of [key, value] entries.
 *
 * Why entries instead of Object.fromEntries?
 * Map preserves insertion order and allows any string key. Converting to
 * entries and back is the lossless round-trip. Object.fromEntries would also
 * work here (since our keys are strings), but entries are the canonical
 * Map serialization pattern — it's good to be consistent.
 */
function saveCartToStorage(cartMap: Map<string, CartItem>): void {
  try {
    const entries = Array.from(cartMap.entries());
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // localStorage full or disabled — fail silently
  }
}

function loadCartFromStorage(): Map<string, CartItem> {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return new Map();

    const entries: [string, CartItem][] = JSON.parse(raw);

    // Sanity check: must be an array of pairs
    if (!Array.isArray(entries)) return new Map();

    return new Map(entries);
  } catch {
    return new Map();
  }
}

export function useShoppingCart() {
  /**
   * Internal state: a Map from cartId -> CartItem.
   *
   * Why a Map instead of an array?
   * - O(1) lookups when checking for duplicates during addItems
   * - O(1) deletes when removing a single item
   * - We convert to an array (via useMemo) only for rendering
   *
   * You might be tempted to use an array and .find() for dedup, but that's
   * O(n) per ingredient added. With a Map, adding 50 ingredients from a big
   * recipe is still fast.
   */
  const [cartMap, setCartMap] = useState<Map<string, CartItem>>(
    () => loadCartFromStorage()
  );

  /**
   * addItems — merges selected ingredients from a recipe into the cart.
   *
   * For each ingredient:
   * 1. Compute its cartId (normalized name + category)
   * 2. If it already exists in the cart, append this recipe as a new source
   *    (but only if this recipe isn't already listed — prevents double-adds)
   * 3. If it's new, create a fresh CartItem
   */
  const addItems = useCallback(
    (recipeName: string, ingredients: Ingredient[]) => {
      setCartMap((prev) => {
        const next = new Map(prev);

        for (const ingredient of ingredients) {
          const cartId = makeCartId(ingredient.name, ingredient.category);
          const existing = next.get(cartId);

          if (existing) {
            const alreadyHasRecipe = existing.sources.some(
              (s) => s.recipeName === recipeName
            );
            if (!alreadyHasRecipe) {
              next.set(cartId, {
                ...existing,
                sources: [
                  ...existing.sources,
                  { recipeName, quantity: ingredient.quantity },
                ],
              });
            }
          } else {
            next.set(cartId, {
              cartId,
              name: ingredient.name,
              category: ingredient.category as IngredientCategory,
              sources: [{ recipeName, quantity: ingredient.quantity }],
            });
          }
        }

        saveCartToStorage(next);
        return next;
      });
    },
    []
  );

  const removeItem = useCallback((cartId: string) => {
    setCartMap((prev) => {
      const next = new Map(prev);
      next.delete(cartId);
      saveCartToStorage(next);
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    const empty = new Map<string, CartItem>();
    setCartMap(empty);
    saveCartToStorage(empty);
  }, []);

  /**
   * Derived state: cart items grouped by category, ready for rendering.
   *
   * We derive this with useMemo so the grouping only recomputes when the
   * cart actually changes — not on every render of the parent component.
   */
  const cartItems = useMemo(() => Array.from(cartMap.values()), [cartMap]);

  const groupedCartItems = useMemo(() => {
    const groups: Record<string, CartItem[]> = {};
    for (const item of cartItems) {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    }
    return groups;
  }, [cartItems]);

  const totalItemCount = cartItems.length;

  return {
    cartItems,
    groupedCartItems,
    totalItemCount,
    addItems,
    removeItem,
    clearCart,
  };
}
