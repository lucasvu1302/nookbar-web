import { EN_CONFIG } from "./en";
import {
  FEATURE_SLUGS,
  LOCALES,
  POLICY_SLUGS,
  type FeatureItem,
  type FeatureSlug,
  type Locale,
  type PolicyPage,
  type PolicySlug,
  type ProductConfig,
} from "./schema";
import { NOOKBAR_RELEASE } from "./facts";
import {
  assertNumberParity,
  assertProductTruthCopy,
  assertReleaseFacts,
  validateBilingualConfigs,
} from "./validate";
import { VI_CONFIG } from "./vi";

validateBilingualConfigs(VI_CONFIG, EN_CONFIG);
assertProductTruthCopy([VI_CONFIG, EN_CONFIG]);
assertNumberParity(VI_CONFIG, EN_CONFIG);
assertReleaseFacts(NOOKBAR_RELEASE);

export const CONFIGS: Readonly<Record<Locale, ProductConfig>> = {
  vi: VI_CONFIG,
  en: EN_CONFIG,
};

export function isLocale(value: string | undefined): value is Locale {
  return Boolean(value && (LOCALES as readonly string[]).includes(value));
}

export function isFeatureSlug(value: string | undefined): value is FeatureSlug {
  return Boolean(
    value && (FEATURE_SLUGS as readonly string[]).includes(value),
  );
}

export function getProductConfig(locale: Locale): ProductConfig {
  return CONFIGS[locale];
}

export function getFeatureBySlug(
  locale: Locale,
  slug: FeatureSlug,
): FeatureItem | undefined {
  return CONFIGS[locale].features.find((item) => item.slug === slug);
}

export function isPolicySlug(value: string | undefined): value is PolicySlug {
  return Boolean(
    value && (POLICY_SLUGS as readonly string[]).includes(value),
  );
}

export function getPolicyBySlug(
  locale: Locale,
  policy: PolicySlug,
): PolicyPage | undefined {
  return CONFIGS[locale].policies.find((item) => item.slug === policy);
}

export * from "./coverage";
export * from "./ecosystem";
export * from "./policies";
export * from "./schema";
export * from "./validate";
