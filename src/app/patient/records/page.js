"use client";

import DashboardLayout from "@/components/DashboardLayout";
import { useState, useEffect } from "react";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import { FileText as IconFile, Loader2 as IconLoader } from "lucide-react";

export default function Records() {
  const [pres, setPres] = useState([]);
  const [reps, setReps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("pres");

  useEffect(() => {
    async function getRecords() {
      try {
        const [pRes, rRes] = await Promise.all([
          api.get("/prescriptions/my"),
          api.get("/reports/my")
        ]);
        setPres(pRes.data.prescriptions || pRes.data || []);
        setReps(rRes.data.reports || rRes.data || []);
      } catch {
        toast.error("Failed to fetch records");
      } finally {
        setLoading(false);
      }
    }
    getRecords();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold flex items-center gap-2 text-gray-800 tracking-tight">
          <IconFile size={24} className="text-[#018786]" /> Medical Records
        </h1>

        <div className="flex border-b gap-4">
          <button 
            onClick={() => setTab("pres")} 
            className={`px-4 py-2 text-sm font-bold transition-all ${tab === 'pres' ? 'border-b-2 border-[#018786] text-[#018786]' : 'text-gray-400 hover:text-gray-600'}`}
          >
            Prescriptions
          </button>
          <button 
            onClick={() => setTab("reps")} 
            className={`px-4 py-2 text-sm font-bold transition-all ${tab === 'reps' ? 'border-b-2 border-[#018786] text-[#018786]' : 'text-gray-400 hover:text-gray-600'}`}
          >
            Medical Reports
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <IconLoader className="animate-spin text-[#018786]" size={32} />
          </div>
        ) : (
          <div className="space-y-4">
            {tab === "pres" ? (
              pres.length === 0 ? (
                <div className="p-10 text-center border-2 border-dashed border-gray-100 rounded-xl text-gray-400 italic">
                  No prescriptions found.
                </div>
              ) : (
                pres.map((p, i) => (
                  <div key={i} className="card p-5 border-l-4 border-[#018786] shadow-sm bg-white hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-3">
                      <p className="font-extrabold text-[#018786]">Prescription Record</p>
                      <span className="text-xs font-bold text-gray-400 bg-gray-50 px-2 py-1 rounded">
                        {p.createdAt?.split('T')[0]}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {p.medicines?.map((m, mi) => (
                        <div key={mi} className="flex justify-between border-b border-gray-50 pb-1 text-sm">
                          <span className="font-bold text-gray-700">{m.name}</span>
                          <span className="text-gray-500">{m.dosage} | {m.duration}</span>
                        </div>
                      ))}
                    </div>
                    {p.notes && (
                      <p className="mt-3 text-sm text-gray-500 italic bg-gray-50 p-2 rounded">
                        Note: {p.notes}
                      </p>
                    )}
                  </div>
                ))
              )
            ) : (
              reps.length === 0 ? (
                <div className="p-10 text-center border-2 border-dashed border-gray-100 rounded-xl text-gray-400 italic">
                  No medical reports found.
                </div>
              ) : (
                reps.map((r, i) => (
                  <div key={i} className="card p-5 border-l-4 border-gray-400 shadow-sm bg-white hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-extrabold text-gray-800">Medical Report</p>
                      <span className="text-xs font-bold text-gray-400 bg-gray-50 px-2 py-1 rounded">
                        {r.createdAt?.split('T')[0]}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-gray-600 mb-1">
                      Diagnosis: <span className="font-bold text-gray-800">{r.diagnosis}</span>
                    </p>
                    {r.testRecommended && (
                      <p className="text-sm text-gray-600">
                        Recommended: <span className="font-bold text-gray-800">{r.testRecommended}</span>
                      </p>
                    )}
                    {r.remarks && (
                      <p className="mt-3 text-sm text-gray-500 italic bg-gray-50 p-2 rounded">
                        {r.remarks}
                      </p>
                    )}
                  </div>
                ))
              )
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
