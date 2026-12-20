export function imageUrl(value: string | null | undefined): string | null {
  if (!value) return null;

  if (/^https?:\/\//i.test(value)) return value;

  return `/storage/${value}`;
}
