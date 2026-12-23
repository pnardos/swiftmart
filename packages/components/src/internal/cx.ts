/** Join class names, skipping falsy values. Internal: not exported from the package. */
export const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");
