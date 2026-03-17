"use client";

import DashboardLayout from "@/components/DashboardLayout";
import { useState, useEffect } from "react";
import Cookies from "js-cookie";
import { Users, Tv, ListOrdered } from "lucide-react";
import Link from "next/link";

export default function ReceptionHome() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const u = Cookies.get("user");
      if (u) setUser(JSON.parse(u));
    } catch {}
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Main Counter,</h1>
          <p className="text-gray-500 text-sm">Welcome {user?.name || "Receptionist"}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
           <Link href="/receptionist/queue" className="card p-6 border-l-4 border-black group">
              <h3 className="font-bold flex items-center gap-2 group-hover:underline"><ListOrdered size={20}/> Queue Management</h3>
              <p className="text-sm text-gray-500 mt-2">Update patient status and manage the daily token sequence.</p>
           </Link>

           <Link href="/tv-display" target="_blank" className="card p-6 border-l-4 border-gray-300 group">
              <h3 className="font-bold flex items-center gap-2 group-hover:underline"><Tv size={20}/> TV Monitor</h3>
              <p className="text-sm text-gray-500 mt-2">Display the live queue for the patient waiting area.</p>
           </Link>
        </div>

        <div className="card p-5 bg-gray-50 border-dashed">
           <p className="text-sm text-gray-400">System logged in since morning.</p>
        </div>
      </div>
    </DashboardLayout>
  );
}
