import { prisma } from '@/lib/db';
import OrderForm from './order-form';

export const dynamic = 'force-dynamic';

type SearchParams = Promise<{ produk?: string }>;

export default async function PesanPage({ searchParams }: { searchParams: SearchParams }) {
  const { produk } = await searchParams;

  const products = await prisma.products.findMany({
    where: { is_available: true },
    include: { categories: true },
    orderBy: { id: 'asc' },
  });

  const options = products.map((product) => ({
    id: product.id.toString(),
    name: product.name,
    price: Number(product.price),
    category: product.categories.name,
    image: product.image ?? '',
  }));

  const selectedId = options.some((option) => option.id === produk) ? produk ?? null : null;

  return (
    <main id="main-content" className="page-shell">
      <div className="container">
        <div className="page-head">
          <div className="page-head-copy">
            <h1 className="page-title">Pesan langsung</h1>
            <p className="page-lede">Pilih menu, isi data pengantaran, lalu kirim pesanan tanpa keranjang.</p>
          </div>
        </div>

        <OrderForm products={options} selectedId={selectedId} />
      </div>
    </main>
  );
}
