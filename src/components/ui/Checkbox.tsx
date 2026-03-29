import {
  Checkbox as ChakraCheckbox,
} from "@chakra-ui/react";
import type { ReactNode } from "react";

interface CheckboxProps {
  checked: boolean;
  onCheckedChange: () => void;
  children: ReactNode;
}

export function Checkbox({ checked, onCheckedChange, children }: CheckboxProps) {
  return (
    <ChakraCheckbox.Root
      checked={checked}
      onCheckedChange={onCheckedChange}
      cursor="pointer"
      px={3}
      py={2}
      borderRadius="md"
      _hover={{ bg: "bg.muted" }}
    >
      <ChakraCheckbox.HiddenInput />
      <ChakraCheckbox.Control>
        <ChakraCheckbox.Indicator />
      </ChakraCheckbox.Control>
      <ChakraCheckbox.Label>{children}</ChakraCheckbox.Label>
    </ChakraCheckbox.Root>
  );
}
