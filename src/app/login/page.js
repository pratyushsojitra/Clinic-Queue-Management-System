"use client";

import { useForm } from "react-hook-form";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
import api from "@/lib/axios";
import { LogIn, Mail, Lock, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await api.post("/auth/login", data);
      const { token, user } = res.data;

      Cookies.set("token", token, { expires: 7, sameSite: "lax" });
      Cookies.set("user", JSON.stringify(user), { expires: 7, sameSite: "lax" });

      toast.success("Login successful!");

      const roleRoutes = { admin: "/admin", doctor: "/doctor", patient: "/patient", receptionist: "/receptionist" };
      router.push(roleRoutes[user.role?.toLowerCase()] || "/login");
    } catch (err) {
      toast.error(err.response?.data?.error || err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fcfcfc]">
      <div className="w-full max-w-md mx-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-[#018786] tracking-tight">ClinicQ</h1>
          <p className="text-gray-500 mt-2 text-sm">Queue Management System</p>
        </div>

        <div className="bg-white border border-[#eee] rounded-2xl p-8 shadow-sm">
          <h2 className="text-xl font-bold text-gray-800 mb-1">Welcome back</h2>
          <p className="text-gray-500 text-sm mb-6">Sign in to your account</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  placeholder="you@clinic.com"
                  className={`w-full pl-11 pr-4 py-3 border rounded-xl text-sm transition-all focus:ring-4 focus:ring-[#018786]/5 ${errors.email ? "border-red-400" : "border-gray-200"} focus:outline-none focus:border-[#018786]`}
                  {...register("email", {
                    required: "Email is required",
                    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Invalid email" }
                  })}
                />
              </div>
              {errors.email && <p className="text-xs text-red-500 mt-1.5">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPass ? "text" : "password"}
                  placeholder="••••••••"
                  className={`w-full pl-11 pr-11 py-3 border rounded-xl text-sm transition-all focus:ring-4 focus:ring-[#018786]/5 ${errors.password ? "border-red-400" : "border-gray-200"} focus:outline-none focus:border-[#018786]`}
                  {...register("password", {
                    required: "Password is required",
                    minLength: { value: 3, message: "Min 3 characters" }
                  })}
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#018786]">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500 mt-1.5">{errors.password.message}</p>}
            </div>

            <button type="submit" disabled={loading} className="w-full py-3.5 bg-[#018786] text-white font-semibold rounded-xl hover:bg-[#007675] shadow-md shadow-[#018786]/20 transition-all flex items-center justify-center gap-2 disabled:opacity-70 active:scale-[0.98]">
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <><LogIn size={18} /> Sign in</>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
