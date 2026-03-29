import { memo } from "react";
import {
  Box,
  Text,
  Heading,
  Button,
  HStack,
  VStack,
  Badge,
} from "@chakra-ui/react";
import { Checkbox } from "./ui/Checkbox";
import type { Ingredient } from "../data/recipes";

interface IngredientListProps {
  recipeName: string;
  ingredients: Ingredient[];
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
}

function groupByCategory(ingredients: Ingredient[]) {
  const groups: Record<string, Ingredient[]> = {};
  for (const item of ingredients) {
    if (!groups[item.category]) groups[item.category] = [];
    groups[item.category].push(item);
  }
  return groups;
}

export const IngredientList = memo(function IngredientList({
  recipeName,
  ingredients,
  selectedIds,
  onToggle,
  onSelectAll,
  onDeselectAll,
}: IngredientListProps) {
  const grouped = groupByCategory(ingredients);
  const allSelected = selectedIds.size === ingredients.length;
  const noneSelected = selectedIds.size === 0;

  return (
    <Box>
      <HStack justify="space-between" mb={4} flexWrap="wrap" gap={2}>
        <Heading size="md">
          {recipeName}{" "}
          <Badge colorPalette="purple" variant="subtle">
            {selectedIds.size}/{ingredients.length} selected
          </Badge>
        </Heading>
        <HStack gap={2}>
          <Button size="sm" variant="outline" onClick={onSelectAll} disabled={allSelected}>
            Select All
          </Button>
          <Button size="sm" variant="outline" onClick={onDeselectAll} disabled={noneSelected}>
            Deselect All
          </Button>
        </HStack>
      </HStack>

      <VStack gap={5} align="stretch">
        {Object.entries(grouped).map(([category, items]) => (
          <Box key={category}>
            <Text fontWeight="semibold" fontSize="sm" color="fg.muted" mb={2} textTransform="uppercase" letterSpacing="wide">
              {category}
            </Text>
            <VStack gap={1} align="stretch">
              {items.map((item) => (
                <Checkbox
                  key={item.id}
                  checked={selectedIds.has(item.id)}
                  onCheckedChange={() => onToggle(item.id)}
                >
                  {item.name}
                  <Text as="span" color="fg.muted" fontSize="sm" ml={1}>
                    — {item.quantity}
                  </Text>
                </Checkbox>
              ))}
            </VStack>
          </Box>
        ))}
      </VStack>
    </Box>
  );
});
