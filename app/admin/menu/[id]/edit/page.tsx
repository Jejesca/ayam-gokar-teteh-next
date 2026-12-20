import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import MenuForm from '../../menu-form';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ id: string }> };

export default async function EditMenuPage({ params }: Params) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) notFound();

  const [product, categories] = await Promise.all([
    prisma.products.findUnique({ where: { id: BigInt(id) } }),
    prisma.categories.findMany({ orderBy: { id: 'asc' } }),
  ]);

  if (!product) notFound();

  return (
    <section>
      <div className="page-head admin-head">
        <div className="page-head-copy">
          <h2 className="page-title">Edit menu</h2>
          <p className="page-lede">Perbarui detail {product.name}.</p>
        </div>
      </div>

      <MenuForm
        action={`/api/admin/menu/${id}`}
        redirectTo={`/admin/menu/${id}/edit?success=1`}
        submitLabel="Simpan perubahan"
        categories={categories.map((category) => ({ id: category.id.toString(), name: category.name }))}
        product={{
          name: product.name,
          description: product.description ?? '',
          category_id: product.category_id.toString(),
          price: product.price.toString(),
          image: product.image,
          is_available: product.is_available,
        }} />
    </section>
  );
}
