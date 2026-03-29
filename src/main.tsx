import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ChakraProvider, defaultSystem } from "@chakra-ui/react";
import App from "./App";

/**
 * Why ChakraProvider wraps the entire app:
 * Chakra v3 uses a "system" object that holds all design tokens (colors,
 * spacing, typography, breakpoints). Every Chakra component reads from this
 * system via React context. By wrapping at the root, we guarantee every
 * component in the tree has access to the design system.
 *
 * The `defaultSystem` is Chakra's built-in theme — we pass it via the `value`
 * prop (Chakra v3 switched from a `theme` prop to `value`).
 */
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ChakraProvider value={defaultSystem}>
      <App />
    </ChakraProvider>
  </StrictMode>
);
