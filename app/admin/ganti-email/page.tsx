'use client';

import { useState } from 'react';

export default function GantiEmailPage() {
  const [step, setStep] = useState(1);
  const [newEmail, setNewEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function sendCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    setError('');

    const response = await fetch('/api/auth/email/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ new_email: newEmail, current_password: currentPassword }),
    });

    const data = await response.json();
    setBusy(false);

    if (!response.ok) {
      setError(data.error ?? 'Gagal mengirim kode.');
      return;
    }

    setMessage(`Kode verifikasi dikirim ke ${newEmail}.`);
    setStep(2);
  }

  async function confirmCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    setError('');

    const response = await fetch('/api/auth/email/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ new_email: newEmail, code }),
    });

    const data = await response.json();
    setBusy(false);

    if (!response.ok) {
      setError(data.error ?? 'Kode tidak valid.');
      return;
    }

    setMessage('Email admin berhasil diubah. Gunakan email baru untuk login.');
    setCode('');
    setCurrentPassword('');
    setStep(1);
  }

  return (
    <section>
      <div className="page-head admin-head">
        <div className="page-head-copy">
          <h2 className="page-title">Ganti email admin</h2>
          <p className="page-lede">Email baru diverifikasi lewat kode 6 digit sebelum disimpan.</p>
        </div>
      </div>

      <form className="surface-card" onSubmit={step === 1 ? sendCode : confirmCode} noValidate>
        <label className="field">
          <span className="field-label">Email baru</span>
          <input
            className="field-input"
            type="email"
            required
            value={newEmail}
            disabled={step === 2}
            onChange={(event) => setNewEmail(event.target.value)} />
        </label>

        {step === 1 ? (
          <label className="field">
            <span className="field-label">Kata sandi saat ini</span>
            <input
              className="field-input"
              type="password"
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)} />
          </label>
        ) : (
          <label className="field">
            <span className="field-label">Kode verifikasi</span>
            <input
              className="field-input field-input-code"
              inputMode="numeric"
              maxLength={6}
              required
              value={code}
              onChange={(event) => setCode(event.target.value)} />
          </label>
        )}

        <p className="field-hint">Kode berlaku 10 menit, maksimal 5 kali percobaan.</p>

        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? 'Memproses...' : step === 1 ? 'Kirim kode' : 'Simpan email'}
        </button>

        {message ? <p className="notice notice-success" role="status">{message}</p> : null}
        {error ? <p className="notice notice-error" role="alert">{error}</p> : null}
      </form>
    </section>
  );
}