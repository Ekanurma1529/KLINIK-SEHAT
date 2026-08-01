"use client";

import { FormEvent, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { sendNotification } from "@/lib/notify";
import type { Doctor } from "@/lib/types";

const initialForm = { name: "", specialization: "", phone: "", schedule_text: "" };

export default function DoctorsPage() {
  const [items, setItems] = useState<Doctor[]>([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => { load(); }, []);
  async function load() { const { data } = await supabase.from("doctors").select("*").order("name"); setItems((data ?? []) as Doctor[]); }

  async function submit(event: FormEvent) {
    event.preventDefault(); setMessage("");
    const payload = { ...form, phone: form.phone || null, schedule_text: form.schedule_text || null };
    const result = editingId ? await supabase.from("doctors").update(payload).eq("id", editingId).select().single() : await supabase.from("doctors").insert(payload).select().single();
    if (result.error) { setMessage(result.error.message); return; }
    await sendNotification(editingId ? "doctor.updated" : "doctor.created", result.data);
    setForm(initialForm); setEditingId(null); setMessage("Data dokter berhasil disimpan."); load();
  }

  function edit(item: Doctor) { setEditingId(item.id); setForm({ name: item.name, specialization: item.specialization, phone: item.phone ?? "", schedule_text: item.schedule_text ?? "" }); window.scrollTo({ top: 0, behavior: "smooth" }); }
  async function remove(item: Doctor) { if (!confirm(`Hapus dokter ${item.name}?`)) return; const { error } = await supabase.from("doctors").delete().eq("id", item.id); if (!error) { await sendNotification("doctor.deleted", item); load(); } }

  return (
    <>
      <header className="page-header"><div><p className="eyebrow">TENAGA MEDIS</p><h1>Data Dokter</h1></div></header>
      <section className="split-grid">
        <form className="panel form-panel" onSubmit={submit}>
          <div className="panel-title"><h2>{editingId ? "Edit dokter" : "Tambah dokter"}</h2></div>
          <label>Nama dokter</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="dr. Nama Dokter" />
          <label>Spesialisasi / poli</label><input required value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} placeholder="Dokter Umum" />
          <label>No. telepon</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <label>Jadwal praktik</label><textarea rows={3} value={form.schedule_text} onChange={(e) => setForm({ ...form, schedule_text: e.target.value })} placeholder="Senin–Jumat, 08.00–14.00" />
          {message && <div className="alert">{message}</div>}
          <div className="actions"><button className="button primary">Simpan</button>{editingId && <button type="button" className="button secondary" onClick={() => { setEditingId(null); setForm(initialForm); }}>Batal</button>}</div>
        </form>
        <section className="panel"><div className="panel-title"><h2>Daftar dokter</h2><span>{items.length} data</span></div><div className="table-wrap"><table><thead><tr><th>Dokter</th><th>Kontak</th><th>Jadwal</th><th>Aksi</th></tr></thead><tbody>
          {items.map((item) => <tr key={item.id}><td><strong>{item.name}</strong><small>{item.specialization}</small></td><td>{item.phone || "-"}</td><td>{item.schedule_text || "-"}</td><td><div className="row-actions"><button onClick={() => edit(item)}>Edit</button><button className="danger" onClick={() => remove(item)}>Hapus</button></div></td></tr>)}
          {!items.length && <tr><td colSpan={4} className="empty">Belum ada dokter.</td></tr>}
        </tbody></table></div></section>
      </section>
    </>
  );
}
