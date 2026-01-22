"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/images/Logo";
import {
  CalendarIcon,
  LogsIcon,
  UserIcon,
  UsersIcon,
  ChevronDownIcon,
  LogOutIcon,
  MenuIcon,
  XIcon,
} from "@/components/icons";
import { useLogout } from "@/features/auth";

type UserRole = "client" | "admin";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string; size?: number }>;
  permission?: string;
}

interface SidebarProps {
  role: UserRole;
  userName: string;
  permissions?: string[];
}

const clienteNavItems: NavItem[] = [
  {
    label: "Agendamentos",
    href: "/agendamentos",
    icon: CalendarIcon,
    permission: "appointments",
  },
  { label: "Logs", href: "/logs", icon: LogsIcon, permission: "logs" },
  { label: "Minha Conta", href: "/minha-conta", icon: UserIcon }, // always visible
];

const adminNavItems: NavItem[] = [
  { label: "Agendamentos", href: "/admin/agendamentos", icon: CalendarIcon },
  { label: "Logs", href: "/admin/logs", icon: LogsIcon },
  { label: "Clientes", href: "/admin/clientes", icon: UsersIcon },
];

export function Sidebar({ role, userName, permissions = [] }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const logout = useLogout();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const roleLabel = role === "admin" ? "Admin" : "Cliente";

  const navItems = (role === "admin" ? adminNavItems : clienteNavItems).filter(
    (item) =>
      !item.permission ||
      role === "admin" ||
      permissions.includes(item.permission),
  );

  const defaultHref =
    navItems[0]?.href ||
    (role === "admin" ? "/admin/agendamentos" : "/minha-conta");

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }

    if (isMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileOpen]);

  async function handleLogout() {
    await logout.mutateAsync();
    router.push("/login");
  }

  return (
    <>
      <header className="fixed top-0 left-0 right-0 h-16 bg-background border-b border-border flex items-center justify-between px-4 z-40 md:hidden">
        <Link href={defaultHref}>
          <Logo size={40} />
        </Link>
        <button
          onClick={() => setIsMobileOpen(true)}
          className="p-2 hover:bg-black/5 rounded-[5px] transition-colors"
          aria-label="Abrir menu"
        >
          <MenuIcon size={24} />
        </button>
      </header>

      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside
        className={`
          fixed left-0 top-0 h-screen w-65 bg-background border-r border-border flex flex-col z-50
          transition-transform duration-300 ease-in-out
          md:translate-x-0
          ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="px-6 py-8 h-25 border-b border-border flex items-center justify-between">
          <Link href={defaultHref}>
            <Logo size={51.7} />
          </Link>
          <button
            onClick={() => setIsMobileOpen(false)}
            className="md:hidden p-2 -mr-2 hover:bg-black/5 rounded-[5px] transition-colors"
            aria-label="Fechar menu"
          >
            <XIcon size={24} />
          </button>
        </div>

        <nav className="flex-1 px-4 pt-5">
          <ul className="space-y-2.5">
            {navItems.map((item) => {
              const isActive = pathname.startsWith(item.href);
              const Icon = item.icon;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setIsMobileOpen(false)}
                    className={`
                      flex items-center gap-3 px-5 py-3.5 rounded-[5px] text-sm font-medium
                      transition-colors duration-200
                      ${
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "text-foreground hover:bg-black/5"
                      }
                    `}
                  >
                    <Icon size={20} />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-4 border-t border-border relative" ref={menuRef}>
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="w-full flex items-center justify-between px-4 py-3 rounded-[5px] hover:bg-black/5 transition-colors cursor-pointer"
          >
            <div className="text-left">
              <p className="text-sm font-semibold">{userName}</p>
              <p className="text-xs text-muted">{roleLabel}</p>
            </div>
            <ChevronDownIcon
              size={16}
              className={`text-muted transition-transform duration-200 ${
                isMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {isMenuOpen && (
            <div className="absolute bottom-full left-4 right-4 mb-2 bg-white rounded-[5px] border border-border shadow-lg overflow-hidden">
              <button
                onClick={handleLogout}
                disabled={logout.isPending}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-foreground hover:bg-black/5 transition-colors cursor-pointer disabled:opacity-50"
              >
                <LogOutIcon size={18} />
                {logout.isPending ? "Saindo..." : "Sair"}
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
