/**
 * Splits a point in work.json into its plain and its **strong** stretches.
 * @param {string} point
 */
export const marks = (point) =>
    point
        .split("**")
        .map((text, i) => ({ text, strong: i % 2 === 1 }))
        .filter(({ text }) => text);
