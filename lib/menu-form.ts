import { randomUUID } from 'node:crypto';
import { put } from '@vercel/blob';

export type MenuInput = {
  name: string;
  categoryId: bigint;
  description: string | null;
  price: number;
  isAvailable: boolean;
  image: string | null;
};

export async function parseMenuForm(form: FormData): Promise<{ input: MenuInput } | { error: string }> {
  const name = String(form.get('name') ?? '').trim();
  const category = String(form.get('category_id') ?? '').trim();
  const description = String(form.get('description') ?? '').trim();
  const price = Number(form.get('price'));
  const isAvailable = form.get('is_available') !== null;

  if (name === '' || !/^\d+$/.test(category) || !Number.isFinite(price) || price <= 0) {
    return { error: 'Periksa kembali nama, kategori, dan harga menu.' };
  }

  const file = form.get('image');
  let image: string | null = null;

  if (file instanceof File && file.size > 0) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      return { error: 'Format foto harus JPG, PNG, atau WebP.' };
    }

    if (file.size > 2 * 1024 * 1024) {
      return { error: 'Ukuran foto maksimal 2 MB.' };
    }

    const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';

    try {
      const blob = await put(`products/${randomUUID()}.${extension}`, file, {
        access: 'public',
        addRandomSuffix: true,
        contentType: file.type,
      });
      image = blob.url;
    } catch {
      return { error: 'Gagal mengunggah foto. Coba lagi.' };
    }
  }

  return {
    input: {
      name,
      categoryId: BigInt(category),
      description: description === '' ? null : description,
      price,
      isAvailable,
      image,
    },
  };
}
