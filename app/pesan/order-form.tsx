'use client';

import { useState } from 'react';
import { rupiah } from '@/lib/dates';
import { imageUrl } from '@/lib/images';

type Product = {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
};

export default function OrderForm({ products, selectedId }: { products: Product[]; selectedId: string | null }) {
  const [quantities, setQuantities] = useState<Record<string, number>>(
    selectedId ? { [selectedId]: 1 } : {}
  );
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const items = Object.entries(quantities)
    .filter(([, quantity]) => quantity > 0)
    .map(([id, quantity]) => ({ id, quantity }));

  const total = items.reduce((sum, item) => {
    const product = products.find((candidate) => candidate.id === item.id);

    return sum + (product?.price ?? 0) * item.quantity;
  }, 0);

  function changeQuantity(id: string, delta: number) {
    setQuantities((current) => {
      const next = Math.min(20, Math.max(0, (current[id] ?? 0) + delta));
      const updated = { ...current };

      if (next === 0) delete updated[id];
      else updated[id] = next;

      return updated;
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');

    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, customer_name: customerName, phone, address, notes }),
    });

    const data = await response.json();
    setBusy(false);

    if (!response.ok) {
      setMessage(data.error ?? 'Pesanan gagal dibuat.');
      return;
    }

    setMessage('Pesanan berhasil dibuat.');
    setQuantities({});
    setCustomerName('');
    setPhone('');
    setAddress('');
    setNotes('');
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-2">
      <section className="surface-card">
        <h2 className="form-card-title">Pilih menu</h2>
        <div className="product-grid">
          {products.map((product) => {
            const quantity = quantities[product.id] ?? 0;

            return (
              <article key={product.id} className="product-card direct-product-card">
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
                    <div className="product-placeholder" aria-hidden="true">{product.name.charAt(0).toUpperCase()}</div>
                  )}
                </div>

                <div className="product-body">
                  <p className="product-category">{product.category}</p>
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-price direct-price">{rupiah(product.price)}</p>

                  <div className="direct-controls">
                    {quantity === 0 ? (
                      <button
                        type="button"
                        className="btn btn-primary direct-add"
                        aria-label={`Tambah ${product.name} ke pesanan`}
                        onClick={() => changeQuantity(product.id, 1)}>
                        Tambah
                      </button>
                    ) : (
                      <div className="qty-control direct-stepper" role="group" aria-label={`Atur jumlah ${product.name}`}>
                        <button type="button" className="qty-button" aria-label={`Kurangi jumlah ${product.name}`} onClick={() => changeQuantity(product.id, -1)}>&minus;</button>
                        <span className="qty-value" aria-hidden="true">{quantity}</span>
                        <span className="sr-only">Jumlah {quantity}</span>
                        <button type="button" className="qty-button" aria-label={`Tambah jumlah ${product.name}`} onClick={() => changeQuantity(product.id, 1)}>+</button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <aside className="surface-card summary-card">
        <h2 className="summary-card-title">Pesananmu</h2>

        {items.length === 0 ? (
          <p className="empty-state order-draft-empty">Belum ada menu dipilih.</p>
        ) : (
          <ul className="item-list">
            {items.map((item) => {
              const product = products.find((candidate) => candidate.id === item.id)!;

              return (
                <li key={item.id} className="line-item">
                  <div className="line-item-head">
                    <div>
                      <span className="line-item-name">{product.name}</span>
                      <p className="line-item-meta">&times; {item.quantity}</p>
                    </div>
                    <span className="line-item-total">{rupiah(product.price * item.quantity)}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <div className="order-total">
          <span>Total</span>
          <span>{rupiah(total)}</span>
        </div>

        <p className="form-note">Isi data pengantaran lalu kirim pesanan.</p>

        <label className="field">
          <span className="field-label">Nama lengkap</span>
          <input className="field-input" required value={customerName} onChange={(event) => setCustomerName(event.target.value)} />
        </label>
        <label className="field">
          <span className="field-label">Nomor WhatsApp</span>
          <input className="field-input" required value={phone} onChange={(event) => setPhone(event.target.value)} />
        </label>
        <label className="field">
          <span className="field-label">Alamat pengantaran</span>
          <textarea className="field-input" required rows={3} value={address} onChange={(event) => setAddress(event.target.value)} />
        </label>
        <label className="field">
          <span className="field-label">Catatan</span>
          <textarea className="field-input" rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} />
        </label>

        <button className="btn btn-primary btn-block" type="submit" disabled={busy || items.length === 0}>
          {busy ? 'Mengirim...' : 'Kirim pesanan'}
        </button>

        {message ? <p className="notice notice-success" role="status">{message}</p> : null}
      </aside>
    </form>
  );
}
