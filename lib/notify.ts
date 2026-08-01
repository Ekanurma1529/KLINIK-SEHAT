import { supabase } from "@/lib/supabase";

export async function sendNotification(
  event: string,
  data: Record<string, unknown>,
) {
  const { data: authData } = await supabase.auth.getSession();
  const token = authData.session?.access_token;

  if (!token) return;

  const response = await fetch("/api/notify", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ event, data }),
  });

  if (!response.ok) {
    console.warn("Notifikasi n8n gagal dikirim.");
  }
}
