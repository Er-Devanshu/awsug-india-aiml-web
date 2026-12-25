/** Joins class names, skipping empty ones: cx("a", on && "b", undefined) -> "a b". */
export const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(" ");
