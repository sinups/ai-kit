import { LOOK_EXAMPLE, LOOK_FIELDS, LOOK_RULES } from '../../site/app/data/looks';
import { getAiKitLookJsonSchema, validateAiKitLook } from './theme/ai-kit-look';
import { TEXT_CONTRAST } from './theme/color-contrast';
import { AE_TOKEN_MAX_DURATION } from './theme/token-meta';

describe('look documentation', () => {
  it('shows an example that passes validateAiKitLook', () => {
    const parsed = JSON.parse(JSON.stringify(LOOK_EXAMPLE));
    expect(validateAiKitLook(parsed)).toEqual({ look: LOOK_EXAMPLE, issues: [] });
  });

  it('shows an example that uses every field of the config', () => {
    expect(Object.keys(LOOK_EXAMPLE).sort()).toEqual(LOOK_FIELDS.map((field) => field.name).sort());
  });

  it('documents exactly the fields of the schema', () => {
    const schema = getAiKitLookJsonSchema() as {
      properties: Record<string, unknown>;
      required: string[];
    };
    expect(LOOK_FIELDS.map((field) => field.name).sort()).toEqual(
      Object.keys(schema.properties).sort()
    );
    expect(LOOK_FIELDS.filter((field) => field.required).map((field) => field.name)).toEqual(
      schema.required
    );
  });

  it('quotes the limits the validator applies', () => {
    const rules = LOOK_RULES.join('\n');
    expect(rules).toContain(`${AE_TOKEN_MAX_DURATION}ms`);
    expect(rules).toContain(`${TEXT_CONTRAST}:1`);
  });
});
