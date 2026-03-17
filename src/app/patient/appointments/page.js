"use client";

import DashboardLayout from "@/components/DashboardLayout";
import { useState, useEffect } from "react";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import { CalendarCheck, RefreshCw, Loader2, Eye, X } from "lucide-react";

export default function Appointments() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);

  async function loadData() {
    setLoading(true);
    try {
      const res = await api.get("/appointments/my");
      setData(res.data.appointments || res.data || []);
    } catch {
      toast.error("Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  async function showDetail(id) {
    try {
      const res = await api.get(`/appointments/${id}`);
      setDetail(res.data.appointment || res.data);
    } catch {
      toast.error("Error loading detail");
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold flex items-center gap-2"><CalendarCheck /> Appointments</h1>
          <button onClick={loadData} className="btn btn-secondary btn-sm"><RefreshCw size={14} /></button>
        </div>

        {loading ? (
          <div className="flex justify-center p-10"><Loader2 className="animate-spin" /></div>
        ) : data.length === 0 ? (
          <p className="text-center p-10 text-gray-500 card">No appointments found.</p>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Slot</th>
                  <th>Token</th>
                  <th>Status</th>
                  <th>-</th>
                </tr>
              </thead>
              <tbody>
                {data.map((a, i) => (
                  <tr key={a.id || i}>
                    <td>{a.appointmentDate || a.date}</td>
                    <td>{a.timeSlot}</td>
                    <td>{a.queueEntry?.tokenNumber || "-"}</td>
                    <td>
                      <span className={`badge ${a.queueEntry?.status === 'in_progress' ? 'badge-in_progress' : 'badge-waiting'}`}>
                        {a.queueEntry?.status || a.status}
                      </span>
                    </td>
                    <td>
                      <button onClick={() => showDetail(a.id || a._id)} className="text-black underline text-sm">View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {detail && (
          <div className="modal-overlay" onClick={() => setDetail(null)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold">Details</h3>
                <X className="cursor-pointer" size={20} onClick={() => setDetail(null)} />
              </div>
              <div className="space-y-4 text-sm">
                <p><strong>Date:</strong> {detail.appointmentDate}</p>
                <p><strong>Time:</strong> {detail.timeSlot}</p>
                {detail.prescription && (
                  <div>
                    <p className="font-bold border-b mb-2">Prescription</p>
                    {detail.prescription.medicines?.map((m, idx) => (
                      <p key={idx}>{m.name} - {m.dosage} ({m.duration})</p>
                    ))}
                    <p className="mt-1">Notes: {detail.prescription.notes}</p>
                  </div>
                )}
                {detail.report && (
                  <div>
                    <p className="font-bold border-b mb-2">Report</p>
                    <p>Diagnosis: {detail.report.diagnosis}</p>
                    <p>Tests: {detail.report.testRecommended}</p>
                  </div>
                )}
                {!detail.prescription && !detail.report && <p className="text-gray-400">No report available yet.</p>}
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
