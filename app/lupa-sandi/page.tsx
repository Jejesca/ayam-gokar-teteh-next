'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function LupaSandiPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');

    const response = await fetch('/api/auth/password/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();
    setBusy(false);
    setMessage(data.message ?? 'Gagal mengirim kode.');
  }

  return (
    <main id="main-content" className="page-shell auth-page">
      <div className="container">
        <div className="auth-card">
          <div className="auth-head">
            <p className="auth-kicker">Pemulihan akun</p>
            <h1 className="page-title">Lupa kata sandi</h1>
            <p className="page-lede">Kode 6 digit akan dikirim ke email admin.</p>
          </div>

          <form className="auth-form" onSubmit={submit} noValidate>
            <label className="field">
              <span className="field-label">Email admin</span>
              <input className="field-input" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            <button className="btn btn-primary btn-block" disabled={busy} type="submit">{busy ? 'Mengirim...' : 'Kirim kode'}</button>
            {message ? <p className="notice notice-success" role="status">{message}</p> : null}
            <div className="auth-links"><Link href="/lupa-sandi/kode">Sudah punya kode</Link></div>
          </form>
        </div>
      </div>
    </main>
  );
}
