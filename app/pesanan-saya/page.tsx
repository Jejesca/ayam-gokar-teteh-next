import { cookies } from 'next/headers';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { rupiah } from '@/lib/dates';
import { decodeHistory, HISTORY_COOKIE } from '@/lib/session';

export const dynamic = 'force-dynamic';

const statusLabels: Record<string, string> = {
  pending: 'Menunggu Konfirmasi',
  confirmed: 'Dikonfirmasi',
  preparing: 'Sedang Disiapkan',
  on_delivery: 'Dalam Perjalanan',
  completed: 'Selesai',
};

export default async function PesananSayaPage() {
  const store = await cookies();
  const ids = decodeHistory(store.get(HISTORY_COOKIE)?.value);

  const orders = ids.length === 0
    ? []
    : await prisma.orders.findMany({
        where: { id: { in: ids } },
        include: { order_details: true },
        orderBy: { id: 'desc' },
      });

  return (
    <main id="main-content" className="page-shell">
      <div className="container">
        <div className="page-head">
          <div className="page-head-copy">
            <h1 className="page-title">Pesanan saya</h1>
            <p className="page-lede">Pesanan yang dibuat dari browser ini.</p>
          </div>
          <Link className="btn btn-primary" href="/pesan">Lihat menu</Link>
        </div>

        {orders.length === 0 ? (
          <div className="empty-state">
            <h2 className="empty-state-title">Belum ada pesanan dari browser ini.</h2>
            <p>Riwayat ini hanya tersimpan di browser yang kamu pakai.</p>
            <Link className="btn btn-primary" href="/pesan">Lihat menu</Link>
          </div>
        ) : (
          <>
            <ul className="order-list">
              {orders.map((order) => (
                <li key={order.id.toString()} data-order-id={order.id.toString()} className="order-card customer-order-card">
                  <div className="order-card-head">
                    <div>
                      <h2 className="order-title">Pesanan</h2>
                      <p className="customer-order-date">
                        <time dateTime={order.created_at?.toISOString()}>
                          {order.created_at?.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </time>
                      </p>
                    </div>
                    <span className={`status-badge status-${order.status}`}>
                      <span className="status-dot" aria-hidden="true"></span>
                      {statusLabels[order.status] ?? order.status}
                    </span>
                  </div>

                  <div className="order-menu">
                    <h3 className="order-menu-title">Menu pesanan</h3>
                    <ul className="customer-order-items">
                      {order.order_details.map((detail) => (
                        <li key={detail.id.toString()}>
                          <span className="order-detail-name">
                            {detail.product_name}
                            <span className="order-detail-qty">&times; {detail.quantity}</span>
                          </span>
                          <span className="order-detail-price">{rupiah(detail.subtotal)}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="order-total">
                      <span>Total</span>
                      <span>{rupiah(order.total_price)}</span>
                    </div>
                  </div>

                  {order.estimated_prep_minutes ? (
                    <p className="customer-order-estimate">Estimasi penyiapan: {order.estimated_prep_minutes} menit</p>
                  ) : null}
                </li>
              ))}
            </ul>

            <p className="history-note">
              Riwayat ini hanya tersimpan di browser yang kamu pakai. Jika data browser dihapus, riwayat tidak dapat ditampilkan lagi.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
