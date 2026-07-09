import { useState, useEffect, useCallback } from "react";
import api from "./lib/api";
import Modal from "./components/Modal";
import Field from "./components/Field";
import StatCard from "./components/StatCard";

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  department: "",
  role: "",
  salary: "",
  status: "ACTIVE",
};

export default function App() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setPageError("");
    try {
      const { data } = await api.get("/employees", {
        params: { search, page, limit: 8 },
      });
      setEmployees(data.data);
      setTotalPages(data.pagination.totalPages);
      setTotal(data.pagination.total);
    } catch (err) {
      setPageError("Could not load employees. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const activeCount = employees.filter((e) => e.status === "ACTIVE").length;
  const departmentCount = new Set(employees.map((e) => e.department)).size;

  function openAddModal() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setFormError("");
    setModalOpen(true);
  }

  function openEditModal(employee) {
    setEditingId(employee._id);
    setForm({
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      department: employee.department,
      role: employee.role,
      salary: String(employee.salary),
      status: employee.status,
    });
    setFormErrors({});
    setFormError("");
    setModalOpen(true);
  }

  function validateForm() {
    const errors = {};
    if (!form.name.trim()) errors.name = "Name is required.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = "Enter a valid email.";
    if (!/^[0-9+\-\s()]{7,20}$/.test(form.phone)) errors.phone = "Enter a valid phone number.";
    if (!form.department.trim()) errors.department = "Department is required.";
    if (!form.role.trim()) errors.role = "Role is required.";
    if (form.salary === "" || isNaN(form.salary) || Number(form.salary) < 0) {
      errors.salary = "Enter a valid, positive salary.";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSave(e) {
    e.preventDefault();
    setFormError("");
    if (!validateForm()) return;

    setSaving(true);
    try {
      const payload = { ...form, salary: Number(form.salary) };
      if (editingId) {
        await api.put(`/employees/${editingId}`, payload);
      } else {
        await api.post("/employees", payload);
      }
      setModalOpen(false);
      fetchEmployees();
    } catch (err) {
      setFormError(err.response?.data?.error || "Could not save employee.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await api.delete(`/employees/${deleteTarget._id}`);
      setDeleteTarget(null);
      fetchEmployees();
    } catch (err) {
      setPageError("Could not delete employee.");
      setDeleteTarget(null);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6">
          <div className="flex items-center gap-2 text-teal-400 font-mono text-xs tracking-widest uppercase mb-1">
            <span className="w-2 h-2 rounded-full bg-teal-400" />
            HR Console
          </div>
          <h1 className="text-2xl font-extrabold">Employee Management System</h1>
          <p className="mt-1 text-sm text-slate-400">
            Add, update, and track your team in one place.
          </p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <StatCard label="Total Employees" value={total} accent="navy" />
          <StatCard label="Active (this page)" value={activeCount} accent="teal" />
          <StatCard label="Departments (this page)" value={departmentCount} accent="amber" />
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <input
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search by name, department, or role…"
            className="w-full sm:w-80 rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none"
          />
          <button
            onClick={openAddModal}
            className="rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-semibold px-4 py-2.5 text-sm whitespace-nowrap"
          >
            + Add Employee
          </button>
        </div>

        {pageError && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {pageError}
          </div>
        )}

        {/* Table */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wide">
                <tr>
                  <th className="text-left px-4 py-3">Name</th>
                  <th className="text-left px-4 py-3">Department</th>
                  <th className="text-left px-4 py-3">Role</th>
                  <th className="text-left px-4 py-3">Salary</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-right px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                      Loading…
                    </td>
                  </tr>
                )}
                {!loading && employees.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                      No employees found. Add your first employee to get started.
                    </td>
                  </tr>
                )}
                {!loading &&
                  employees.map((emp) => (
                    <tr key={emp._id} className="text-slate-800">
                      <td className="px-4 py-3">
                        <div className="font-medium">{emp.name}</div>
                        <div className="text-xs text-slate-500">{emp.email}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-500">{emp.department}</td>
                      <td className="px-4 py-3 text-slate-500">{emp.role}</td>
                      <td className="px-4 py-3 text-slate-500">
                        {Number(emp.salary).toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                            emp.status === "ACTIVE"
                              ? "bg-teal-50 text-teal-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {emp.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-3">
                        <button
                          onClick={() => openEditModal(emp)}
                          className="text-teal-600 hover:text-teal-700 font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setDeleteTarget(emp)}
                          className="text-red-500 hover:text-red-600 font-medium"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 text-sm text-slate-500">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Add / Edit modal */}
      <Modal
        open={modalOpen}
        title={editingId ? "Edit Employee" : "Add Employee"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4" noValidate>
          <Field label="Name" error={formErrors.name}>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none"
            />
          </Field>
          <Field label="Email" error={formErrors.email}>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none"
            />
          </Field>
          <Field label="Phone" error={formErrors.phone}>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none"
              placeholder="0300-1234567"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Department" error={formErrors.department}>
              <input
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none"
              />
            </Field>
            <Field label="Role" error={formErrors.role}>
              <input
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none"
              />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Salary" error={formErrors.salary}>
              <input
                type="number"
                min="0"
                value={form.salary}
                onChange={(e) => setForm({ ...form, salary: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none"
              />
            </Field>
            <Field label="Status">
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none"
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </Field>
          </div>

          {formError && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
              {formError}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2.5 text-sm font-medium text-slate-500 hover:text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-teal-600 hover:bg-teal-500 disabled:opacity-60 text-white font-semibold px-4 py-2.5 text-sm"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <Modal
        open={Boolean(deleteTarget)}
        title="Delete employee"
        onClose={() => setDeleteTarget(null)}
      >
        <p className="text-sm text-slate-500">
          Are you sure you want to delete <strong>{deleteTarget?.name}</strong>?
          This cannot be undone.
        </p>
        <div className="flex justify-end gap-3 pt-5">
          <button
            onClick={() => setDeleteTarget(null)}
            className="px-4 py-2.5 text-sm font-medium text-slate-500 hover:text-slate-700"
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            className="rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold px-4 py-2.5 text-sm"
          >
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}
