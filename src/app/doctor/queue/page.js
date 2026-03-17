"use client";

import DashboardLayout from "@/components/DashboardLayout";
import { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import { ListOrdered, X, Loader2, Plus, Trash2, RefreshCw } from "lucide-react";

export default function QueueList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [presModel, setPresModel] = useState(null);
  const [repModel, setRepModel] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadItems() {
    setLoading(true);
    try {
      const res = await api.get("/doctor/queue");
      setItems(res.data.queue || res.data || []);
    } catch {
      toast.error("Failed to load queue");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadItems(); }, []);

  const presForm = useForm({ defaultValues: { medicines: [{ name: "", dosage: "", duration: "" }], notes: "" } });
  const { fields, append, remove } = useFieldArray({ control: presForm.control, name: "medicines" });

  const repForm = useForm();

  const handlePres = async (data) => {
    const aid = presModel.appointmentId || presModel.appointment?._id || presModel.appointment?.id || presModel.id || presModel._id;
    if (!aid) return toast.error("Missing appointment ID");
    
    setSubmitting(true);
    try {
      await api.post(`/prescriptions/${aid}`, data);
      toast.success("Prescription saved");
      setPresModel(null);
      presForm.reset();
      loadItems();
    } catch (err) { 
      toast.error(err.response?.data?.error || err.response?.data?.message || "Error saving prescription"); 
    } finally {
      setSubmitting(false);
    }
  };

  const handleRep = async (data) => {
    const aid = repModel.appointmentId || repModel.appointment?._id || repModel.appointment?.id || repModel.id || repModel._id;
    if (!aid) return toast.error("Missing appointment ID");

    setSubmitting(true);
    try {
      await api.post(`/reports/${aid}`, data);
      toast.success("Report saved");
      setRepModel(null);
      repForm.reset();
      loadItems();
    } catch (err) { 
      toast.error(err.response?.data?.error || err.response?.data?.message || "Error saving report"); 
    } finally {
      setSubmitting(false);
    }
  };

  const current = items.filter(i => {
    const s = i.status?.toLowerCase();
    return s === "in_progress" || s === "in-progress" || s === "serving";
  });
  const others = items.filter(i => {
    const s = i.status?.toLowerCase();
    return s !== "in_progress" && s !== "in-progress" && s !== "serving";
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold flex items-center gap-2 text-gray-800 tracking-tight">
            <ListOrdered size={24} className="text-[#018786]" /> Daily Queue
          </h1>
          <button onClick={loadItems} className="btn btn-secondary btn-sm text-xs px-4">
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-[#018786]" size={32} /></div>
        ) : (
          <div className="space-y-6">
             {items.length > 0 ? (
               items.map((i, idx) => {
                 const isServing = i.status?.toLowerCase() === "in_progress" || i.status?.toLowerCase() === "in-progress" || i.status?.toLowerCase() === "serving";
                 return (
                  <div key={i.id || idx} className={`card p-5 border-l-4 ${isServing ? 'border-[#018786] bg-[#018786]/5 shadow-md shadow-[#018786]/10' : 'border-gray-200'} relative overflow-hidden transition-all hover:shadow-lg mb-4`}>
                    {isServing && <div className="absolute top-0 right-0 px-3 py-1 bg-[#018786] text-white text-[10px] font-bold uppercase tracking-wider rounded-bl-lg">Now Serving</div>}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${isServing ? 'bg-[#018786] text-white' : 'bg-gray-100 text-gray-400'}`}>
                          #{i.tokenNumber || i.tokenNo}
                        </div>
                        <div>
                          <p className="font-bold text-gray-800 text-lg line-clamp-1">{i.patientName}</p>
                          <p className={`text-xs font-semibold uppercase tracking-wider ${isServing ? 'text-[#018786]' : 'text-gray-400'}`}>{i.status}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                        <button onClick={() => setPresModel(i)} className="btn btn-primary btn-sm flex-1 sm:flex-none py-2 px-4 shadow-sm text-xs font-bold">Prescription</button>
                        <button onClick={() => setRepModel(i)} className="btn btn-secondary btn-sm flex-1 sm:flex-none py-2 px-4 text-xs font-bold">Clinical Note</button>
                      </div>
                    </div>
                  </div>
                 );
               })
             ) : (
               <div className="card p-10 text-center border-dashed border-2 border-gray-100">
                  <p className="text-gray-400 font-medium italic">The queue is currently empty.</p>
               </div>
             )}
          </div>
        )}

        {presModel && (
          <div className="modal-overlay" onClick={() => setPresModel(null)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between mb-4"><h3 className="font-bold">Prescription</h3><X className="cursor-pointer" onClick={() => setPresModel(null)} /></div>
              <form onSubmit={presForm.handleSubmit(handlePres)} className="space-y-4">
                <div className="space-y-2">
                  {fields.map((f, idx) => (
                    <div key={f.id} className="p-3 border rounded-lg space-y-2">
                      <div className="flex justify-between text-xs font-bold"><span>Medicine {idx+1}</span> {fields.length > 1 && <Trash2 size={14} className="cursor-pointer" onClick={() => remove(idx)} />}</div>
                      <input className="input-field text-sm" placeholder="Name" {...presForm.register(`medicines.${idx}.name`, { required: true })} />
                      <div className="grid grid-cols-2 gap-2">
                        <input className="input-field text-sm" placeholder="Dosage" {...presForm.register(`medicines.${idx}.dosage`, { required: true })} />
                        <input className="input-field text-sm" placeholder="Duration" {...presForm.register(`medicines.${idx}.duration`, { required: true })} />
                      </div>
                    </div>
                  ))}
                  <button type="button" onClick={() => append({name:'',dosage:'',duration:''})} className="text-sm font-bold flex items-center gap-1 border p-2 rounded w-full justify-center">
                    <Plus size={14} /> Add Another
                  </button>
                </div>
                <input className="input-field" placeholder="Notes (optional)" {...presForm.register("notes")} />
                <button type="submit" disabled={submitting} className="btn btn-primary w-full flex items-center justify-center gap-2">
                  {submitting ? <Loader2 size={16} className="animate-spin" /> : null}
                  {submitting ? "Saving..." : "Save Changes"}
                </button>
              </form>
            </div>
          </div>
        )}

        {repModel && (
          <div className="modal-overlay" onClick={() => setRepModel(null)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between mb-4"><h3 className="font-bold">Medical Report</h3><X className="cursor-pointer" onClick={() => setRepModel(null)} /></div>
              <form onSubmit={repForm.handleSubmit(handleRep)} className="space-y-4">
                <textarea className="input-field h-24" placeholder="Diagnosis..." {...repForm.register("diagnosis", { required: true })} />
                <input className="input-field" placeholder="Test Recommended" {...repForm.register("testRecommended")} />
                <textarea className="input-field h-20" placeholder="Remarks" {...repForm.register("remarks")} />
                <button type="submit" disabled={submitting} className="btn btn-primary w-full flex items-center justify-center gap-2">
                  {submitting ? <Loader2 size={16} className="animate-spin" /> : null}
                  {submitting ? "Saving..." : "Save Report"}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
