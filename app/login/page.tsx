'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');

    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    setBusy(false);

    if (!response.ok) {
      setMessage('Email atau kata sandi salah.');
      return;
    }

    router.push('/admin');
    router.refresh();
  }

  return (
    <main id="main-content" className="page-shell auth-page">
      <div className="container">
        <div className="auth-card">
          <div className="auth-head">
            <p className="auth-kicker">Khusus admin</p>
            <h1 className="page-title">Masuk admin</h1>
            <p className="page-lede">Gunakan akun admin untuk menerima pesanan, mengatur estimasi penyiapan, dan menandai menu yang sedang habis.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <label className="field">
              <span className="field-label">Email admin</span>
              <input className="field-input" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>

            <label className="field">
              <span className="field-label">Kata sandi</span>
              <input className="field-input" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>

            <button className="btn btn-primary btn-block" disabled={busy} type="submit">
              {busy ? 'Memeriksa...' : 'Masuk'}
            </button>

            {message ? <p className="notice notice-error" role="alert">{message}</p> : null}

            <div className="auth-links">
              <Link href="/lupa-sandi">Lupa sandi</Link>
              <Link href="/setup-admin">Setup admin</Link>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
