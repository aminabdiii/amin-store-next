import AuthGate from "@/ui/AuthGate";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate locale="fa" mode="admin">
      {children}
    </AuthGate>
  );
}
