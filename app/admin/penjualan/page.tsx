import { prisma } from '@/lib/db';
import { jakartaDateString, jakartaDayRange, rupiah } from '@/lib/dates';

export const dynamic = 'force-dynamic';

export default async function SalesPage() {
  const today = jakartaDateString();
  const { start, end } = jakartaDayRange(today);
  const chartStart = new Date(start.getTime() - 6 * 24 * 60 * 60 * 1000);

  const recent = await prisma.orders.findMany({
    where: { created_at: { gte: chartStart, lt: end } },
    select: { created_at: true, total_price: true },
  });

  const byDate = new Map<string, number>();

  for (const order of recent) {
    if (!order.created_at) continue;

    const key = jakartaDateString(order.created_at);
    byDate.set(key, (byDate.get(key) ?? 0) + Number(order.total_price));
  }

  const dailySales = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(chartStart.getTime() + index * 24 * 60 * 60 * 1000);
    const key = jakartaDateString(date);
    const total = byDate.get(key) ?? 0;

    return {
      key,
      label: new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Jakarta' }).format(date),
      total,
    };
  });

  const maxSales = Math.max(1, ...dailySales.map((day) => day.total));

  const topProducts = await prisma.order_details.groupBy({
    by: ['product_name'],
    _sum: { quantity: true, subtotal: true },
    orderBy: { _sum: { quantity: 'desc' } },
    take: 5,
  });

  const todayTotal = byDate.get(today) ?? 0;

  return (
    <section>
      <div className="page-head admin-head">
        <div className="page-head-copy">
          <h2 className="page-title">Ringkasan penjualan</h2>
          <p className="page-lede">Total penjualan hari ini: <strong className="text-[#830000]">{rupiah(todayTotal)}</strong></p>
        </div>

        <form className="export-form" action="/api/admin/sales/export" method="GET">
          <label className="field">
            <span className="field-label">Tanggal penjualan</span>
            <input className="field-input" type="date" name="date" defaultValue={today} />
          </label>
          <button className="btn btn-dark" type="submit">Ekspor CSV</button>
        </form>
      </div>

      <div className="admin-stats">
        <h3 className="section-title">Penjualan tujuh hari terakhir</h3>

        <div className="sales-chart" role="img" aria-label="Grafik total penjualan tujuh hari terakhir">
          {dailySales.map((day) => (
            <div className="sales-bar-item" key={day.key}>
              <div className="sales-bar-track">
                <div className="sales-bar" style={{ height: `${Math.round(day.total / maxSales * 100)}%` }} />
              </div>
              <span className="sales-bar-label">{day.label}</span>
              <span className="sales-bar-value">{rupiah(day.total)}</span>
            </div>
          ))}
        </div>

        <h3 className="order-menu-title mt-8">Menu paling banyak dipesan</h3>

        {topProducts.length === 0 ? (
          <p className="empty-state">Belum ada penjualan.</p>
        ) : (
          <ol className="top-products">
            {topProducts.map((item) => (
              <li key={item.product_name}>
                <span>{item.product_name}</span>
                <span>{item._sum.quantity ?? 0} porsi &middot; {rupiah(item._sum.subtotal ?? 0)}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
