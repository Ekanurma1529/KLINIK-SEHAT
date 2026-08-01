"use client";

import { FormEvent, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { sendNotification } from "@/lib/notify";
import type { Appointment, Doctor, Patient } from "@/lib/types";

const initialForm = { patient_id: "", doctor_id: "", appointment_date: "", appointment_time: "", complaint: "", status: "terjadwal" };

export default function AppointmentsPage() {
  const [items, setItems] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => { loadAll(); }, []);
  async function loadAll() {
    const [a, p, d] = await Promise.all([
      supabase.from("appointments").select("*, patients(name, medical_record_no), doctors(name, specialization)").order("appointment_date", { ascending: false }).order("appointment_time"),
      supabase.from("patients").select("*").order("name"),
      supabase.from("doctors").select("*").order("name"),
    ]);
    setItems((a.data ?? []) as Appointment[]); setPatients((p.data ?? []) as Patient[]); setDoctors((d.data ?? []) as Doctor[]);
  }

  async function submit(event: FormEvent) {
    event.preventDefault(); setMessage("");
    const result = editingId ? await supabase.from("appointments").update(form).eq("id", editingId).select("*, patients(name, medical_record_no), doctors(name, specialization)").single() : await supabase.from("appointments").insert(form).select("*, patients(name, medical_record_no), doctors(name, specialization)").single();
    if (result.error) { setMessage(result.error.message); return; }
    await sendNotification(editingId ? "appointment.updated" : "appointment.created", result.data);
    setForm(initialForm); setEditingId(null); setMessage("Jadwal berhasil disimpan."); loadAll();
  }

  function edit(item: Appointment) { setEditingId(item.id); setForm({ patient_id: item.patient_id, doctor_id: item.doctor_id, appointment_date: item.appointment_date, appointment_time: item.appointment_time.slice(0,5), complaint: item.complaint ?? "", status: item.status }); window.scrollTo({ top: 0, behavior: "smooth" }); }
  async function remove(item: Appointment) { if (!confirm("Hapus jadwal ini?")) return; const { error } = await supabase.from("appointments").delete().eq("id", item.id); if (!error) { await sendNotification("appointment.deleted", item); loadAll(); } }

  return (
    <>
      <header className="page-header"><div><p className="eyebrow">PELAYANAN</p><h1>Jadwal Kunjungan</h1></div></header>
      <section className="split-grid wide-form">
        <form className="panel form-panel" onSubmit={submit}>
          <div className="panel-title"><h2>{editingId ? "Edit jadwal" : "Buat jadwal"}</h2></div>
          <label>Pasien</label><select required value={form.patient_id} onChange={(e) => setForm({ ...form, patient_id: e.target.value })}><option value="">Pilih pasien</option>{patients.map((p) => <option key={p.id} value={p.id}>{p.medical_record_no} — {p.name}</option>)}</select>
          <label>Dokter</label><select required value={form.doctor_id} onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}><option value="">Pilih dokter</option>{doctors.map((d) => <option key={d.id} value={d.id}>{d.name} — {d.specialization}</option>)}</select>
          <div className="form-grid"><div><label>Tanggal</label><input type="date" required value={form.appointment_date} onChange={(e) => setForm({ ...form, appointment_date: e.target.value })} /></div><div><label>Jam</label><input type="time" required value={form.appointment_time} onChange={(e) => setForm({ ...form, appointment_time: e.target.value })} /></div></div>
          <label>Keluhan</label><textarea rows={3} value={form.complaint} onChange={(e) => setForm({ ...form, complaint: e.target.value })} />
          <label>Status</label><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="terjadwal">Terjadwal</option><option value="hadir">Hadir</option><option value="selesai">Selesai</option><option value="batal">Batal</option></select>
          {message && <div className="alert">{message}</div>}
          <div className="actions"><button className="button primary">Simpan</button>{editingId && <button type="button" className="button secondary" onClick={() => { setEditingId(null); setForm(initialForm); }}>Batal</button>}</div>
        </form>
        <section className="panel"><div className="panel-title"><h2>Daftar jadwal</h2><span>{items.length} data</span></div><div className="table-wrap"><table><thead><tr><th>Tanggal</th><th>Pasien</th><th>Dokter</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
          {items.map((item) => <tr key={item.id}><td><strong>{item.appointment_date}</strong><small>{item.appointment_time.slice(0,5)}</small></td><td>{item.patients?.name}<small>{item.patients?.medical_record_no}</small></td><td>{item.doctors?.name}<small>{item.doctors?.specialization}</small></td><td><span className={`badge ${item.status}`}>{item.status}</span></td><td><div className="row-actions"><button onClick={() => edit(item)}>Edit</button><button className="danger" onClick={() => remove(item)}>Hapus</button></div></td></tr>)}
          {!items.length && <tr><td colSpan={5} className="empty">Belum ada jadwal.</td></tr>}
        </tbody></table></div></section>
      </section>
    </>
  );
}
