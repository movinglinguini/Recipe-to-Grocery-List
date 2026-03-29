import { Input, Button, HStack, Spinner } from "@chakra-ui/react";

interface RecipeSearchProps {
  prompt: string;
  loading: boolean;
  onPromptChange: (value: string) => void;
  onSearch: () => void;
}

/**
 * RecipeSearch — the search bar with loading awareness.
 *
 * We disable both the input and button while loading so the user can't
 * fire off a second request (and rack up API costs) while one is still
 * in flight. The Spinner inside the button gives immediate visual
 * feedback that something is happening.
 */
export function RecipeSearch({
  prompt,
  loading,
  onPromptChange,
  onSearch,
}: RecipeSearchProps) {
  return (
    <HStack as="form" gap={3} onSubmit={(e) => { e.preventDefault(); onSearch(); }}>
      <Input
        placeholder='Describe a dish — e.g., "spicy shrimp tacos" or "mushroom risotto"'
        value={prompt}
        onChange={(e) => onPromptChange(e.target.value)}
        size="lg"
        flex={1}
        disabled={loading}
      />
      <Button
        type="submit"
        colorPalette="purple"
        size="lg"
        disabled={!prompt.trim() || loading}
      >
        {loading ? <><Spinner size="sm" mr={2} /> Generating...</> : "Generate List"}
      </Button>
    </HStack>
  );
}
