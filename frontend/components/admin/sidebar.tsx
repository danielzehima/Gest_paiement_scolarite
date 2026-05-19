"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";

const navItems = [
  { href: "/dashboard",  label: "Tableau de bord", icon: "📊" },
  { href: "/eleves",     label: "Élèves",          icon: "👩‍🎓" },
  { href: "/classes",    label: "Classes",          icon: "🏫" },
  { href: "/paiements",  label: "Paiements",        icon: "💳" },
  { href: "/arrieres",   label: "Arriérés",         icon: "⚠️" },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex flex-col w-60 bg-primary-700 text-white">
      {/* Brand */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-primary-600">
        <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center font-bold text-lg">
          S
        </div>
        <span className="font-bold text-lg">ScolarPay CI</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={clsx(
              "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
              pathname.startsWith(item.href)
                ? "bg-white/20 text-white"
                : "text-white/70 hover:bg-white/10 hover:text-white"
            )}
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Pied de sidebar */}
      <div className="px-6 py-4 border-t border-primary-600 text-xs text-white/50">
        ScolarPay CI v1.0
      </div>
    </aside>
  );
}
