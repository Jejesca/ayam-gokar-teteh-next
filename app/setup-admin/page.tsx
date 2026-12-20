'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SetupAdminPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');

    const response = await fetch('/api/auth/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await response.json();
    setBusy(false);

    if (!response.ok) {
      setMessage(data.error ?? 'Setup gagal.');
      return;
    }

    router.push('/login');
    router.refresh();
  }

  return (
    <main id="main-content" className="page-shell auth-page">
      <div className="container">
        <div className="auth-card">
          <div className="auth-head">
            <p className="auth-kicker">Pengaturan awal</p>
            <h1 className="page-title">Setup admin pertama</h1>
            <p className="page-lede">Halaman ini hanya bisa dipakai saat belum ada akun admin.</p>
          </div>

          <form className="auth-form" onSubmit={submit} noValidate>
            <label className="field">
              <span className="field-label">Nama admin</span>
              <input className="field-input" required value={name} onChange={(event) => setName(event.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">Email admin</span>
              <input className="field-input" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">Kata sandi</span>
              <input className="field-input" type="password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>
            <button className="btn btn-primary btn-block" disabled={busy} type="submit">{busy ? 'Menyimpan...' : 'Buat admin'}</button>
            {message ? <p className="notice notice-error" role="alert">{message}</p> : null}
          </form>
        </div>
      </div>
    </main>
  );
}
