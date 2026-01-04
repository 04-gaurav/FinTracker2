import React, {
  useState,
  useMemo,
  useEffect,
  useCallback,
  useRef,
} from "react";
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
import "./Mess.css";

const MEAL_TYPES = ["Breakfast", "Lunch", "Snacks", "Dinner"];
const COLORS = ["#8b5cf6", "#10b981", "#f59e0b", "#ef4444"];

export default function MessSection() {
  const [customers, setCustomers] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: "",
    joiningDate: "",
    dueDate: "",
    initialAmount: "",
    meals: {
      Breakfast: { days: 0, monthlyCharge: 0 },
      Lunch: { days: 0, monthlyCharge: 0 },
      Snacks: { days: 0, monthlyCharge: 0 },
      Dinner: { days: 0, monthlyCharge: 0 },
    },
  });

  // delete + bill modals
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState(null);

  const [showBillModal, setShowBillModal] = useState(false);
  const [billCustomer, setBillCustomer] = useState(null);
  const billRef = useRef(null);

  // load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("messCustomersMonthly");
    if (saved) {
      try {
        setCustomers(JSON.parse(saved));
      } catch {
        setCustomers([]);
      }
    }
  }, []);

  // save to localStorage
  useEffect(() => {
    localStorage.setItem(
      "messCustomersMonthly",
      JSON.stringify(customers)
    );
  }, [customers]);

  const updateForm = useCallback((path, value) => {
    setForm((prev) => {
      if (path.startsWith("meals.")) {
        const [, meal, key] = path.split(".");
        return {
          ...prev,
          meals: {
            ...prev.meals,
            [meal]: {
              ...prev.meals[meal],
              [key]: value,
            },
          },
        };
      }
      return { ...prev, [path]: value };
    });
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      name: "",
      joiningDate: "",
      dueDate: "",
      initialAmount: "",
      meals: {
        Breakfast: { days: 0, monthlyCharge: 0 },
        Lunch: { days: 0, monthlyCharge: 0 },
        Snacks: { days: 0, monthlyCharge: 0 },
        Dinner: { days: 0, monthlyCharge: 0 },
      },
    });
  };

  const preview = useMemo(() => {
    let totalAmount = 0;
    MEAL_TYPES.forEach((m) => {
      const mc = Number(form.meals[m].monthlyCharge) || 0;
      totalAmount += mc;
    });
    const initial = Number(form.initialAmount) || 0;
    const remaining = Math.max(0, totalAmount - initial);
    return { totalAmount, remaining };
  }, [form]);

  const formatCurrency = (v) =>
    (Number(v) || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
    });

  const addOrUpdateCustomer = () => {
    if (!form.name || !form.joiningDate) {
      alert("Please fill Name and Joining Date.");
      return;
    }

    const baseEntry = {
      name: form.name,
      joiningDate: form.joiningDate,
      dueDate: form.dueDate,
      initialAmount: Number(form.initialAmount) || 0,
      meals: JSON.parse(JSON.stringify(form.meals)),
      totalAmount: preview.totalAmount,
      remaining: preview.remaining,
    };

    if (editingId) {
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === editingId ? { ...c, ...baseEntry } : c
        )
      );
    } else {
      const id = Date.now().toString();
      setCustomers((prev) => [{ id, ...baseEntry }, ...prev]);
    }
    resetForm();
  };

  const startEdit = (c) => {
    setEditingId(c.id);
    setForm({
      name: c.name,
      joiningDate: c.joiningDate,
      dueDate: c.dueDate,
      initialAmount: c.initialAmount,
      meals: JSON.parse(JSON.stringify(c.meals)),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startDelete = (c) => {
    setCustomerToDelete(c);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (customerToDelete) {
      setCustomers((prev) =>
        prev.filter((x) => x.id !== customerToDelete.id)
      );
    }
    setShowDeleteModal(false);
    setCustomerToDelete(null);
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setCustomerToDelete(null);
  };

  const openBill = (c) => {
    setBillCustomer(c);
    setShowBillModal(true);
  };

  const closeBill = () => {
    setShowBillModal(false);
    setBillCustomer(null);
  };

  const handlePrintBill = () => {
    // simple print: hide everything with CSS except bill modal [web:50][web:52][web:55]
    window.print();
  };

  const totalRemaining = customers.reduce(
    (acc, c) => acc + (Number(c.remaining) || 0),
    0
  );

  const barData = customers.map((c) => ({
    name: c.name.length > 10 ? c.name.slice(0, 10) + "…" : c.name,
    remaining: Math.round(c.remaining),
  }));

  const pieData = MEAL_TYPES.map((m) => {
    const sum = customers.reduce((acc, c) => {
      const mc = Number(c.meals[m]?.monthlyCharge) || 0;
      return acc + mc;
    }, 0);
    return { name: m, value: Math.round(sum) };
  }).filter((d) => d.value > 0);

  return (
    <section className="mess-section">
      <div className="header-gradient advanced">
        <div className="header-left">
          <h2>🍽️ Mess Owner Panel</h2>
          <p>Manage monthly meals, accounts & printable bills</p>
        </div>
        <div className="header-right">
          <div className="stat-card">
            <span className="stat-label">Customers</span>
            <span className="stat-value">{customers.length}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Total Remaining</span>
            <span className="stat-value">
              {formatCurrency(totalRemaining)}
            </span>
          </div>
        </div>
      </div>

      <div className="container">
        {/* Form */}
        <div className="glass-card form-card">
          <h3>{editingId ? "Edit Customer" : "Add Customer"}</h3>

          <div className="form-grid">
            <div className="form-group">
              <label>Customer Name</label>
              <input
                value={form.name}
                onChange={(e) => updateForm("name", e.target.value)}
                placeholder="Enter customer name"
              />
            </div>

            <div className="form-group">
              <label>Month Start / Joining Date</label>
              <input
                type="date"
                value={form.joiningDate}
                onChange={(e) =>
                  updateForm("joiningDate", e.target.value)
                }
              />
            </div>

            <div className="form-group">
              <label>Due Date</label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => updateForm("dueDate", e.target.value)}
              />
            </div>
          </div>

          <fieldset className="meals-fieldset">
            <legend>Monthly Meal Details</legend>
            <div className="meal-header-row">
              <span>Meal Type</span>
              <span>Total Days in Month</span>
              <span>Rupees for Month (₹)</span>
            </div>

            <div className="meals-simple-grid">
              {MEAL_TYPES.map((m) => (
                <div className="meal-simple-row" key={m}>
                  <span className="meal-simple-label">{m}</span>
                  <input
                    type="number"
                    min="0"
                    value={form.meals[m].days}
                    onChange={(e) =>
                      updateForm(
                        `meals.${m}.days`,
                        Number(e.target.value)
                      )
                    }
                    placeholder="Days"
                  />
                  <input
                    type="number"
                    min="0"
                    value={form.meals[m].monthlyCharge}
                    onChange={(e) =>
                      updateForm(
                        `meals.${m}.monthlyCharge`,
                        Number(e.target.value)
                      )
                    }
                    placeholder="Monthly ₹"
                  />
                </div>
              ))}
            </div>
          </fieldset>

          <div className="form-group">
            <label>Initial Payment (₹)</label>
            <input
              type="number"
              min="0"
              value={form.initialAmount}
              onChange={(e) =>
                updateForm("initialAmount", e.target.value)
              }
            />
          </div>

          <div className="preview-grid">
            <div>
              💰 Total Monthly Charge:{" "}
              <strong>{formatCurrency(preview.totalAmount)}</strong>
            </div>
            <div>
              ⏳ Remaining:{" "}
              <strong>{formatCurrency(preview.remaining)}</strong>
            </div>
          </div>

          <div className="form-actions">
            <button className="btn-primary" onClick={addOrUpdateCustomer}>
              {editingId ? "💾 Update Customer" : "➕ Add Customer"}
            </button>
            <button className="btn-secondary" onClick={resetForm}>
              🔄 Clear Form
            </button>
          </div>
        </div>

        {/* Customers table */}
        <div className="glass-card table-card">
          <div className="table-header">
            <h3>Customers ({customers.length})</h3>
          </div>

          <div className="table-wrapper">
            <table className="customers-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Join</th>
                  <th>Due</th>
                  <th>Monthly Charge ₹</th>
                  <th>Initial Paid ₹</th>
                  <th>Remaining ₹</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty">
                      No customers yet. Add from the form.
                    </td>
                  </tr>
                ) : (
                  customers.map((c) => (
                    <tr key={c.id}>
                      <td>{c.name}</td>
                      <td>{c.joiningDate}</td>
                      <td>{c.dueDate}</td>
                      <td>{formatCurrency(c.totalAmount)}</td>
                      <td>{formatCurrency(c.initialAmount)}</td>
                      <td
                        className={
                          c.remaining > 0 ? "overdue" : undefined
                        }
                      >
                        {formatCurrency(c.remaining)}
                      </td>
                      <td>
                        <button
                          className="btn-mini neutral"
                          onClick={() => openBill(c)}
                        >
                          🧾 Bill
                        </button>
                        <button
                          className="btn-mini edit"
                          onClick={() => startEdit(c)}
                        >
                          ✏️
                        </button>
                        <button
                          className="btn-mini delete"
                          onClick={() => startDelete(c)}
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan="5" style={{ textAlign: "right" }}>
                    Total Remaining:
                  </td>
                  <td>{formatCurrency(totalRemaining)}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="glass-card">
          <h4>Remaining Amount per Customer</h4>
          {barData.length === 0 ? (
            <div className="placeholder">No data to show</div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={barData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                />
                <Bar dataKey="remaining" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="glass-card">
          <h4>Monthly Revenue by Meal Type</h4>
          {pieData.length === 0 ? (
            <div className="placeholder">No data to show</div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={90}
                  label={(entry) =>
                    `${entry.name} (${entry.value.toLocaleString()})`
                  }
                >
                  {pieData.map((_, idx) => (
                    <Cell
                      key={idx}
                      fill={COLORS[idx % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* DELETE MODAL */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={cancelDelete}>
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <h4>Delete Customer?</h4>
            <p>
              Remove <strong>{customerToDelete?.name}</strong> from
              records?
            </p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={cancelDelete}>
                Cancel
              </button>
              <button className="btn-danger" onClick={confirmDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BILL MODAL (PRINTABLE) */}
      {showBillModal && billCustomer && (
        <div className="modal-overlay" onClick={closeBill}>
          <div
            className="modal-card bill-card"
            onClick={(e) => e.stopPropagation()}
            ref={billRef}
          >
            <div className="bill-header">
              <div>
                <h3>Mess Monthly Bill</h3>
                <p>Customer: {billCustomer.name}</p>
              </div>
              <div className="bill-meta">
                <span>Join: {billCustomer.joiningDate}</span>
                <span>Due: {billCustomer.dueDate}</span>
              </div>
            </div>

            <table className="bill-table">
              <thead>
                <tr>
                  <th>Meal Type</th>
                  <th>Total Days</th>
                  <th>Monthly Charge (₹)</th>
                </tr>
              </thead>
              <tbody>
                {MEAL_TYPES.map((m) => (
                  <tr key={m}>
                    <td>{m}</td>
                    <td>{billCustomer.meals[m].days}</td>
                    <td>
                      {formatCurrency(
                        billCustomer.meals[m].monthlyCharge || 0
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="bill-summary">
              <div>
                <span>Total Monthly:</span>
                <strong>{formatCurrency(billCustomer.totalAmount)}</strong>
              </div>
              <div>
                <span>Initial Paid:</span>
                <strong>
                  {formatCurrency(billCustomer.initialAmount)}
                </strong>
              </div>
              <div>
                <span>Remaining:</span>
                <strong>{formatCurrency(billCustomer.remaining)}</strong>
              </div>
            </div>

            <div className="modal-actions no-print">
              <button className="btn-secondary" onClick={closeBill}>
                Close
              </button>
              <button className="btn-primary" onClick={handlePrintBill}>
                Print Bill
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
