import {
  Box,
  Container,
  Heading,
  Text,
  SimpleGrid,
  VStack,
  Spinner,
  Button,
  Separator,
} from "@chakra-ui/react";
import { useGroceryList } from "./hooks/useGroceryList";
import { useShoppingCart } from "./hooks/useShoppingCart";
import { useSavedGuides } from "./hooks/useSavedGuides";
import { RecipeSearch } from "./components/RecipeSearch";
import { IngredientList } from "./components/IngredientList";
import { GroceryList } from "./components/GroceryList";
import { RecipeGuide } from "./components/RecipeGuide";
import { ShoppingCart } from "./components/ShoppingCart";

/**
 * App — the top-level orchestrator.
 *
 * State is split across two hooks, each with a clear responsibility:
 *   - useGroceryList: the ephemeral search-and-select flow for a single recipe
 *   - useShoppingCart: the persistent cart that accumulates across searches
 *
 * Layout strategy:
 * - Top section: search bar + recipe results (ingredient picker + preview)
 * - "Add to Cart" button bridges the two sections
 * - Bottom section: persistent shopping cart with all accumulated items
 *
 * The two-hook approach keeps each piece focused. The grocery list hook
 * doesn't need to know about the cart, and the cart hook doesn't need to
 * know about search state. App.tsx is the only place that connects them
 * — when the user clicks "Add to Cart", we read selectedIngredients from
 * useGroceryList and pass them to addItems from useShoppingCart.
 */
function App() {
  const {
    prompt,
    recipeName,
    ingredients,
    selectedIds,
    selectedIngredients,
    guide,
    searched,
    loading,
    error,
    groupedSelected,
    setPrompt,
    search,
    toggleItem,
    selectAll,
    deselectAll,
  } = useGroceryList();

  const {
    groupedCartItems,
    totalItemCount,
    addItems,
    removeItem,
    clearCart,
  } = useShoppingCart();

  const {
    savedGuides,
    viewingIndex,
    setViewingIndex,
    saveGuide,
    deleteGuide,
    isAlreadySaved,
    resetViewing,
  } = useSavedGuides();

  /**
   * Wrap the search call to also reset the saved-guide viewer.
   * When the user searches for a new recipe, we want them to see
   * the freshly generated guide — not whichever saved guide they
   * had selected before.
   */
  const handleSearch = async () => {
    resetViewing();
    await search();
  };

  const handleAddToCart = () => {
    if (recipeName && selectedIngredients.length > 0) {
      addItems(recipeName, selectedIngredients);
    }
  };

  return (
    <Container maxW="6xl" py={8} px={4}>
      <VStack gap={8} align="stretch">
        {/* Header */}
        <Box textAlign="center">
          <Heading size="2xl" mb={2}>
            Recipe to Grocery List
          </Heading>
          <Text color="fg.muted" fontSize="lg">
            Search for recipes, pick your ingredients, and build a shopping
            list across multiple meals.
          </Text>
        </Box>

        {/* Search */}
        <RecipeSearch
          prompt={prompt}
          loading={loading}
          onPromptChange={setPrompt}
          onSearch={handleSearch}
        />

        {/* Loading state */}
        {loading && (
          <Box
            p={8}
            borderWidth="1px"
            borderRadius="lg"
            textAlign="center"
            borderColor="border"
          >
            <VStack gap={3}>
              <Spinner size="lg" color="purple.500" />
              <Text color="fg.muted">
                Generating your recipe and grocery list...
              </Text>
            </VStack>
          </Box>
        )}

        {/* Error state */}
        {error && (
          <Box
            p={6}
            borderWidth="1px"
            borderRadius="lg"
            borderColor="red.500"
            bg="red.50"
            _dark={{ bg: "red.900/20" }}
          >
            <Text color="red.600" _dark={{ color: "red.300" }} fontWeight="medium">
              {error}
            </Text>
          </Box>
        )}

        {/* No results feedback */}
        {searched && !loading && !error && !recipeName && (
          <Box
            p={6}
            borderWidth="1px"
            borderRadius="lg"
            textAlign="center"
            borderColor="border"
          >
            <Text color="fg.muted">
              No recipe found. Try describing a dish like "spicy shrimp tacos"
              or "mushroom risotto".
            </Text>
          </Box>
        )}

        {/* Results: ingredient picker + grocery list preview side by side */}
        {recipeName && ingredients.length > 0 && (
          <VStack gap={6} align="stretch">
            <SimpleGrid columns={{ base: 1, lg: 2 }} gap={8}>
              <Box
                p={6}
                borderWidth="1px"
                borderRadius="lg"
                borderColor="border"
              >
                <IngredientList
                  recipeName={recipeName}
                  ingredients={ingredients}
                  selectedIds={selectedIds}
                  onToggle={toggleItem}
                  onSelectAll={selectAll}
                  onDeselectAll={deselectAll}
                />
              </Box>

              <Box
                p={6}
                borderWidth="1px"
                borderRadius="lg"
                borderColor="border"
              >
                <GroceryList groupedSelected={groupedSelected} />
              </Box>
            </SimpleGrid>

            {/* Recipe Guide */}
            {guide && (
              <RecipeGuide
                recipeName={recipeName}
                guide={guide}
                savedGuides={savedGuides}
                viewingIndex={viewingIndex}
                isSaved={isAlreadySaved(recipeName)}
                onSaveGuide={saveGuide}
                onDeleteGuide={deleteGuide}
                onViewingIndexChange={setViewingIndex}
              />
            )}

            {/* Add to Cart button */}
            <Button
              colorPalette="teal"
              size="lg"
              onClick={handleAddToCart}
              disabled={selectedIngredients.length === 0}
              alignSelf="center"
              px={10}
            >
              Add {selectedIngredients.length}{" "}
              {selectedIngredients.length === 1 ? "item" : "items"} to Cart
            </Button>
          </VStack>
        )}

        {/* Visual separator between the recipe area and the cart */}
        <Separator />

        {/* Persistent shopping cart */}
        <ShoppingCart
          groupedCartItems={groupedCartItems}
          totalItemCount={totalItemCount}
          onRemoveItem={removeItem}
          onClearCart={clearCart}
        />
      </VStack>
    </Container>
  );
}

export default App;
