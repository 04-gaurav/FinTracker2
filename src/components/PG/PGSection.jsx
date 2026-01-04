import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import "./PG.css";

const ROOM_TYPES = ["Single", "Double", "Triple"];
const COLORS = ["#3b82f6", "#22c55e", "#f97316"];

export default function PGSection() {
  const [tenants, setTenants] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    roomType: "Single",
    roomNumber: "",
    bedNumber: "",
    monthlyRent: "",
    advancePaid: "",
    joinDate: "",
    expectedLeaveDate: "",
    status: "Active", // Active / Notice / Left
  });

  // load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("pgTenants");
    if (saved) {
      try {
        setTenants(JSON.parse(saved));
      } catch {
        setTenants([]);
      }
    }
  }, []);

  // save to localStorage
  useEffect(() => {
    localStorage.setItem("pgTenants", JSON.stringify(tenants));
  }, [tenants]);

  const updateForm = useCallback((field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      name: "",
      phone: "",
      roomType: "Single",
      roomNumber: "",
      bedNumber: "",
      monthlyRent: "",
      advancePaid: "",
      joinDate: "",
      expectedLeaveDate: "",
      status: "Active",
    });
  };

  const preview = useMemo(() => {
    const rent = Number(form.monthlyRent) || 0;
    const advance = Number(form.advancePaid) || 0;
    const remaining = rent - advance;
    return { rent, advance, remaining: Math.max(0, remaining) };
  }, [form]);

  const formatCurrency = (v) =>
    (Number(v) || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
    });

  const addOrUpdateTenant = () => {
    if (!form.name || !form.roomNumber || !form.joinDate) {
      alert("Please fill Name, Room Number and Join Date.");
      return;
    }

    const base = {
      name: form.name,
      phone: form.phone,
      roomType: form.roomType,
      roomNumber: form.roomNumber,
      bedNumber: form.roomType === "Single" ? "" : form.bedNumber,
      monthlyRent: Number(form.monthlyRent) || 0,
      advancePaid: Number(form.advancePaid) || 0,
      remaining: preview.remaining,
      joinDate: form.joinDate,
      expectedLeaveDate: form.expectedLeaveDate,
      status: form.status,
    };

    if (editingId) {
      setTenants((prev) =>
        prev.map((t) => (t.id === editingId ? { ...t, ...base } : t))
      );
    } else {
      const id = Date.now().toString();
      setTenants((prev) => [{ id, ...base }, ...prev]);
    }
    resetForm();
  };

  const startEdit = (t) => {
    setEditingId(t.id);
    setForm({
      name: t.name,
      phone: t.phone,
      roomType: t.roomType,
      roomNumber: t.roomNumber,
      bedNumber: t.bedNumber || "",
      monthlyRent: t.monthlyRent,
      advancePaid: t.advancePaid,
      joinDate: t.joinDate,
      expectedLeaveDate: t.expectedLeaveDate || "",
      status: t.status,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteTenant = (id) => {
    if (window.confirm("Delete this customer?")) {
      setTenants((prev) => prev.filter((t) => t.id !== id));
    }
  };

  // summary stats
  const totalTenants = tenants.length;
  const totalActive = tenants.filter((t) => t.status === "Active").length;
  const totalRent = tenants.reduce(
    (acc, t) => acc + (Number(t.monthlyRent) || 0),
    0
  );
  const totalRemaining = tenants.reduce(
    (acc, t) => acc + (Number(t.remaining) || 0),
    0
  );

  // charts
  const barData = tenants.map((t) => ({
    name: t.name.length > 10 ? t.name.slice(0, 10) + "…" : t.name,
    rent: t.monthlyRent,
  }));

  const roomTypeData = ROOM_TYPES.map((rt) => ({
    name: rt,
    value: tenants.filter((t) => t.roomType === rt).length,
  })).filter((d) => d.value > 0);

  return (
    <section className="pg-section">
      {/* HEADER */}
      <div className="pg-header">
        <div className="pg-header-left">
          <h2>🏠 PG Management</h2>
          <p>Track rooms, tenants, and payments (Single / Double / Triple sharing)</p>
        </div>
        <div className="pg-header-right">
          <div className="pg-stat-card">
            <span className="pg-stat-label">Total Tenants</span>
            <span className="pg-stat-value">{totalTenants}</span>
          </div>
          <div className="pg-stat-card">
            <span className="pg-stat-label">Active</span>
            <span className="pg-stat-value">{totalActive}</span>
          </div>
          <div className="pg-stat-card">
            <span className="pg-stat-label">Total Rent / Month</span>
            <span className="pg-stat-value">{formatCurrency(totalRent)}</span>
          </div>
          <div className="pg-stat-card">
            <span className="pg-stat-label">Total Remaining</span>
            <span className="pg-stat-value">{formatCurrency(totalRemaining)}</span>
          </div>
        </div>
      </div>

      {/* MAIN GRID */}
      <div className="pg-container">
        {/* FORM CARD */}
        <div className="pg-card">
          <h3>{editingId ? "Edit Customer" : "Add Customer"}</h3>

          <div className="pg-form-grid">
            <div className="pg-form-group">
              <label>Name</label>
              <input
                value={form.name}
                onChange={(e) => updateForm("name", e.target.value)}
                placeholder="Customer name"
              />
            </div>
            <div className="pg-form-group">
              <label>Phone</label>
              <input
                value={form.phone}
                onChange={(e) => updateForm("phone", e.target.value)}
                placeholder="Phone number"
              />
            </div>
            <div className="pg-form-group">
              <label>Room Type</label>
              <select
                value={form.roomType}
                onChange={(e) => updateForm("roomType", e.target.value)}
              >
                {ROOM_TYPES.map((rt) => (
                  <option key={rt} value={rt}>
                    {rt}
                  </option>
                ))}
              </select>
            </div>
            <div className="pg-form-group">
              <label>Room No.</label>
              <input
                value={form.roomNumber}
                onChange={(e) => updateForm("roomNumber", e.target.value)}
                placeholder="101, 102..."
              />
            </div>
            {form.roomType !== "Single" && (
              <div className="pg-form-group">
                <label>Bed No.</label>
                <input
                  value={form.bedNumber}
                  onChange={(e) => updateForm("bedNumber", e.target.value)}
                  placeholder="1, 2, 3..."
                />
              </div>
            )}
            <div className="pg-form-group">
              <label>Monthly Rent (₹)</label>
              <input
                type="number"
                min="0"
                value={form.monthlyRent}
                onChange={(e) => updateForm("monthlyRent", e.target.value)}
              />
            </div>
            <div className="pg-form-group">
              <label>Advance Paid (₹)</label>
              <input
                type="number"
                min="0"
                value={form.advancePaid}
                onChange={(e) => updateForm("advancePaid", e.target.value)}
              />
            </div>
            <div className="pg-form-group">
              <label>Join Date</label>
              <input
                type="date"
                value={form.joinDate}
                onChange={(e) => updateForm("joinDate", e.target.value)}
              />
            </div>
            <div className="pg-form-group">
              <label>Expected Leave Date</label>
              <input
                type="date"
                value={form.expectedLeaveDate}
                onChange={(e) =>
                  updateForm("expectedLeaveDate", e.target.value)
                }
              />
            </div>
            <div className="pg-form-group">
              <label>Status</label>
              <select
                value={form.status}
                onChange={(e) => updateForm("status", e.target.value)}
              >
                <option value="Active">Active</option>
                <option value="Notice">Notice</option>
                <option value="Left">Left</option>
              </select>
            </div>
          </div>

          {/* Preview mini-summary */}
          <div className="pg-preview-row">
            <div>
              Rent: <strong>{formatCurrency(preview.rent)}</strong>
            </div>
            <div>
              Advance: <strong>{formatCurrency(preview.advance)}</strong>
            </div>
            <div>
              Remaining: <strong>{formatCurrency(preview.remaining)}</strong>
            </div>
          </div>

          <div className="pg-form-actions">
            <button className="pg-btn-primary" onClick={addOrUpdateTenant}>
              {editingId ? "💾 Update" : "➕ Add Customer"}
            </button>
            <button className="pg-btn-secondary" onClick={resetForm}>
              🔄 Clear
            </button>
          </div>
        </div>

        {/* TABLE CARD */}
        <div className="pg-card">
          <div className="pg-table-header">
            <h3>All Customers</h3>
          </div>
          <div className="pg-table-wrapper">
            <table className="pg-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Room</th>
                  <th>Type</th>
                  <th>Rent</th>
                  <th>Advance</th>
                  <th>Remaining</th>
                  <th>Status</th>
                  <th>Join</th>
                  <th>Leave</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tenants.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="pg-empty">
                      No customers yet. Add from the form.
                    </td>
                  </tr>
                ) : (
                  tenants.map((t) => (
                    <tr key={t.id}>
                      <td>{t.name}</td>
                      <td>
                        {t.roomNumber}
                        {t.bedNumber ? ` / Bed ${t.bedNumber}` : ""}
                      </td>
                      <td>{t.roomType}</td>
                      <td>{formatCurrency(t.monthlyRent)}</td>
                      <td>{formatCurrency(t.advancePaid)}</td>
                      <td
                        className={
                          t.remaining > 0 && t.status === "Active"
                            ? "pg-overdue"
                            : ""
                        }
                      >
                        {formatCurrency(t.remaining)}
                      </td>
                      <td>
                        <span className={`pg-status pg-status-${t.status}`}>
                          {t.status}
                        </span>
                      </td>
                      <td>{t.joinDate}</td>
                      <td>{t.expectedLeaveDate || "-"}</td>
                      <td>
                        <button
                          className="pg-btn-mini pg-btn-edit"
                          onClick={() => startEdit(t)}
                        >
                          ✏️
                        </button>
                        <button
                          className="pg-btn-mini pg-btn-delete"
                          onClick={() => deleteTenant(t.id)}
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* CHARTS */}
      <div className="pg-charts-grid">
        <div className="pg-card">
          <h4>Monthly Rent by Customer</h4>
          {barData.length === 0 ? (
            <div className="pg-placeholder">No data to show</div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={barData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Bar dataKey="rent" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="pg-card">
          <h4>Occupancy by Room Type</h4>
          {roomTypeData.length === 0 ? (
            <div className="pg-placeholder">No data to show</div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={roomTypeData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={80}
                  label={(d) => `${d.name} (${d.value})`}
                >
                  {roomTypeData.map((_, idx) => (
                    <Cell
                      key={idx}
                      fill={COLORS[idx % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </section>
  );
}
