import type { FocusEvent } from "react";

/**
 * Selects an input's contents when focused if its current value is "0",
 * preventing typed digits from turning into "090".
 */
export function selectZeroOnFocus(event: FocusEvent<HTMLInputElement>): void {
  if (event.currentTarget.value === "0") {
    event.currentTarget.select();
  }
}

/**
 * Strips redundant leading zeros from numeric input text (e.g. "090" -> "90",
 * "00.5" -> "0.5") and writes the normalized text back to the DOM input so
 * browsers never linger on a "090" display.
 */
export function stripLeadingZeros(input: HTMLInputElement): string {
  const cleaned = input.value.replace(/^0+(?=\d)/, "");
  if (cleaned !== input.value) {
    input.value = cleaned;
  }
  return cleaned;
}
