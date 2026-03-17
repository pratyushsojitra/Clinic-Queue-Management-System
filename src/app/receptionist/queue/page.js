"use client";

import DashboardLayout from "@/components/DashboardLayout";
import { useState, useEffect } from "react";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import { ListOrdered, Search, RefreshCw, Loader2 } from "lucide-react";

export default function ManageQueue() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  const today = new Date().toISOString().split("T")[0];

  async function loadData() {
    setLoading(true);
    try {
      const res = await api.get(`/queue?date=${today}`);
      setData(res.data.queue || res.data || []);
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  async function updateStatus(id, newStatus) {
    try {
      await api.patch(`/queue/${id}`, { status: newStatus });
      toast.success("Updated");
      loadData();
    } catch {
      toast.error("Failed to update");
    }
  }

  const filtered = data.filter(i =>
    (i.appointment?.patient?.name || i.patientName || "").toLowerCase().includes(query.toLowerCase()) ||
    (i.tokenNumber || "").toString().includes(query)
  );

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold flex items-center gap-2 text-gray-800 tracking-tight"><ListOrdered size={24} className="text-[#018786]" /> Queue Control</h1>
          <button onClick={loadData} className="btn btn-secondary btn-sm"><RefreshCw size={14} /></button>
        </div>

        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input-field pl-11" placeholder="Find patient by name or token..." value={query} onChange={e => setQuery(e.target.value)} />
        </div>

        {loading ? <div className="flex justify-center py-20"><Loader2 className="animate-spin text-[#018786]" size={32} /></div> : (
          <div className="table-container shadow-sm bg-white">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tkn</th>
                  <th>Patient Name</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((i, idx) => (
                  <tr key={idx}>
                    <td className="font-bold text-[#018786]">#{i.tokenNumber}</td>
                    <td className="font-medium">{i.appointment?.patient?.name || i.patientName}</td>
                    <td className="text-xs text-gray-500">{i.appointment?.patient?.phone || "-"}</td>
                    <td><span className={`badge badge-${i.status}`}>{i.status}</span></td>
                    <td>
                      <div className="flex gap-2">
                        {i.status === 'waiting' && (
                          <>
                            <button onClick={() => updateStatus(i.id || i._id, "in_progress")} className="text-xs font-bold px-3 py-1.5 border border-[#018786]/20 text-[#018786] rounded-lg hover:bg-[#018786] hover:text-white transition-all">Serve</button>
                            <button onClick={() => updateStatus(i.id || i._id, "skipped")} className="text-xs px-3 py-1.5 border border-gray-100 text-gray-400 rounded-lg hover:bg-gray-50">Skip</button>
                          </>
                        )}
                        {i.status === 'in_progress' && (
                          <button onClick={() => updateStatus(i.id || i._id, "done")} className="text-xs font-bold px-3 py-1.5 bg-[#018786] text-white rounded-lg hover:bg-[#007675] shadow-sm">Mark Done</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
