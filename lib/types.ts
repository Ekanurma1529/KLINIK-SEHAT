export type Patient = {
  id: string;
  medical_record_no: string;
  name: string;
  nik: string | null;
  birth_date: string | null;
  gender: "L" | "P";
  phone: string | null;
  address: string | null;
  created_at: string;
};

export type Doctor = {
  id: string;
  name: string;
  specialization: string;
  phone: string | null;
  schedule_text: string | null;
  created_at: string;
};

export type Appointment = {
  id: string;
  patient_id: string;
  doctor_id: string;
  appointment_date: string;
  appointment_time: string;
  complaint: string | null;
  status: "terjadwal" | "hadir" | "selesai" | "batal";
  created_at: string;
  patients?: { name: string; medical_record_no: string } | null;
  doctors?: { name: string; specialization: string } | null;
};
