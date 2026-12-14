import { extendTailwindMerge } from 'tailwind-merge';

/** Joins class names and lets later Tailwind utilities override earlier ones (size-11 + size-13 → size-13). */
const merge = extendTailwindMerge<'text-fill' | 'type-style'>({
  extend: {
    classGroups: {
      // Custom utilities from index.css that must not be mistaken for colours/sizes.
      'text-fill': ['text-smoke'],
      'type-style': ['display', 'eyebrow'],
    },
  },
});

export function cn(...parts: (string | false | null | undefined)[]): string {
  return merge(parts.filter(Boolean).join(' '));
}

export const formatNumber = (n: number) => new Intl.NumberFormat('en-IN').format(n);

export const pluralize = (n: number, word: string, plural = `${word}s`) =>
  `${formatNumber(n)} ${n === 1 ? word : plural}`;
