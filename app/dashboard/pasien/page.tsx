"use client";

import { FormEvent, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { sendNotification } from "@/lib/notify";
import type { Patient } from "@/lib/types";

const initialForm = { name: "", nik: "", birth_date: "", gender: "L", phone: "", address: "" };

export default function PatientsPage() {
  const [items, setItems] = useState<Patient[]>([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => { load(); }, []);

  async function load() {
    const { data } = await supabase.from("patients").select("*").order("created_at", { ascending: false });
    setItems((data ?? []) as Patient[]);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true); setMessage("");
    const payload = { ...form, nik: form.nik || null, birth_date: form.birth_date || null, phone: form.phone || null, address: form.address || null };
    const result = editingId
      ? await supabase.from("patients").update(payload).eq("id", editingId).select().single()
      : await supabase.from("patients").insert(payload).select().single();
    setLoading(false);
    if (result.error) { setMessage(result.error.message); return; }
    await sendNotification(editingId ? "patient.updated" : "patient.created", result.data);
    setForm(initialForm); setEditingId(null); setMessage("Data pasien berhasil disimpan."); load();
  }

  function edit(item: Patient) {
    setEditingId(item.id);
    setForm({ name: item.name, nik: item.nik ?? "", birth_date: item.birth_date ?? "", gender: item.gender, phone: item.phone ?? "", address: item.address ?? "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function remove(item: Patient) {
    if (!confirm(`Hapus pasien ${item.name}?`)) return;
    const { error } = await supabase.from("patients").delete().eq("id", item.id);
    if (!error) { await sendNotification("patient.deleted", item); load(); }
  }

  return (
    <>
      <header className="page-header"><div><p className="eyebrow">MASTER DATA</p><h1>Data Pasien</h1></div></header>
      <section className="split-grid">
        <form className="panel form-panel" onSubmit={submit}>
          <div className="panel-title"><h2>{editingId ? "Edit pasien" : "Tambah pasien"}</h2></div>
          <label>Nama lengkap</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <div className="form-grid">
            <div><label>NIK</label><input value={form.nik} onChange={(e) => setForm({ ...form, nik: e.target.value })} /></div>
            <div><label>Tanggal lahir</label><input type="date" value={form.birth_date} onChange={(e) => setForm({ ...form, birth_date: e.target.value })} /></div>
            <div><label>Jenis kelamin</label><select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></div>
            <div><label>No. telepon</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          </div>
          <label>Alamat</label><textarea rows={3} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          {message && <div className="alert">{message}</div>}
          <div className="actions"><button className="button primary" disabled={loading}>{loading ? "Menyimpan..." : "Simpan"}</button>{editingId && <button type="button" className="button secondary" onClick={() => { setEditingId(null); setForm(initialForm); }}>Batal</button>}</div>
        </form>

        <section className="panel">
          <div className="panel-title"><h2>Daftar pasien</h2><span>{items.length} data</span></div>
          <div className="table-wrap"><table><thead><tr><th>No. RM</th><th>Pasien</th><th>Kontak</th><th>Aksi</th></tr></thead><tbody>
            {items.map((item) => <tr key={item.id}><td><strong>{item.medical_record_no}</strong></td><td>{item.name}<small>{item.gender === "L" ? "Laki-laki" : "Perempuan"}{item.birth_date ? ` · ${item.birth_date}` : ""}</small></td><td>{item.phone || "-"}<small>{item.address || ""}</small></td><td><div className="row-actions"><button onClick={() => edit(item)}>Edit</button><button className="danger" onClick={() => remove(item)}>Hapus</button></div></td></tr>)}
            {!items.length && <tr><td colSpan={4} className="empty">Belum ada pasien.</td></tr>}
          </tbody></table></div>
        </section>
      </section>
    </>
  );
}
