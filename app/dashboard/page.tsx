"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Appointment } from "@/lib/types";

export default function DashboardPage() {
  const [stats, setStats] = useState({ patients: 0, doctors: 0, appointments: 0, today: 0 });
  const [todayAppointments, setTodayAppointments] = useState<Appointment[]>([]);

  useEffect(() => { loadDashboard(); }, []);

  async function loadDashboard() {
    const today = new Date().toISOString().slice(0, 10);
    const [patients, doctors, appointments, todayResult] = await Promise.all([
      supabase.from("patients").select("id", { count: "exact", head: true }),
      supabase.from("doctors").select("id", { count: "exact", head: true }),
      supabase.from("appointments").select("id", { count: "exact", head: true }),
      supabase.from("appointments")
        .select("*, patients(name, medical_record_no), doctors(name, specialization)")
        .eq("appointment_date", today)
        .order("appointment_time"),
    ]);
    setStats({
      patients: patients.count ?? 0,
      doctors: doctors.count ?? 0,
      appointments: appointments.count ?? 0,
      today: todayResult.data?.length ?? 0,
    });
    setTodayAppointments((todayResult.data ?? []) as Appointment[]);
  }

  return (
    <>
      <header className="page-header">
        <div><p className="eyebrow">RINGKASAN OPERASIONAL</p><h1>Dashboard Klinik</h1></div>
        <div className="date-pill">{new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div>
      </header>

      <section className="stats-grid">
        <article className="stat-card"><span>Total Pasien</span><strong>{stats.patients}</strong><small>Data pasien terdaftar</small></article>
        <article className="stat-card"><span>Total Dokter</span><strong>{stats.doctors}</strong><small>Dokter dalam sistem</small></article>
        <article className="stat-card"><span>Total Jadwal</span><strong>{stats.appointments}</strong><small>Seluruh kunjungan</small></article>
        <article className="stat-card accent"><span>Jadwal Hari Ini</span><strong>{stats.today}</strong><small>Perlu dipantau admin</small></article>
      </section>

      <section className="panel">
        <div className="panel-title"><div><p className="eyebrow">HARI INI</p><h2>Daftar kunjungan</h2></div></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Jam</th><th>Pasien</th><th>Dokter</th><th>Keluhan</th><th>Status</th></tr></thead>
            <tbody>
              {todayAppointments.map((item) => (
                <tr key={item.id}>
                  <td>{item.appointment_time.slice(0,5)}</td>
                  <td><strong>{item.patients?.name}</strong><small>{item.patients?.medical_record_no}</small></td>
                  <td>{item.doctors?.name}<small>{item.doctors?.specialization}</small></td>
                  <td>{item.complaint || "-"}</td>
                  <td><span className={`badge ${item.status}`}>{item.status}</span></td>
                </tr>
              ))}
              {!todayAppointments.length && <tr><td colSpan={5} className="empty">Belum ada jadwal hari ini.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
