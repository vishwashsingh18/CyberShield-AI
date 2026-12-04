/**
 * Input validation & sanitization aligned strictly with firebase-blueprint.json limits.
 */
export const BLUEPRINT_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  ID_MAX: 128,
  DISPLAY_NAME_MIN: 1,
  DISPLAY_NAME_MAX: 80,
  EMAIL_MAX: 160,
  REPORT_DESC_MIN: 10,
  REPORT_DESC_MAX: 1000,
  REPORT_INDICATOR_MAX: 200,
  ADMIN_NOTES_MAX: 500,
  MODULE_TITLE_MIN: 3,
  MODULE_TITLE_MAX: 120,
  MODULE_CATEGORY_MIN: 2,
  MODULE_CATEGORY_MAX: 60,
  MODULE_SUMMARY_MIN: 10,
  MODULE_SUMMARY_MAX: 300,
  MODULE_EXPLANATION_MIN: 20,
  MODULE_EXPLANATION_MAX: 2000,
  MODULE_EXAMPLE_MIN: 10,
  MODULE_EXAMPLE_MAX: 1200,
  LIST_MAX_ITEMS: 30,
  LIST_ITEM_MAX_LEN: 64,
} as const;

export function sanitizeText(value: string, maxLength: number): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, maxLength);
}

export function isValidBlueprintId(id: string): boolean {
  return (
    typeof id === 'string' &&
    id.length >= 1 &&
    id.length <= BLUEPRINT_LIMITS.ID_MAX &&
    BLUEPRINT_LIMITS.ID_PATTERN.test(id)
  );
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && email.trim().length <= BLUEPRINT_LIMITS.EMAIL_MAX;
}

export function slugifyModuleId(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || `module-${Date.now()}`;
}

export function boundStringArray(items: string[], maxItems = BLUEPRINT_LIMITS.LIST_MAX_ITEMS): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of items) {
    const clean = sanitizeText(item, BLUEPRINT_LIMITS.LIST_ITEM_MAX_LEN);
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      result.push(clean);
    }
    if (result.length >= maxItems) break;
  }
  return result;
}
