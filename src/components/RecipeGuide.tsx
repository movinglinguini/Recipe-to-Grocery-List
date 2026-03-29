import { memo } from "react";
import {
  Box,
  Heading,
  Button,
  HStack,
  IconButton,
  NativeSelectRoot,
  NativeSelectField,
  NativeSelectIndicator,
} from "@chakra-ui/react";
import ReactMarkdown from "react-markdown";
import type { SavedGuide } from "../hooks/useSavedGuides";

interface RecipeGuideProps {
  /** The recipe name from the current search */
  recipeName: string;
  /** The guide text from the current search */
  guide: string;
  /** All saved guides from localStorage */
  savedGuides: SavedGuide[];
  /** Which saved guide index is being viewed, or null for the current recipe */
  viewingIndex: number | null;
  /** Whether the current recipe's guide is already saved */
  isSaved: boolean;
  onSaveGuide: (recipeName: string, guide: string) => void;
  onDeleteGuide: (index: number) => void;
  onViewingIndexChange: (index: number | null) => void;
}

/**
 * RecipeGuide — displays a recipe guide with save/load/delete functionality.
 *
 * The component resolves which guide to display based on viewingIndex:
 * - null → show the current recipe's guide (from the latest search)
 * - number → show the saved guide at that index
 *
 * The dropdown has a "current" option plus one option per saved guide.
 * We use the string "current" and numeric indices as option values,
 * then parse them back in the change handler.
 *
 * Why memo? The parent (App.tsx) re-renders on every keystroke in the
 * search input, every checkbox toggle, etc. Without memo, this entire
 * component — including the Markdown renderer — would re-render each time
 * even though none of its props changed. memo does a shallow comparison
 * of props and skips the re-render when nothing changed.
 */
export const RecipeGuide = memo(function RecipeGuide({
  recipeName,
  guide,
  savedGuides,
  viewingIndex,
  isSaved,
  onSaveGuide,
  onDeleteGuide,
  onViewingIndexChange,
}: RecipeGuideProps) {
  // Resolve what to display based on viewingIndex
  const isViewingSaved = viewingIndex !== null;
  const displayedGuide = isViewingSaved
    ? savedGuides[viewingIndex]
    : null;

  const displayName = displayedGuide?.recipeName ?? recipeName;
  const displayText = displayedGuide?.guide ?? guide;

  /**
   * The select value encodes our state: "current" or a numeric index.
   * We convert to string because native <select> values are always strings.
   */
  const selectValue = viewingIndex === null ? "current" : String(viewingIndex);

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === "current") {
      onViewingIndexChange(null);
    } else {
      onViewingIndexChange(Number(val));
    }
  };

  const handleSave = () => {
    // Always save the *current* recipe's guide, not a saved guide
    onSaveGuide(recipeName, guide);
  };

  const handleDelete = () => {
    if (viewingIndex !== null) {
      onDeleteGuide(viewingIndex);
    }
  };

  /**
   * Determine save button state:
   * - If viewing a saved guide, the save button refers to the current recipe
   *   (you might want to save it too), so check if *that* is saved.
   * - If viewing the current recipe, check if it's already saved.
   */
  const showSavedLabel = isSaved && !isViewingSaved;

  return (
    <Box p={6} borderWidth="1px" borderRadius="lg" borderColor="border">
      {/* Guide selector — only show if there are saved guides */}
      {savedGuides.length > 0 && (
        <Box mb={4}>
          <NativeSelectRoot size="sm">
            <NativeSelectField
              value={selectValue}
              onChange={handleSelectChange}
              aria-label="Select a recipe guide"
            >
              <option value="current">
                {recipeName} (current)
              </option>
              {savedGuides.map((sg, i) => (
                <option key={`${sg.recipeName}-${sg.savedAt}`} value={String(i)}>
                  {sg.recipeName} (saved)
                </option>
              ))}
            </NativeSelectField>
            <NativeSelectIndicator />
          </NativeSelectRoot>
        </Box>
      )}

      {/* Header row with title + action buttons */}
      <HStack justify="space-between" mb={4} flexWrap="wrap" gap={2}>
        <Heading size="md">How to Make {displayName}</Heading>
        <HStack gap={2}>
          {/* Delete button — only when viewing a saved guide */}
          {isViewingSaved && (
            <IconButton
              aria-label={`Delete saved guide for ${displayName}`}
              size="sm"
              variant="outline"
              colorPalette="red"
              onClick={handleDelete}
            >
              &#x2715;
            </IconButton>
          )}
          {/* Save button */}
          <Button
            size="sm"
            variant="outline"
            colorPalette="purple"
            onClick={handleSave}
            disabled={showSavedLabel}
          >
            {showSavedLabel ? "Saved" : "Save Guide"}
          </Button>
        </HStack>
      </HStack>

      <Box className="recipe-guide">
        <ReactMarkdown>{displayText}</ReactMarkdown>
      </Box>
    </Box>
  );
});
