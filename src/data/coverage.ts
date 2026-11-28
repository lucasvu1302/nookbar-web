import type { ProductConfig } from "./schema";

export const ALL_SPEC_REQUIREMENT_IDS = [
  "SCAN-01",
  "SCAN-02",
  "SCAN-03",
  "SCAN-04",
  "SCAN-05",
  "SCAN-06",
  "SCAN-07",
  "SCAN-08",
  "DATA-01",
  "DATA-02",
  "DATA-03",
  "DATA-04",
  "DATA-05",
  "DATA-06",
  "DATA-07",
  "PERM-01",
  "PERM-02",
  "PERM-03",
  "PERM-04",
  "PERM-05",
  "PERM-06",
  "PERM-07",
  "PERM-08",
  "PERM-09",
  "PERM-10",
  "PERM-11",
  "PERM-12",
  "SETT-01",
  "SETT-02",
  "SETT-03",
  "SETT-04",
  "SETT-05",
  "LOGIN-01",
  "LOGIN-02",
  "ONB-01",
  "ONB-02",
  "ONB-03",
  "ONB-04",
  "DIAG-01",
  "DIAG-02",
  "DIAG-03",
  "DIAG-04",
  "DIAG-05",
  "DIAG-06",
  "PERF-01",
  "PERF-02",
  "PERF-03",
  "PERF-04",
  "PERF-05",
  "PERF-06",
  "PERF-07",
  "PERF-08",
  "PERF-09",
  "HIDE-01",
  "HIDE-02",
  "HIDE-03",
  "HIDE-35",
  "HIDE-04",
  "HIDE-05",
  "HIDE-06",
  "HIDE-07",
  "HIDE-08",
  "HIDE-09",
  "HIDE-10",
  "HIDE-11",
  "HIDE-12",
  "HIDE-13",
  "HIDE-16",
  "HIDE-34",
  "HIDE-17",
  "HIDE-18",
  "HIDE-19",
  "HIDE-20",
  "HIDE-21",
  "HIDE-22",
  "HIDE-23",
  "HIDE-24",
  "HIDE-25",
  "HIDE-26",
  "HIDE-27",
  "HIDE-28",
  "HIDE-29",
  "HIDE-30",
  "HIDE-31",
  "HIDE-32",
  "HIDE-33",
  "BAR-01",
  "BAR-02",
  "BAR-03",
  "BAR-04",
  "BAR-05",
  "BAR-06",
  "BAR-07",
  "BAR-08",
  "BAR-09",
  "BAR-10",
  "BAR-11",
  "BAR-12",
  "BAR-13",
  "BAR-14",
  "BAR-15",
  "BAR-16",
  "BAR-17",
  "SEARCH-01",
  "SEARCH-02",
  "SEARCH-03",
  "SEARCH-04",
  "SEARCH-05",
  "SEARCH-06",
  "SEARCH-07",
  "SEARCH-08",
  "SEARCH-09",
  "SEARCH-10",
  "SEARCH-11",
  "RULE-01",
  "RULE-02",
  "RULE-03",
  "RULE-04",
  "RULE-05",
  "RULE-06",
  "RULE-07",
  "RULE-08",
  "RULE-09",
  "RULE-10",
  "RULE-11",
  "RULE-12",
  "RULE-13",
  "RULE-14",
  "RULE-15",
  "RULE-16",
  "RULE-17",
  "RULE-18",
  "HIDE-14",
  "HIDE-15",
  "PROF-01",
  "PROF-02",
  "PROF-03",
  "PROF-04",
  "PROF-05",
  "PROF-06",
  "PROF-07",
  "PROF-09",
  "PROF-10",
  "PROF-11",
  "STYLE-01",
  "STYLE-02",
  "STYLE-03",
  "STYLE-04",
  "STYLE-05",
  "STYLE-06",
  "STYLE-07",
  "STYLE-08",
  "STYLE-09",
  "STYLE-10",
  "STYLE-11",
  "STYLE-12",
  "STYLE-13",
  "STYLE-14",
  "STYLE-15",
  "STYLE-16",
  "AUTO-01",
  "AUTO-02",
  "AUTO-03",
  "AUTO-04",
  "AUTO-05",
  "AUTO-06",
  "AUTO-07",
  "AUTO-08",
] as const;

export const EXCLUDED_REQUIREMENT_IDS = [
  "HIDE-13",
  "HIDE-20",
  "PROF-10",
] as const;

const ALL_ID_SET = new Set<string>(ALL_SPEC_REQUIREMENT_IDS);
const EXCLUDED_ID_SET = new Set<string>(EXCLUDED_REQUIREMENT_IDS);
export const SHIPPED_SPEC_REQUIREMENT_IDS: readonly string[] =
  ALL_SPEC_REQUIREMENT_IDS.filter((id) => !EXCLUDED_ID_SET.has(id));

export interface SpecCoverageReport {
  readonly totalSpecIds: number;
  readonly excludedIds: readonly string[];
  readonly shippedIds: number;
  readonly coveredIds: number;
  readonly totalCoveragePercent: number;
  readonly shippedCoveragePercent: number;
}

export function computeSpecCoverage(
  config: ProductConfig,
): SpecCoverageReport {
  const uniqueCovered = new Set<string>();
  for (const feature of config.features) {
    for (const reqId of feature.coveredRequirements) {
      if (ALL_ID_SET.has(reqId) && !EXCLUDED_ID_SET.has(reqId)) {
        uniqueCovered.add(reqId);
      }
    }
  }

  const totalSpecIds = ALL_SPEC_REQUIREMENT_IDS.length;
  const shippedIds = SHIPPED_SPEC_REQUIREMENT_IDS.length;
  const coveredIds = uniqueCovered.size;

  return {
    totalSpecIds,
    excludedIds: EXCLUDED_REQUIREMENT_IDS,
    shippedIds,
    coveredIds,
    totalCoveragePercent: Number(
      ((coveredIds / totalSpecIds) * 100).toFixed(2),
    ),
    shippedCoveragePercent: Number(
      ((coveredIds / shippedIds) * 100).toFixed(2),
    ),
  };
}

export function validateSpecCoverage(config: ProductConfig): void {
  const seen = new Map<string, string>();

  for (const feature of config.features) {
    if (feature.coveredRequirements.length === 0) {
      throw new Error(
        `Feature "${feature.slug}" (${config.locale}) covers zero spec requirement IDs`,
      );
    }

    for (const reqId of feature.coveredRequirements) {
      if (EXCLUDED_ID_SET.has(reqId)) {
        throw new Error(
          `Feature "${feature.slug}" (${config.locale}) claims excluded non-shipped requirement "${reqId}"`,
        );
      }
      if (!ALL_ID_SET.has(reqId)) {
        throw new Error(
          `Feature "${feature.slug}" (${config.locale}) claims unknown spec requirement "${reqId}"`,
        );
      }
      const existingOwner = seen.get(reqId);
      if (existingOwner) {
        throw new Error(
          `Duplicate spec requirement "${reqId}" claimed by both "${existingOwner}" and "${feature.slug}" (${config.locale})`,
        );
      }
      seen.set(reqId, feature.slug);
    }
  }

  const report = computeSpecCoverage(config);
  if (report.coveredIds !== report.shippedIds || report.totalCoveragePercent < 98) {
    const missing = SHIPPED_SPEC_REQUIREMENT_IDS.filter((id) => !seen.has(id));
    throw new Error(
      `Spec coverage below required 98% partition (${report.coveredIds}/${report.totalSpecIds} = ${report.totalCoveragePercent}%). Missing shipped IDs: ${missing.join(", ")}`,
    );
  }
}
