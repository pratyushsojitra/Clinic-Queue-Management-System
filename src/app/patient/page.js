"use client";

import DashboardLayout from "@/components/DashboardLayout";
import { useState, useEffect } from "react";
import Cookies from "js-cookie";
import { CalendarPlus, CalendarCheck, FileText, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function PatientDashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const u = Cookies.get("user");
      if (u) setUser(JSON.parse(u));
    } catch {}
  }, []);

  const links = [
    { href: "/patient/book", label: "Book Appointment", icon: CalendarPlus, desc: "Schedule a new visit" },
    { href: "/patient/appointments", label: "My Appointments", icon: CalendarCheck, desc: "See your upcoming visits" },
    { href: "/patient/records", label: "Medical Records", icon: FileText, desc: "View your prescriptions" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Hello, {user?.name || "Patient"}</h1>
          <p className="text-gray-500 text-sm">Welcome to your portal</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {links.map((item) => (
            <Link key={item.href} href={item.href} className="card p-6 group">
              <div className="w-12 h-12 bg-[#018786]/5 text-[#018786] rounded-xl flex items-center justify-center mb-4 group-hover:bg-[#018786] group-hover:text-white transition-all duration-300">
                <item.icon size={22} />
              </div>
              <h3 className="font-bold text-gray-800 flex items-center gap-2 group-hover:text-[#018786] transition-colors">
                {item.label} <ArrowRight size={16} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
              </h3>
              <p className="text-gray-500 text-sm mt-1.5">{item.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
