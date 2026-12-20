import Link from 'next/link';
import { prisma } from '@/lib/db';
import { rupiah } from '@/lib/dates';

export const dynamic = 'force-dynamic';

const statuses = [
  { key: 'pending', label: 'Menunggu Konfirmasi' },
  { key: 'confirmed', label: 'Dikonfirmasi' },
  { key: 'preparing', label: 'Sedang Disiapkan' },
  { key: 'on_delivery', label: 'Dalam Perjalanan' },
  { key: 'completed', label: 'Selesai' },
];

const tabs = [
  { key: 'all', label: 'Semua' },
  { key: 'incoming', label: 'Pesanan Masuk' },
  ...statuses,
];

type SearchParams = Promise<{ status?: string; error?: string; success?: string }>;

export default async function AdminOrdersPage({ searchParams }: { searchParams: SearchParams }) {
  const { status, error, success } = await searchParams;
  const active = tabs.some((tab) => tab.key === status) ? status! : 'all';

  const where = active === 'all'
    ? {}
    : active === 'incoming'
      ? { status: 'pending' }
      : { status: active };

  const orders = await prisma.orders.findMany({
    where,
    include: { order_details: true },
    orderBy: { created_at: 'desc' },
  });

  const grouped = await prisma.orders.groupBy({ by: ['status'], _count: { _all: true } });
  const counts = new Map(grouped.map((row) => [row.status, row._count._all]));
  const totalOrders = grouped.reduce((sum, row) => sum + row._count._all, 0);

  return (
    <section>
      <div className="page-head admin-head">
        <div className="page-head-copy">
          <h2 className="page-title">Pesanan pelanggan</h2>
          <p className="page-lede">Pantau pesanan yang masuk dan perbarui statusnya di sini.</p>
        </div>
      </div>

      {error ? <p className="notice notice-error" role="alert">{error}</p> : null}
      {success ? <p className="notice notice-success" role="status">Status pesanan berhasil diperbarui.</p> : null}

      <nav className="admin-tabs" aria-label="Filter status pesanan">
        {tabs.map((tab) => {
          const count = tab.key === 'all' ? totalOrders : tab.key === 'incoming' ? (counts.get('pending') ?? 0) : (counts.get(tab.key) ?? 0);
          const isActive = tab.key === active;

          return (
            <Link
              key={tab.key}
              href={`/admin/pesanan?status=${tab.key}`}
              className={`admin-tab${isActive ? ' is-active' : ''}`}
              aria-current={isActive ? 'page' : undefined}>
              {tab.label} ({count})
            </Link>
          );
        })}
      </nav>

      {orders.length === 0 ? (
        <div className="empty-state">
          <h3 className="empty-state-title">Belum ada pesanan.</h3>
          <p>Pesanan pelanggan akan muncul di halaman ini setelah masuk.</p>
        </div>
      ) : (
        <ul className="order-list">
          {orders.map((order) => {
            const number = order.daily_number ?? Number(order.id);
            const label = statuses.find((item) => item.key === order.status)?.label ?? order.status;

            return (
              <li key={order.id.toString()} data-order-id={order.id.toString()} className="order-card">
                <div className="order-card-head">
                  <div>
                    <h3 className="order-title">Pesanan #{number}</h3>
                    <p className="customer-order-date">
                      {order.created_at?.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                    </p>
                  </div>
                  <span className={`status-badge status-${order.status}`}>
                    <span className="status-dot" aria-hidden="true"></span>
                    {label}
                  </span>
                </div>

                <dl className="order-meta">
                  <div className="order-meta-item">
                    <dt>Nama pelanggan</dt>
                    <dd>{order.customer_name}</dd>
                  </div>
                  <div className="order-meta-item">
                    <dt>WhatsApp</dt>
                    <dd>{order.phone}</dd>
                  </div>
                  <div className="order-meta-item">
                    <dt>Alamat pengantaran</dt>
                    <dd>{order.address}</dd>
                  </div>
                </dl>

                {order.notes ? <p className="order-note"><strong>Catatan:</strong> {order.notes}</p> : null}

                <div className="order-menu">
                  <h4 className="order-menu-title">Menu pesanan</h4>
                  {order.order_details.map((detail) => (
                    <div className="order-detail" key={detail.id.toString()}>
                      <span className="order-detail-name">
                        {detail.product_name}
                        <span className="order-detail-qty">&times; {detail.quantity}</span>
                      </span>
                      <span className="order-detail-price">{rupiah(detail.subtotal)}</span>
                    </div>
                  ))}
                  <div className="order-total">
                    <span>Total</span>
                    <span>{rupiah(order.total_price)}</span>
                  </div>
                </div>

                {order.status !== 'completed' ? (
                  <form className="status-form" action={`/api/admin/orders/${order.id.toString()}/status`} method="POST">
                    <label className="field">
                      <span className="field-label">Status pesanan</span>
                      <select className="field-input" name="status" defaultValue={order.status}>
                        {statuses.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
                      </select>
                    </label>
                    <label className="field">
                      <span className="field-label">Estimasi penyiapan (menit)</span>
                      <input className="field-input" type="number" min="1" max="180" name="estimated_prep_minutes" defaultValue={order.estimated_prep_minutes ?? ''} placeholder="Contoh: 20" />
                    </label>
                    <button className="btn btn-dark" type="submit">Perbarui status</button>
                  </form>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
