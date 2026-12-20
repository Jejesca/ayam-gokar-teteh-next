import { prisma } from '@/lib/db';
import MenuForm from '../menu-form';

export const dynamic = 'force-dynamic';

export default async function TambahMenuPage() {
  const categories = await prisma.categories.findMany({ orderBy: { id: 'asc' } });

  return (
    <section>
      <div className="page-head admin-head">
        <div className="page-head-copy">
          <h2 className="page-title">Tambah menu</h2>
          <p className="page-lede">Isi detail menu baru.</p>
        </div>
      </div>

      <MenuForm
        action="/api/admin/menu"
        redirectTo="/admin/menu?success=1"
        submitLabel="Simpan menu"
        categories={categories.map((category) => ({ id: category.id.toString(), name: category.name }))} />
    </section>
  );
}
