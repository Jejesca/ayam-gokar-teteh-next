import Link from 'next/link';
import { prisma } from '@/lib/db';
import { rupiah } from '@/lib/dates';
import { imageUrl } from '@/lib/images';

export const dynamic = 'force-dynamic';

type SearchParams = Promise<{ error?: string; success?: string }>;

export default async function AdminMenuPage({ searchParams }: { searchParams: SearchParams }) {
  const { error, success } = await searchParams;

  const products = await prisma.products.findMany({
    include: { categories: true },
    orderBy: { id: 'asc' },
  });

  return (
    <section>
      <div className="page-head admin-head">
        <div className="page-head-copy">
          <h2 className="page-title">Kelola menu</h2>
          <p className="page-lede">Tambah menu, ubah harga, dan tandai ketersediaan.</p>
        </div>
        <Link className="btn btn-primary" href="/admin/menu/tambah">Tambah menu</Link>
      </div>

      {error ? <p className="notice notice-error" role="alert">{error}</p> : null}
      {success ? <p className="notice notice-success" role="status">Menu berhasil disimpan.</p> : null}

      {products.length === 0 ? (
        <div className="empty-state">
          <h3 className="empty-state-title">Belum ada menu.</h3>
          <p>Tambahkan menu pertama lewat tombol Tambah menu.</p>
        </div>
      ) : (
        <div className="menu-availability-list">
          {products.map((product) => (
            <article key={product.id.toString()} className={`menu-availability-card${product.is_available ? '' : ' is-unavailable'}`}>
              <div className="admin-menu-media">
                {imageUrl(product.image) ? (
                  <img
                    className="admin-menu-thumb"
                    src={imageUrl(product.image)!}
                    alt={`Foto ${product.name}`}
                    width={84}
                    height={64}
                    loading="lazy"
                    decoding="async" />
                ) : (
                  <span className="admin-menu-thumb admin-menu-thumb-placeholder" aria-hidden="true">
                    {product.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>

              <div className="menu-availability-copy">
                <h2 className="menu-availability-name">{product.name}</h2>
                <p className="menu-availability-meta">
                  <span>{product.categories.name}</span>
                  <span aria-hidden="true">&middot;</span>
                  <span>{rupiah(product.price)}</span>
                </p>
              </div>

              <div className="menu-availability-action">
                <span className={`availability-badge ${product.is_available ? 'availability-badge-available' : 'availability-badge-out'}`}>
                  <span className="status-dot" aria-hidden="true"></span>
                  {product.is_available ? 'Tersedia' : 'Habis'}
                </span>

                <Link
                  className="btn btn-secondary"
                  href={`/admin/menu/${product.id.toString()}/edit`}
                  aria-label={`Edit ${product.name}`}>
                  Edit
                </Link>

                <form action={`/api/admin/menu/${product.id.toString()}/availability`} method="POST">
                  <button
                    className={`btn ${product.is_available ? 'btn-secondary' : 'btn-primary'}`}
                    type="submit"
                    aria-label={`Tandai ${product.name} ${product.is_available ? 'habis' : 'tersedia'}`}>
                    {product.is_available ? 'Tandai Habis' : 'Tandai Tersedia'}
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
