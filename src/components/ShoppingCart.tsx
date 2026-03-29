import { memo } from "react";
import {
  Box,
  Text,
  Heading,
  Button,
  HStack,
  VStack,
  Badge,
  IconButton,
} from "@chakra-ui/react";
import type { CartItem } from "../hooks/useShoppingCart";

interface ShoppingCartProps {
  groupedCartItems: Record<string, CartItem[]>;
  totalItemCount: number;
  onRemoveItem: (cartId: string) => void;
  onClearCart: () => void;
}

/**
 * ShoppingCart — the persistent, aggregated grocery list.
 *
 * Design decisions:
 * - Grouped by category (just like the ingredient list) so it mirrors how
 *   you'd walk through a grocery store
 * - Each item shows which recipe(s) it came from and the quantity from each,
 *   so you know why it's on your list and can adjust
 * - A subtle "x" button per item for surgical removal
 * - A "Clear Cart" button for starting over
 * - Teal accent to visually distinguish from the purple recipe search area
 *
 * This is a presentational component — it receives data and callbacks but
 * owns no state. The useShoppingCart hook is the single source of truth.
 */
export const ShoppingCart = memo(function ShoppingCart({
  groupedCartItems,
  totalItemCount,
  onRemoveItem,
  onClearCart,
}: ShoppingCartProps) {
  const categories = Object.entries(groupedCartItems);

  if (totalItemCount === 0) {
    return (
      <Box
        p={8}
        borderWidth="2px"
        borderStyle="dashed"
        borderRadius="lg"
        textAlign="center"
        borderColor="teal.200"
        _dark={{ borderColor: "teal.700" }}
      >
        <Heading size="md" mb={2} color="teal.600" _dark={{ color: "teal.300" }}>
          Shopping Cart
        </Heading>
        <Text color="fg.muted">
          Your cart is empty. Search for recipes, select ingredients, and click
          "Add to Cart" to start building your shopping list.
        </Text>
      </Box>
    );
  }

  return (
    <Box
      p={6}
      borderWidth="2px"
      borderRadius="lg"
      borderColor="teal.300"
      _dark={{ borderColor: "teal.600" }}
    >
      <HStack justify="space-between" mb={4} flexWrap="wrap" gap={2}>
        <HStack gap={2}>
          <Heading size="md" color="teal.600" _dark={{ color: "teal.300" }}>
            Shopping Cart
          </Heading>
          <Badge colorPalette="teal" variant="subtle">
            {totalItemCount} {totalItemCount === 1 ? "item" : "items"}
          </Badge>
        </HStack>
        <Button
          size="sm"
          variant="outline"
          colorPalette="red"
          onClick={onClearCart}
        >
          Clear Cart
        </Button>
      </HStack>

      <VStack gap={5} align="stretch">
        {categories.map(([category, items]) => (
          <Box key={category}>
            <Text
              fontWeight="semibold"
              fontSize="sm"
              color="teal.600"
              _dark={{ color: "teal.400" }}
              mb={2}
              textTransform="uppercase"
              letterSpacing="wide"
            >
              {category}
            </Text>
            <VStack gap={1} align="stretch">
              {items.map((item) => (
                <HStack
                  key={item.cartId}
                  px={3}
                  py={2}
                  borderRadius="md"
                  _hover={{ bg: "bg.muted" }}
                  justify="space-between"
                  gap={3}
                >
                  <Box flex={1}>
                    <Text fontWeight="medium">{item.name}</Text>
                    {/*
                      Show each source recipe and its quantity.
                      If there's only one source, it's compact:
                        "4 cloves (Spaghetti Bolognese)"
                      If multiple, each gets its own line so you can see the
                      breakdown.
                    */}
                    <VStack gap={0} align="stretch">
                      {item.sources.map((source) => (
                        <Text
                          key={source.recipeName}
                          fontSize="sm"
                          color="fg.muted"
                        >
                          {source.quantity}{" "}
                          <Text as="span" fontStyle="italic">
                            — {source.recipeName}
                          </Text>
                        </Text>
                      ))}
                    </VStack>
                  </Box>
                  <IconButton
                    aria-label={`Remove ${item.name} from cart`}
                    size="xs"
                    variant="ghost"
                    colorPalette="red"
                    onClick={() => onRemoveItem(item.cartId)}
                  >
                    {/* Simple "x" character — avoids needing an icon library import */}
                    &#x2715;
                  </IconButton>
                </HStack>
              ))}
            </VStack>
          </Box>
        ))}
      </VStack>
    </Box>
  );
});
