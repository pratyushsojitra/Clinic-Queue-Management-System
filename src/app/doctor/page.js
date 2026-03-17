"use client";

import DashboardLayout from "@/components/DashboardLayout";
import { useState, useEffect } from "react";
import Cookies from "js-cookie";
import { Stethoscope, ListOrdered } from "lucide-react";
import Link from "next/link";

export default function DoctorHome() {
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
          <h1 className="text-2xl font-bold">Welcome, Dr. {user?.name || "Doctor"}</h1>
          <p className="text-gray-500 text-sm">Doctor Portal</p>
        </div>



        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
           <div className="card p-5 border-l-4 border-black">
              <h3 className="font-bold flex items-center gap-2"><ListOrdered size={18}/> Queue Status</h3>
              <p className="text-sm text-gray-500 mt-1">Check how many patients are waiting for you.</p>
           </div>
           <div className="card p-5">
              <h3 className="font-bold flex items-center gap-2"><Stethoscope size={18}/> Clinical Notes</h3>
              <p className="text-sm text-gray-500 mt-1">Write and save patient medical reports.</p>
           </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
