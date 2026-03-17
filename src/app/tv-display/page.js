"use client";

import { useState, useEffect } from "react";
import api from "@/lib/axios";
import { Activity, Clock, Wifi } from "lucide-react";

export default function TV() {
  const [data, setData] = useState([]);
  const [time, setTime] = useState(new Date());

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get(`/queue?date=${today}`);
        setData(res.data.queue || res.data || []);
      } catch {}
    }
    load();
    const itv = setInterval(load, 8000);
    return () => clearInterval(itv);
  }, [today]);

  useEffect(() => {
    const itv = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(itv);
  }, []);

  const cur = data.filter(i => i.status === "in_progress");
  const wait = data.filter(i => i.status === "waiting");

  return (
    <div className="min-h-screen bg-white text-black p-8 font-mono">
      <div className="flex justify-between items-end border-b-2 border-black pb-4 mb-8">
        <div>
           <h1 className="text-4xl font-black">CLINIC-Q</h1>
           <p className="text-gray-500">Live Status Display</p>
        </div>
        <div className="text-right">
           <p className="text-3xl font-bold">{time.toLocaleTimeString()}</p>
           <p className="text-sm">{time.toDateString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-6">
           <h2 className="text-2xl font-bold bg-black text-white px-4 py-2 inline-block">NOW SERVING</h2>
           <div className="space-y-4">
              {cur.map((i,idx) => (
                <div key={idx} className="border-4 border-black p-8 flex flex-col items-center justify-center text-center">
                   <p className="text-6xl font-black mb-2">#{i.tokenNumber}</p>
                   <p className="text-2xl font-bold">{i.appointment?.patient?.name || i.patientName}</p>
                   <p className="text-gray-400 mt-2">Counter No: 01</p>
                </div>
              ))}
              {cur.length === 0 && <p className="text-gray-300 text-xl italic p-10 border border-dashed text-center">No active call</p>}
           </div>
        </div>

        <div className="space-y-6">
           <h2 className="text-2xl font-bold border-2 border-black px-4 py-2 inline-block">UPCOMING</h2>
           <div className="grid grid-cols-2 gap-4">
              {wait.map((i,idx) => (
                <div key={idx} className="border p-4 flex justify-between items-center">
                   <span className="text-3xl font-black">#{i.tokenNumber}</span>
                   <span className="text-sm truncate max-w-[100px]">{i.appointment?.patient?.name || i.patientName}</span>
                </div>
              ))}
           </div>
           {wait.length === 0 && <p className="text-gray-300 italic">Queue is clear.</p>}
        </div>
      </div>
    </div>
  );
}
