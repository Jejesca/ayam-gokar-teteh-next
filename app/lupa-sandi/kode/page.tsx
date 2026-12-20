'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ResetKodePage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');

    const response = await fetch('/api/auth/password/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code, password }),
    });

    const data = await response.json();
    setBusy(false);

    if (!response.ok) {
      setMessage(data.error ?? 'Kode tidak valid.');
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
            <p className="auth-kicker">Pemulihan akun</p>
            <h1 className="page-title">Masukkan kode pemulihan</h1>
            <p className="page-lede">Gunakan kode 6 digit yang dikirim ke email admin.</p>
          </div>

          <form className="auth-form" onSubmit={submit} noValidate>
            <label className="field">
              <span className="field-label">Email admin</span>
              <input className="field-input" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">Kode 6 digit</span>
              <input className="field-input field-input-code" inputMode="numeric" maxLength={6} required value={code} onChange={(event) => setCode(event.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">Kata sandi baru</span>
              <input className="field-input" type="password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>
            <button className="btn btn-primary btn-block" disabled={busy} type="submit">{busy ? 'Memeriksa...' : 'Simpan kata sandi'}</button>
            {message ? <p className="notice notice-error" role="alert">{message}</p> : null}
          </form>
        </div>
      </div>
    </main>
  );
}
