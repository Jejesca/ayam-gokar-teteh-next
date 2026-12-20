import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { prisma } from './db';

const secret = process.env.SESSION_SECRET ?? 'kunci-pengembangan';

export const ADMIN_COOKIE = 'agt_admin';
export const HISTORY_COOKIE = 'agt_orders_next';

export function isSecureCookie(): boolean {
  return (process.env.APP_URL ?? '').startsWith('https://');
}

function sign(payload: string): string {
  return createHmac('sha256', secret).update(payload).digest('hex');
}

function isValid(payload: string, signature: string): boolean {
  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(signature);

  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function encodeAdmin(userId: bigint | number): string {
  const payload = String(userId);

  return `${payload}.${sign(payload)}`;
}

export function decodeAdmin(raw: string | undefined): bigint | null {
  if (!raw) return null;

  const [payload, signature] = raw.split('.');

  if (!payload || !signature || !isValid(payload, signature)) return null;

  try {
    const id = BigInt(payload);

    return id > 0n ? id : null;
  } catch {
    return null;
  }
}

export async function getAdmin() {
  const store = await cookies();
  const id = decodeAdmin(store.get(ADMIN_COOKIE)?.value);

  if (id === null) return null;

  return prisma.users.findUnique({ where: { id } });
}

export function encodeHistory(ids: bigint[]): string {
  const payload = ids.map(String).join(',');

  return `${payload}.${sign(payload)}`;
}

export function decodeHistory(raw: string | undefined): bigint[] {
  if (!raw) return [];

  const [payload, signature] = raw.split('.');

  if (!signature || !/^[1-9][0-9]*(,[1-9][0-9]*)*$/.test(payload)) return [];
  if (!isValid(payload, signature)) return [];

  return payload.split(',').map(BigInt).slice(0, 20);
}
