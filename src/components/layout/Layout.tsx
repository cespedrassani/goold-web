import { Sidebar } from "./Sidebar";

type UserRole = "client" | "admin";

interface LayoutProps {
  children: React.ReactNode;
  role: UserRole;
  userName: string;
  permissions?: string[];
}

export function Layout({ children, role, userName, permissions }: LayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar role={role} userName={userName} permissions={permissions} />
      <main className="pt-16 md:pt-0 md:ml-65 bg-white min-h-screen">
        {children}
      </main>
    </div>
  );
}
