"use client";

import DashboardLayout from "@/components/DashboardLayout";
import { useForm } from "react-hook-form";
import { useState } from "react";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import { CalendarPlus, Loader2 } from "lucide-react";

const times = [];
for (let i = 9; i < 17; i++) {
  times.push(`${i}:00-${i}:15`, `${i}:15-${i}:30`, `${i}:30-${i}:45`, `${i}:45-${i+1}:00`);
}

export default function BookSelection() {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const today = new Date().toISOString().split("T")[0];

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await api.post("/appointments", {
        appointmentDate: data.date,
        timeSlot: data.slot,
      });
      toast.success("Booked successfully!");
      reset();
    } catch (err) {
      toast.error(err.response?.data?.error || "Error booking appt");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-xl mx-auto">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <CalendarPlus size={24} /> Book Appointment
        </h1>

        <div className="card p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="input-label">Select Date</label>
              <input type="date" min={today} className={`input-field ${errors.date ? "border-black" : ""}`}
                {...register("date", { required: "Please pick a date" })} />
            </div>

            <div>
              <label className="input-label">Select Slot</label>
              <select className={`input-field ${errors.slot ? "border-black" : ""}`}
                {...register("slot", { required: "Please pick a slot" })}>
                <option value="">Choose...</option>
                {times.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary w-full py-3">
              {loading ? <Loader2 className="animate-spin" size={20} /> : "Confirm Booking"}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
