export function formatPackageLimit(
  value: number | null,
  unit: string,
  fallbackText: string,
): string {
  if (value === null || value === undefined) {
    return fallbackText;
  }
  return `Up to ${value.toLocaleString('en-US')} ${unit}`;
}

export function formatRetentionDays(days: number | null): string {
  if (days === null || days === undefined) {
    return 'Per contract';
  }
  return `${days} days`;
}

export function formatSlugLabel(slug: string): string {
  if (slug === 'not_sure') return 'Not sure yet (Recommend for me)';
  if (slug === 'other') return 'Other industry';
  return slug
    .split('-')
    .map((part) => (part.length <= 3 && ['soc', 'mdr', 'ot', 'iot'].includes(part) ? part.toUpperCase() : part.charAt(0).toUpperCase() + part.slice(1)))
    .join(' ');
}
