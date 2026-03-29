import { Box, Heading, Text, VStack, HStack, Badge } from "@chakra-ui/react";
import type { Ingredient } from "../data/recipes";

interface GroceryListProps {
  groupedSelected: Record<string, Ingredient[]>;
}

/**
 * GroceryList — the "output" panel.
 *
 * This component is intentionally a pure presentational component: it receives
 * already-grouped, already-filtered data and just renders it. No selection
 * logic, no callbacks. This separation keeps it simple and easy to test — you
 * could even reuse it for a "print view" or export feature later without
 * touching any state logic.
 */
export function GroceryList({ groupedSelected }: GroceryListProps) {
  const categories = Object.entries(groupedSelected);
  const totalItems = categories.reduce(
    (sum, [, items]) => sum + items.length,
    0
  );

  if (totalItems === 0) {
    return (
      <Box
        p={8}
        borderWidth="1px"
        borderStyle="dashed"
        borderRadius="lg"
        textAlign="center"
      >
        <Text color="fg.muted">
          No items selected. Check some ingredients to build your grocery list.
        </Text>
      </Box>
    );
  }

  return (
    <Box>
      <HStack mb={4} gap={2}>
        <Heading size="md">Grocery List</Heading>
        <Badge colorPalette="green" variant="subtle">
          {totalItems} {totalItems === 1 ? "item" : "items"}
        </Badge>
      </HStack>

      <VStack gap={4} align="stretch">
        {categories.map(([category, items]) => (
          <Box key={category}>
            <Text
              fontWeight="semibold"
              fontSize="sm"
              color="fg.muted"
              mb={2}
              textTransform="uppercase"
              letterSpacing="wide"
            >
              {category}
            </Text>
            <VStack gap={1} align="stretch">
              {items.map((item) => (
                <HStack
                  key={item.id}
                  px={3}
                  py={2}
                  borderRadius="md"
                  _hover={{ bg: "bg.muted" }}
                  justify="space-between"
                >
                  <Text>{item.name}</Text>
                  <Text color="fg.muted" fontSize="sm" flexShrink={0}>
                    {item.quantity}
                  </Text>
                </HStack>
              ))}
            </VStack>
          </Box>
        ))}
      </VStack>
    </Box>
  );
}
