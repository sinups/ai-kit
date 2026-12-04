import "server-only";

import {
  AE_COMPONENT_TOKENS,
  AE_KEYFRAMES,
  AE_TOKEN_MAX_DURATION,
  AE_TOKEN_META,
  AE_TOKENS,
  AI_KIT_ACCENTS,
  AI_KIT_DENSITIES,
  AI_KIT_LOOKS,
  AI_KIT_RADII,
  getAiKitLookJsonSchema,
} from "@sinups/ai-kit";
import {
  LOOK_APPLY_CODE,
  LOOK_APPLY_NOTES,
  LOOK_AUTHORING_STEPS,
  LOOK_EXAMPLE,
  LOOK_FIELDS,
  LOOK_PRECEDENCE,
  LOOK_RULES,
  LOOK_SUMMARY,
  LOOK_UNSUPPORTED,
  LOOK_VALIDATE_CODE,
} from "@/app/data/looks";
import { buildLookPrompt, LOOK_DOCS_URL, LOOK_JSON_URL, type LookToken, type LookValues } from "@/app/lib/look-docs";
import { PACKAGE_VERSION } from "@/app/lib/package-info";
import { PACKAGE_NAME } from "@/app/lib/site";

export function getLookTokens(): LookToken[] {
  return [
    ...AE_TOKENS.map((name) => ({ name, ...AE_TOKEN_META[name] })),
    ...Object.entries(AE_COMPONENT_TOKENS).map(([name, meta]) => ({
      name,
      group: meta.component,
      kind: meta.kind,
      description: meta.description,
      perScheme: false,
    })),
  ];
}

export function getLookValues(): LookValues {
  return {
    looks: AI_KIT_LOOKS,
    accents: AI_KIT_ACCENTS,
    radii: AI_KIT_RADII,
    densities: AI_KIT_DENSITIES,
    keyframes: AE_KEYFRAMES,
  };
}

/** The document served at `/r/look.json`: everything needed to write and check an `AiKitLookConfig` */
export function getLookDocument() {
  return {
    name: "AiKitLookConfig",
    package: PACKAGE_NAME,
    version: PACKAGE_VERSION,
    url: LOOK_DOCS_URL,
    json: LOOK_JSON_URL,
    description: LOOK_SUMMARY,
    fields: LOOK_FIELDS,
    ...getLookValues(),
    maxDurationMs: AE_TOKEN_MAX_DURATION,
    rules: LOOK_RULES,
    precedence: LOOK_PRECEDENCE,
    steps: LOOK_AUTHORING_STEPS,
    unsupported: LOOK_UNSUPPORTED,
    example: LOOK_EXAMPLE,
    apply: { code: LOOK_APPLY_CODE, notes: LOOK_APPLY_NOTES, validate: LOOK_VALIDATE_CODE },
    prompt: buildLookPrompt(),
    tokens: getLookTokens(),
    schema: getAiKitLookJsonSchema(),
  };
}
