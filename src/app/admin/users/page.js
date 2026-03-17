"use client";

import DashboardLayout from "@/components/DashboardLayout";
import { useState, useEffect, useCallback } from "react";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import { useForm } from "react-hook-form";
import { Users, UserPlus, Search, X, Loader2, RefreshCw } from "lucide-react";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/users");
      setUsers(res.data.users || res.data || []);
    } catch {
      toast.error("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await api.post("/admin/users", data);
      toast.success("User created!");
      setShowModal(false);
      reset();
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to create user");
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.role?.toLowerCase().includes(search.toLowerCase())
  );

  const roleBadge = (role) => {
    const map = { admin: "badge-admin", doctor: "badge-doctor", receptionist: "badge-receptionist", patient: "badge-patient" };
    return `badge ${map[role?.toLowerCase()] || ""}`;
  };

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Users size={22} /> User Management
            </h1>
            <p className="text-gray-500 text-sm">Manage clinic users</p>
          </div>
          <button onClick={() => setShowModal(true)} className="btn btn-primary">
            <UserPlus size={16} /> Add User
          </button>
        </div>

        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="input-field pl-10" placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button onClick={fetchUsers} className="btn btn-secondary"><RefreshCw size={15} /></button>
        </div>

        {loading ? (
          <div className="flex justify-center py-10"><Loader2 className="animate-spin" size={24} /></div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-gray-400">No users found</td>
                  </tr>
                ) : filtered.map((u, i) => (
                  <tr key={u._id || i}>
                    <td className="text-gray-400">{i + 1}</td>
                    <td className="font-medium">{u.name}</td>
                    <td className="text-gray-600">{u.email}</td>
                    <td className="text-gray-600">{u.phone || "-"}</td>
                    <td><span className={roleBadge(u.role)}>{u.role}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold">Add New User</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-black"><X size={18} /></button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="input-label">Name</label>
                <input className={`input-field ${errors.name ? "input-error" : ""}`} placeholder="Full name"
                  {...register("name", { required: "Required", minLength: { value: 3, message: "Min 3 chars" } })} />
                {errors.name && <p className="error-text">{errors.name.message}</p>}
              </div>

              <div>
                <label className="input-label">Email</label>
                <input type="email" className={`input-field ${errors.email ? "input-error" : ""}`} placeholder="user@clinic.com"
                  {...register("email", { required: "Required", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Invalid email" } })} />
                {errors.email && <p className="error-text">{errors.email.message}</p>}
              </div>

              <div>
                <label className="input-label">Password</label>
                <input type="password" className={`input-field ${errors.password ? "input-error" : ""}`} placeholder="Min 6 characters"
                  {...register("password", { required: "Required", minLength: { value: 6, message: "Min 6 chars" } })} />
                {errors.password && <p className="error-text">{errors.password.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="input-label">Role</label>
                  <select className={`input-field ${errors.role ? "input-error" : ""}`}
                    {...register("role", { required: "Required" })}>
                    <option value="">Select</option>
                    <option value="doctor">Doctor</option>
                    <option value="receptionist">Receptionist</option>
                    <option value="patient">Patient</option>
                  </select>
                  {errors.role && <p className="error-text">{errors.role.message}</p>}
                </div>
                <div>
                  <label className="input-label">Phone</label>
                  <input className="input-field" placeholder="Optional" {...register("phone")} />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={submitting} className="btn btn-primary flex-1">
                  {submitting ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />}
                  {submitting ? "Creating..." : "Create"}
                </button>
                <button type="button" onClick={() => { setShowModal(false); reset(); }} className="btn btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
