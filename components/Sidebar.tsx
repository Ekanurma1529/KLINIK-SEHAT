"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const menus = [
  { href: "/dashboard", label: "Dashboard", icon: "▦" },
  { href: "/dashboard/pasien", label: "Pasien", icon: "●" },
  { href: "/dashboard/dokter", label: "Dokter", icon: "+" },
  { href: "/dashboard/jadwal", label: "Jadwal", icon: "□" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  return (
    <aside className="sidebar">
      <div>
        <div className="sidebar-brand">
          <div className="brand-mark small">+</div>
          <div><strong>Klinik</strong><small>Admin Panel</small></div>
        </div>
        <nav>
          {menus.map((menu) => (
            <Link key={menu.href} href={menu.href} className={pathname === menu.href ? "active" : ""}>
              <span>{menu.icon}</span>{menu.label}
            </Link>
          ))}
        </nav>
      </div>
      <button className="logout" onClick={logout}>Keluar</button>
    </aside>
  );
}
