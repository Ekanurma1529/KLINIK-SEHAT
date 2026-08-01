"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace("/dashboard");
    });
  }, [router]);

  async function login(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    router.replace("/dashboard");
  }

  return (
    <main className="login-shell">
      <section className="login-visual">
        <div className="brand-mark">+</div>
        <p className="eyebrow">SISTEM INFORMASI</p>
        <h1>{process.env.NEXT_PUBLIC_CLINIC_NAME || "Klinik Sehat Bersama"}</h1>
        <p>Kelola pasien, dokter, dan jadwal kunjungan dalam satu dashboard.</p>
        <div className="feature-line"><span>01</span> Data klinik tersimpan di Supabase</div>
        <div className="feature-line"><span>02</span> Otomatisasi berjalan melalui n8n</div>
        <div className="feature-line"><span>03</span> Telegram menerima notifikasi admin</div>
      </section>

      <section className="login-panel">
        <form className="login-card" onSubmit={login}>
          <p className="eyebrow">PORTAL ADMIN</p>
          <h2>Masuk ke dashboard</h2>
          <p className="muted">Gunakan akun admin yang dibuat di Supabase Authentication.</p>

          <label>Email</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@klinik.com" />
          <label>Password</label>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          {message && <div className="alert error">{message}</div>}
          <button className="button primary full" disabled={loading}>
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>
      </section>
    </main>
  );
}
