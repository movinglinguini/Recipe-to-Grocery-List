import { useState, useCallback, useMemo } from "react";

const STORAGE_KEY = "recipe-grocery:savedGuides";

export interface SavedGuide {
  recipeName: string;
  guide: string;
  savedAt: number;
}

/**
 * useSavedGuides — manages a collection of saved recipe guides.
 *
 * This follows the same pattern as useShoppingCart: state lives in the hook,
 * persistence is handled via localStorage, and the hook exposes a minimal
 * API of data + callbacks.
 *
 * Design notes:
 * - We key saved guides by recipeName for deduplication. If you save a guide
 *   for "Spaghetti Bolognese" twice, it updates the existing one rather than
 *   creating a duplicate. This matches user expectations — saving is idempotent.
 * - `viewingIndex` tracks which saved guide the user is looking at.
 *   null means "show the current recipe's guide" (the one from the latest search).
 *   A number means "show the saved guide at this index."
 * - We reset viewingIndex to null whenever the hook consumer tells us
 *   the active recipe changed, so a new search always shows the fresh guide.
 */

function loadFromStorage(): SavedGuide[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    // Validate each entry has the expected shape
    return parsed.filter(
      (entry: unknown): entry is SavedGuide =>
        typeof entry === "object" &&
        entry !== null &&
        typeof (entry as SavedGuide).recipeName === "string" &&
        typeof (entry as SavedGuide).guide === "string" &&
        typeof (entry as SavedGuide).savedAt === "number"
    );
  } catch {
    return [];
  }
}

function saveToStorage(guides: SavedGuide[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(guides));
  } catch {
    // localStorage full or disabled — fail silently, same pattern as useGroceryList
  }
}

export function useSavedGuides() {
  const [savedGuides, setSavedGuides] = useState<SavedGuide[]>(loadFromStorage);
  const [viewingIndex, setViewingIndex] = useState<number | null>(null);

  /**
   * Save a guide. If a guide for this recipe already exists, update it.
   * Otherwise append a new entry.
   *
   * Why useCallback? This gets passed down to RecipeGuide as a prop.
   * Without useCallback, a new function reference is created on every render,
   * which would defeat the memo() wrapping on RecipeGuide.
   */
  const saveGuide = useCallback((recipeName: string, guide: string) => {
    setSavedGuides((prev) => {
      const existingIndex = prev.findIndex(
        (g) => g.recipeName === recipeName
      );

      let next: SavedGuide[];
      if (existingIndex >= 0) {
        // Update existing — preserves position in the list
        next = prev.map((g, i) =>
          i === existingIndex
            ? { recipeName, guide, savedAt: Date.now() }
            : g
        );
      } else {
        next = [...prev, { recipeName, guide, savedAt: Date.now() }];
      }

      saveToStorage(next);
      return next;
    });
  }, []);

  const deleteGuide = useCallback((index: number) => {
    setSavedGuides((prev) => {
      const next = prev.filter((_, i) => i !== index);
      saveToStorage(next);
      return next;
    });

    // If we were viewing the deleted guide, go back to the current recipe
    setViewingIndex((prev) => {
      if (prev === null) return null;
      if (prev === index) return null;
      // If we deleted a guide before the one we're viewing, shift index down
      if (prev > index) return prev - 1;
      return prev;
    });
  }, []);

  /**
   * Check if a recipe name already has a saved guide.
   * We use useMemo to create a Set for O(1) lookups — if you have many
   * saved guides, this avoids scanning the array on every render.
   */
  const savedRecipeNames = useMemo(
    () => new Set(savedGuides.map((g) => g.recipeName)),
    [savedGuides]
  );

  const isAlreadySaved = useCallback(
    (recipeName: string) => savedRecipeNames.has(recipeName),
    [savedRecipeNames]
  );

  /**
   * Reset the viewing index. Call this when a new recipe search completes
   * so the user sees the fresh guide instead of a stale saved one.
   */
  const resetViewing = useCallback(() => {
    setViewingIndex(null);
  }, []);

  return {
    savedGuides,
    viewingIndex,
    setViewingIndex,
    saveGuide,
    deleteGuide,
    isAlreadySaved,
    resetViewing,
  };
}
