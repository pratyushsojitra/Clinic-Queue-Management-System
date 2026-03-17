"use client";

import DashboardLayout from "@/components/DashboardLayout";
import { useState, useEffect } from "react";
import Cookies from "js-cookie";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import { Users, Activity, Loader2 } from "lucide-react";
import Link from "next/link";

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [clinic, setClinic] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const u = Cookies.get("user");
      if (u) setUser(JSON.parse(u));
    } catch {}
  }, []);

  useEffect(() => {
    async function loadClinic() {
      try {
        const res = await api.get("/admin/clinic");
        setClinic(res.data.clinic || res.data);
      } catch (err) {
        toast.error("Failed to load clinic info");
      } finally {
        setLoading(false);
      }
    }
    loadClinic();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Welcome, {user?.name || "Admin"}</h1>
          <p className="text-gray-500 text-sm mt-1">Admin Dashboard</p>
        </div>



        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="animate-spin" size={24} />
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Users", val: clinic?.userCount ?? "-" },
              { label: "Appointments", val: clinic?.appointmentCount ?? "-" },
              { label: "Queue", val: clinic?.queueCount ?? "-" },
              { label: "Status", val: "Active" },
            ].map((s) => (
              <div key={s.label} className="card p-4">
                <p className="text-xs text-gray-500 font-semibold uppercase">{s.label}</p>
                <p className="text-2xl font-bold mt-1">{s.val}</p>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link href="/admin/users" className="card p-5 flex items-center gap-3 hover:bg-gray-50">
            <Users size={20} />
            <div>
              <h3 className="font-semibold">Manage Users</h3>
              <p className="text-gray-500 text-sm">Add or view clinic users</p>
            </div>
          </Link>
          <Link href="/tv-display" target="_blank" className="card p-5 flex items-center gap-3 hover:bg-gray-50">
            <Activity size={20} />
            <div>
              <h3 className="font-semibold">TV Display</h3>
              <p className="text-gray-500 text-sm">Open queue display for waiting room</p>
            </div>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}
