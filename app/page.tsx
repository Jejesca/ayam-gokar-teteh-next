import Link from 'next/link';
import { prisma } from '@/lib/db';
import { rupiah } from '@/lib/dates';
import { imageUrl } from '@/lib/images';

export const dynamic = 'force-dynamic';

type SearchParams = Promise<{ kategori?: string; cari?: string }>;

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const { kategori, cari = '' } = await searchParams;
  const keyword = cari.trim().toLowerCase();
  const categoryId = kategori && /^\d+$/.test(kategori) ? BigInt(kategori) : null;

  const categories = await prisma.categories.findMany({ orderBy: { id: 'asc' } });

  const products = await prisma.products.findMany({
    where: {
      ...(categoryId !== null ? { category_id: categoryId } : {}),
      ...(keyword ? { name: { contains: keyword } } : {}),
    },
    orderBy: { id: 'asc' },
    include: { categories: true },
  });

  const categoryHref = (id: string) => `/?kategori=${id}&cari=${encodeURIComponent(cari)}`;

  return (
    <main id="main-content" className="home-main">
      <div className="container">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <h1 className="hero-title" id="hero-title">Mau makan apa <em>hari ini?</em></h1>
            <p className="hero-lede">
              Ayam geprek, ayam goreng, dan minuman dingin dari Ayam Gokar Teteh.
              Pilih menu favoritmu, lalu kirim pesanan langsung dari rumah.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-light" href="#menu">Lihat menu</Link>
              <Link className="btn btn-outline-light" href="/pesan">Pesan langsung</Link>
            </div>
          </div>

          <dl className="hero-facts" aria-label="Informasi pemesanan">
            <div className="hero-fact">
              <dt>Pilihan menu</dt>
              <dd>{products.length} menu</dd>
            </div>
            <div className="hero-fact">
              <dt>Pembayaran</dt>
              <dd>Tunai saat pesanan diterima</dd>
            </div>
          </dl>
        </section>

        <section className="menu-section" id="menu" aria-labelledby="menu-title">
          <div className="menu-toolbar">
            <div>
              <h2 className="section-title" id="menu-title">Cari menu favoritmu</h2>
              <p className="section-lede">Saring berdasarkan kategori atau ketik nama menu yang kamu cari.</p>
            </div>

            <form className="search-field" method="GET" action="/">
              <label className="field-label" htmlFor="searchMenu">Cari menu</label>
              <input
                className="field-input"
                type="search"
                id="searchMenu"
                name="cari"
                defaultValue={cari}
                placeholder="Contoh: geprek, keju, atau es teh"
                autoComplete="off" />
            </form>
          </div>

          <div className="filter-chips" role="group" aria-label="Filter kategori menu">
            <Link className="chip" href={categoryHref('all')} aria-pressed={categoryId === null}>Semua</Link>
            {categories.map((category) => (
              <Link
                key={category.id.toString()}
                className="chip"
                href={categoryHref(category.id.toString())}
                aria-pressed={categoryId === BigInt(category.id)}>
                {category.name}
              </Link>
            ))}
          </div>

          <div className="product-grid" id="productGrid">
            {products.map((product) => (
              <article
                key={product.id.toString()}
                className={`product-card${product.is_available ? '' : ' is-unavailable'}`}
                data-category={product.category_id.toString()}>
                <div className="product-media">
                  {imageUrl(product.image) ? (
                    <img
                      className="product-image"
                      src={imageUrl(product.image)!}
                      alt={product.name}
                      width={640}
                      height={480}
                      loading="lazy"
                      decoding="async" />
                  ) : (
                    <div className="product-placeholder" aria-hidden="true">
                      {product.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  {!product.is_available ? <span className="availability-badge availability-badge-out product-flag">Habis</span> : null}
                </div>

                <div className="product-body">
                  <p className="product-category">{product.categories.name}</p>
                  <h3 className="product-name">{product.name}</h3>
                  {product.description ? <p className="product-description">{product.description}</p> : null}

                  <div className="product-bottom">
                    <span className="product-price">{rupiah(product.price)}</span>
                    {product.is_available ? (
                      <div className="product-actions">
                        <Link
                          className="btn-direct"
                          href={`/pesan?produk=${product.id.toString()}`}
                          aria-label={`Pesan langsung ${product.name}`}>
                          Pesan langsung
                        </Link>
                      </div>
                    ) : (
                      <p className="product-unavailable-note">Sedang habis</p>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {products.length === 0 ? (
            <p className="empty-state menu-empty" id="noProducts">Menu tidak ditemukan.</p>
          ) : (
            <p className="empty-state menu-empty" id="noProducts" hidden>Menu tidak ditemukan.</p>
          )}
        </section>

        <section className="about-section" id="tentang" aria-labelledby="about-title">
          <div className="about-panel">
            <div className="about-copy">
              <h2 className="section-title" id="about-title">Tentang Ayam Gokar Teteh</h2>
              <p>
                Ayam Gokar Teteh menyajikan ayam geprek dan ayam goreng favorit dengan
                layanan pemesanan online yang mudah dan praktis. Pesan makanan dari rumah!
              </p>
              <p>
                Pesanan diteruskan kepada pihak Ayam Gokar Teteh untuk diproses dan
                diantar ke alamat yang kamu isi.
              </p>
            </div>

            <dl className="about-list">
              <div className="about-item">
                <dt>Pesan dari rumah</dt>
                <dd>Pilih menu, atur jumlah, lalu lengkapi data pengantaran di halaman pemesanan.</dd>
              </div>
              <div className="about-item">
                <dt>Bayar di tempat</dt>
                <dd>Pembayaran dilakukan secara tunai saat pesanan diterima.</dd>
              </div>
              <div className="about-item">
                <dt>Diteruskan ke warung</dt>
                <dd>Pesanan akan diteruskan setelah pesanan dikirim.</dd>
              </div>
            </dl>
          </div>
        </section>
      </div>
    </main>
  );
}
