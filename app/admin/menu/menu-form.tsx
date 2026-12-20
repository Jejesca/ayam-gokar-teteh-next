type Category = { id: string; name: string };

type Product = {
  name: string;
  description: string | null;
  category_id: string;
  price: string;
  image: string | null;
  is_available: boolean;
};

export default function MenuForm({
  action,
  categories,
  product,
  submitLabel,
}: {
  action: string;
  categories: Category[];
  product?: Product;
  submitLabel: string;
}) {
  return (
    <form action={action} method="POST" encType="multipart/form-data" className="surface-card">
      <h2 className="form-card-title">{submitLabel}</h2>

      <label className="field">
        <span className="field-label">Nama menu</span>
        <input className="field-input" name="name" required defaultValue={product?.name ?? ''} />
      </label>

      <label className="field">
        <span className="field-label">Kategori</span>
        <select className="field-input" name="category_id" required defaultValue={product?.category_id ?? ''}>
          <option value="">Pilih kategori</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
      </label>

      <label className="field">
        <span className="field-label">Deskripsi</span>
        <textarea className="field-input" name="description" rows={3} defaultValue={product?.description ?? ''} />
      </label>

      <label className="field">
        <span className="field-label">Harga (rupiah)</span>
        <input className="field-input" type="number" min="1" step="1" name="price" required defaultValue={product?.price ?? ''} />
      </label>

      <label className="field">
        <span className="field-label">Foto menu</span>
        <input className="field-input" type="file" name="image" accept="image/jpeg,image/png,image/webp" />
      </label>

      {product?.image ? <p className="field-hint">Foto saat ini: {product.image}</p> : null}

      <label className="field checkbox-field">
        <input type="checkbox" name="is_available" value="1" defaultChecked={product?.is_available ?? true} />
        <span className="field-label">Menu tersedia</span>
      </label>

      <p className="field-hint">Format JPG, PNG, atau WebP. Maksimal 2 MB.</p>

      <button className="btn btn-primary" type="submit">{submitLabel}</button>
    </form>
  );
}
