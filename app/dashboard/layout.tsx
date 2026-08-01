import AuthGuard from "@/components/AuthGuard";
import Sidebar from "@/components/Sidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <div className="dashboard-shell">
        <Sidebar />
        <main className="dashboard-content">{children}</main>
      </div>
    </AuthGuard>
  );
}
