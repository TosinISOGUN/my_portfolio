const channels = (hex: string) =>
  [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));

/**
 * Mixes a #rrggbb colour with another by `share` (0 to 1) and returns #rrggbb. Used where a colour is
 * needed as a plain value (for example the opening of a case study) so it never depends on the
 * browser supporting CSS colour mixing.
 */
export const mixHex = (hex: string, withHex: string, share: number) => {
  const from = channels(hex);
  const to = channels(withHex);
  return `#${from
    .map((value, index) =>
      Math.round(value * (1 - share) + (to[index] ?? 0) * share)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
};
