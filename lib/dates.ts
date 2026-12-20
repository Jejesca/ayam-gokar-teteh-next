export function jakartaDateString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function jakartaDayRange(dateString: string = jakartaDateString()): { start: Date; end: Date } {
  const start = new Date(`${dateString}T00:00:00+07:00`);

  return { start, end: new Date(start.getTime() + 24 * 60 * 60 * 1000) };
}

export function rupiah(value: unknown): string {
  return `Rp ${Number(value ?? 0).toLocaleString('id-ID', { maximumFractionDigits: 0 })}`;
}
