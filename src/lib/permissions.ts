import type { User } from "@/types";

interface NavRoute {
  href: string;
  permission?: string;
}

const clientRoutes: NavRoute[] = [
  { href: "/agendamentos", permission: "appointments" },
  { href: "/logs", permission: "logs" },
  { href: "/minha-conta" }, // always available
];

const adminRoutes: NavRoute[] = [
  { href: "/admin/agendamentos" },
  { href: "/admin/logs" },
  { href: "/admin/clientes" },
];

export function getDefaultRoute(user: User): string {
  if (user.role === "admin") {
    return adminRoutes[0].href;
  }

  const permissions = user.permissions || [];

  for (const route of clientRoutes) {
    if (!route.permission || permissions.includes(route.permission)) {
      return route.href;
    }
  }

  return "/minha-conta";
}
