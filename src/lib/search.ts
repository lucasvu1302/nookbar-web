import type { FeatureCategoryFilter, FeatureItem } from "../data/schema";

/** The fields of a feature the bento search reads. */
export type SearchableFeature = Pick<
  FeatureItem,
  | "category"
  | "title"
  | "shortDescription"
  | "badge"
  | "heroLead"
  | "shortcut"
  | "commandLink"
  | "highlights"
>;

export function normalizeSearchText(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

export function filterFeatures<T extends SearchableFeature>(
  features: readonly T[],
  category: FeatureCategoryFilter,
  query: string,
): readonly T[] {
  const normalizedQuery = normalizeSearchText(query);

  return features.filter((item) => {
    if (category !== "all" && item.category !== category) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const searchable = normalizeSearchText(
      [
        item.title,
        item.shortDescription,
        item.badge,
        item.heroLead,
        item.shortcut ?? "",
        item.commandLink ?? "",
        ...item.highlights.flatMap((h) => [h.title, h.detail]),
      ].join(" "),
    );
    return searchable.includes(normalizedQuery);
  });
}

export function shouldAutoPlayMotion(opts: {
  readonly isIntersecting: boolean;
  readonly prefersReducedMotion: boolean;
}): boolean {
  return Boolean(opts.isIntersecting && !opts.prefersReducedMotion);
}
