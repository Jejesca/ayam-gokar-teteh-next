'use client';

import { useState } from 'react';

export default function GantiSandiPage() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    setError('');

    if (newPassword !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      setBusy(false);
      return;
    }

    const response = await fetch('/api/auth/password/change', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        current_password: currentPassword,
        new_password: newPassword,
      }),
    });

    const data = await response.json();
    setBusy(false);

    if (!response.ok) {
      setError(data.error ?? 'Gagal mengubah kata sandi.');
      return;
    }

    setMessage('Kata sandi berhasil diubah.');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  }

  return (
    <section>
      <div className="page-head admin-head">
        <div className="page-head-copy">
          <h2 className="page-title">Ganti kata sandi</h2>
          <p className="page-lede">Perbarui kata sandi akun admin yang sedang digunakan.</p>
        </div>
      </div>

      <form className="surface-card" onSubmit={submit} noValidate>
        <label className="field">
          <span className="field-label">Kata sandi lama</span>
          <input
            className="field-input"
            type="password"
            autoComplete="current-password"
            required
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)} />
        </label>

        <label className="field">
          <span className="field-label">Kata sandi baru</span>
          <input
            className="field-input"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)} />
        </label>

        <label className="field">
          <span className="field-label">Ulangi kata sandi baru</span>
          <input
            className="field-input"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)} />
        </label>

        <p className="field-hint">Minimal 8 karakter.</p>

        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? 'Menyimpan...' : 'Simpan kata sandi'}
        </button>

        {message ? <p className="notice notice-success" role="status">{message}</p> : null}
        {error ? <p className="notice notice-error" role="alert">{error}</p> : null}
      </form>
    </section>
  );
}