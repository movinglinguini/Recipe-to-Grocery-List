import { useState, useCallback, useRef, useMemo } from "react";
import type { Ingredient } from "../data/recipes";
import { fetchRecipeFromClaude } from "../services/recipeApi";

const GROCERY_LIST_STORAGE_KEY = "recipe-grocery:groceryList";

interface GroceryListState {
  prompt: string;
  recipeName: string | null;
  ingredients: Ingredient[];
  selectedIds: Set<string>;
  guide: string | null;
  searched: boolean;
  loading: boolean;
  error: string | null;
}

/**
 * The subset of GroceryListState that we persist to localStorage.
 *
 * We deliberately exclude ephemeral UI state (loading, error, searched) —
 * those only make sense during a live session. What we DO save is the data
 * the user would lose on a page refresh: the recipe they found and which
 * items they had selected.
 *
 * Note: selectedIds is stored as string[] because Set doesn't serialize
 * to JSON — JSON.stringify(new Set(['a'])) produces "{}", not '["a"]'.
 */
interface PersistedGroceryList {
  recipeName: string | null;
  ingredients: Ingredient[];
  selectedIds: string[];
  guide: string | null;
}

function saveGroceryListToStorage(state: GroceryListState): void {
  try {
    const toSave: PersistedGroceryList = {
      recipeName: state.recipeName,
      ingredients: state.ingredients,
      selectedIds: Array.from(state.selectedIds),
      guide: state.guide,
    };
    localStorage.setItem(GROCERY_LIST_STORAGE_KEY, JSON.stringify(toSave));
  } catch {
    // localStorage might be full or disabled — fail silently.
    // The app works fine without persistence; it's a nice-to-have.
  }
}

function loadGroceryListFromStorage(): Partial<GroceryListState> {
  try {
    const raw = localStorage.getItem(GROCERY_LIST_STORAGE_KEY);
    if (!raw) return {};

    const parsed: PersistedGroceryList = JSON.parse(raw);

    // Validate the shape — if someone tampered with localStorage or the
    // schema changed between deploys, we don't want to crash on mount.
    if (!Array.isArray(parsed.ingredients) || !Array.isArray(parsed.selectedIds)) {
      return {};
    }

    return {
      recipeName: parsed.recipeName ?? null,
      ingredients: parsed.ingredients,
      selectedIds: new Set(parsed.selectedIds),
      guide: parsed.guide ?? null,
      searched: parsed.recipeName != null,
    };
  } catch {
    // Corrupt JSON, missing fields, etc. — start fresh.
    return {};
  }
}

export function useGroceryList() {
  const [state, setState] = useState<GroceryListState>(() => {
    const restored = loadGroceryListFromStorage();
    return {
      prompt: "",
      recipeName: null,
      ingredients: [],
      selectedIds: new Set<string>(),
      guide: null,
      searched: false,
      loading: false,
      error: null,
      ...restored,
    };
  });

  const promptRef = useRef(state.prompt);

  const setPrompt = useCallback((prompt: string) => {
    promptRef.current = prompt;
    setState((prev) => ({ ...prev, prompt }));
  }, []);

  /**
   * search is now async — it fires off an API call to Claude, then updates
   * state when the response arrives. We manage three phases:
   *   1. "loading" — clear previous results, show spinner
   *   2. "success" — populate ingredients + select all
   *   3. "error" — show a user-friendly message
   *
   * Why useCallback with state.prompt in the dependency array?
   * We need the latest prompt value when the function runs, but we also
   * want a stable reference so child components don't re-render just
   * because this function was re-created. The dependency on state.prompt
   * means we get a new function only when the prompt actually changes.
   */
  const search = useCallback(async () => {
    setState((prev) => ({
      ...prev,
      loading: true,
      error: null,
      searched: false,
    }));

    try {
      const result = await fetchRecipeFromClaude(promptRef.current);

      if (result) {
        const allIds = new Set(result.ingredients.map((i) => i.id));
        const nextState: GroceryListState = {
          prompt: promptRef.current,
          recipeName: result.name,
          ingredients: result.ingredients,
          selectedIds: allIds,
          guide: result.guide,
          searched: true,
          loading: false,
          error: null,
        };
        setState(nextState);
        saveGroceryListToStorage(nextState);
      } else {
        const nextState: GroceryListState = {
          prompt: promptRef.current,
          recipeName: null,
          ingredients: [],
          selectedIds: new Set(),
          guide: null,
          searched: true,
          loading: false,
          error: null,
        };
        setState(nextState);
        saveGroceryListToStorage(nextState);
      }
    } catch (err) {
      setState((prev) => ({
        ...prev,
        recipeName: null,
        ingredients: [],
        selectedIds: new Set(),
        guide: null,
        searched: true,
        loading: false,
        error:
          err instanceof Error
            ? err.message
            : "Something went wrong. Please try again.",
      }));
    }
  }, []);

  const toggleItem = useCallback((id: string) => {
    setState((prev) => {
      const next = new Set(prev.selectedIds);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return { ...prev, selectedIds: next };
    });
  }, []);

  const selectAll = useCallback(() => {
    setState((prev) => ({
      ...prev,
      selectedIds: new Set(prev.ingredients.map((i) => i.id)),
    }));
  }, []);

  const deselectAll = useCallback(() => {
    setState((prev) => ({ ...prev, selectedIds: new Set() }));
  }, []);

  const selectedIngredients = useMemo(
    () => state.ingredients.filter((i) => state.selectedIds.has(i.id)),
    [state.ingredients, state.selectedIds]
  );

  const groupedSelected = useMemo(() => {
    const groups: Record<string, Ingredient[]> = {};
    for (const item of selectedIngredients) {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    }
    return groups;
  }, [selectedIngredients]);

  return {
    prompt: state.prompt,
    recipeName: state.recipeName,
    ingredients: state.ingredients,
    selectedIds: state.selectedIds,
    guide: state.guide,
    searched: state.searched,
    loading: state.loading,
    error: state.error,
    selectedIngredients,
    groupedSelected,
    setPrompt,
    search,
    toggleItem,
    selectAll,
    deselectAll,
  };
}
