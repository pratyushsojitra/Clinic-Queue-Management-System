"use client";

import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Users, CalendarPlus, CalendarCheck,
  FileText, ListOrdered, Tv, Stethoscope, LogOut, Menu, X,
} from "lucide-react";
import { useState, useEffect } from "react";

const navItems = {
  admin: {
    title: "Admin",
    links: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
      { href: "/admin/users", label: "Users", icon: Users },
    ],
  },
  doctor: {
    title: "Doctor",
    links: [
      { href: "/doctor", label: "Dashboard", icon: LayoutDashboard },
      { href: "/doctor/queue", label: "Queue", icon: ListOrdered },
    ],
  },
  patient: {
    title: "Patient",
    links: [
      { href: "/patient", label: "Dashboard", icon: LayoutDashboard },
      { href: "/patient/book", label: "Book Appointment", icon: CalendarPlus },
      { href: "/patient/appointments", label: "Appointments", icon: CalendarCheck },
      { href: "/patient/records", label: "Records", icon: FileText },
    ],
  },
  receptionist: {
    title: "Receptionist",
    links: [
      { href: "/receptionist", label: "Dashboard", icon: LayoutDashboard },
      { href: "/receptionist/queue", label: "Queue", icon: ListOrdered },
      { href: "/tv-display", label: "TV Display", icon: Tv },
    ],
  },
};

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      const u = Cookies.get("user");
      if (u) setUser(JSON.parse(u));
    } catch {
      router.push("/login");
    }
  }, [router]);

  const logout = () => {
    Cookies.remove("token");
    Cookies.remove("user");
    router.push("/login");
  };

  if (!user) return null;

  const role = user.role?.toLowerCase();
  const config = navItems[role];
  if (!config) return null;

  const content = (
    <div className="flex flex-col h-full text-white">
      <div className="p-6 border-b border-white/10">
        <h2 className="font-extrabold text-2xl tracking-tight">ClinicQ</h2>
        <p className="text-white/60 text-[10px] uppercase font-bold tracking-widest mt-1">{config.title} Panel</p>
      </div>

      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        {config.links.map((link) => {
          const active = pathname === link.href;
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                active 
                  ? "bg-white text-[#018786] shadow-lg shadow-black/5" 
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={18} />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 bg-black/10">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center text-sm font-bold border border-white/10">
            {user.name?.charAt(0)?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-semibold truncate">{user.name}</p>
            <p className="text-white/50 text-[11px] truncate">{user.email}</p>
          </div>
        </div>
        <button onClick={logout} className="flex items-center gap-2 w-full px-4 py-2.5 rounded-xl text-sm text-white/70 hover:bg-red-500/20 hover:text-red-100 transition-colors">
          <LogOut size={16} /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      <button 
        onClick={() => setMobileOpen(true)} 
        className="lg:hidden fixed top-4 left-4 z-40 p-2.5 bg-[#018786] text-white rounded-xl shadow-lg border border-white/20 active:scale-95 transition-transform"
      >
        <Menu size={20} />
      </button>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50 animate-in fade-in duration-300" onClick={() => setMobileOpen(false)}>
          <div 
            className="w-72 h-full bg-[#018786] shadow-2xl animate-in slide-in-from-left duration-300" 
            onClick={e => e.stopPropagation()}
          >
            <button 
              onClick={() => setMobileOpen(false)} 
              className="absolute top-5 right-5 p-2 bg-white/10 rounded-lg text-white"
            >
              <X size={18} />
            </button>
            {content}
          </div>
        </div>
      )}

      <aside className="hidden lg:flex flex-col bg-[#018786] w-64 h-screen sticky top-0 shadow-xl border-r border-white/5">
        {content}
      </aside>
    </>
  );
}
