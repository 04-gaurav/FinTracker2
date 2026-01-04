import React, { useState, useEffect } from "react";
import "./Personal.css";
import {
  PieChart,
  Pie,
  Tooltip,
  Cell,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

function PersonalSection() {
  const [expenses, setExpenses] = useState([]);
  const [amount, setAmount] = useState("");
  const [desc, setDesc] = useState("");
  const [date, setDate] = useState("");
  const [type, setType] = useState("Food");
  const [editIndex, setEditIndex] = useState(null);

  const now = new Date();
  const thisMonth = String(now.getMonth() + 1).padStart(2, "0");
  const thisYear = String(now.getFullYear());

  const [filterMonth, setFilterMonth] = useState(thisMonth);
  const [filterYear, setFilterYear] = useState(thisYear);

  const categories = ["Food", "Travel", "Entertainment", "Study", "Other"];

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("personalExpenses");
    if (saved) {
      try {
        setExpenses(JSON.parse(saved));
      } catch (e) {
        console.error("Error parsing expenses from storage", e);
      }
    }
  }, []);

  // Save to localStorage whenever expenses change
  useEffect(() => {
    localStorage.setItem("personalExpenses", JSON.stringify(expenses));
  }, [expenses]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!amount || !desc || !date) {
      alert("Please fill amount, description and date.");
      return;
    }

    const newExpense = {
      amount: Number(amount),
      desc,
      date, // "YYYY-MM-DD"
      type,
    };

    if (editIndex !== null) {
      const updated = [...expenses];
      updated[editIndex] = newExpense;
      setExpenses(updated);
      setEditIndex(null);
    } else {
      setExpenses([...expenses, newExpense]);
    }

    setAmount("");
    setDesc("");
    setDate("");
    setType("Food");
  };

  const handleDelete = (index) => {
    const filtered = expenses.filter((_, i) => i !== index);
    setExpenses(filtered);
  };

  const handleEdit = (index) => {
    const exp = expenses[index];
    setAmount(exp.amount);
    setDesc(exp.desc);
    setDate(exp.date);
    setType(exp.type);
    setEditIndex(index);
  };

  // Expenses for selected month & year
  const filteredExpenses = expenses.filter((exp) => {
    if (!exp.date) return false;
    const [y, m] = exp.date.split("-");
    return m === filterMonth && y === filterYear;
  });

  // Monthly total for selected month/year
  const monthlyTotal = filteredExpenses.reduce(
    (sum, exp) => sum + (Number(exp.amount) || 0),
    0
  );

  const overBudget = monthlyTotal > 5000;

  // Data for category breakdown (from filtered list)
  const pieAndCategoryBarData = categories.map((cat) => ({
    name: cat,
    value: filteredExpenses
      .filter((exp) => exp.type === cat)
      .reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0),
  }));

  // Data for month comparison (12 months for selected year)
  const monthNamesShort = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                           "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const monthComparisonData = monthNamesShort.map((label, i) => {
    const monthNum = String(i + 1).padStart(2, "0");
    const totalForMonth = expenses
      .filter((exp) => {
        if (!exp.date) return false;
        const [y, m] = exp.date.split("-");
        return y === filterYear && m === monthNum;
      })
      .reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0);
    return {
      month: label,
      total: totalForMonth,
    };
  });

  const colors = ["#ff7675", "#74b9ff", "#55efc4", "#ffeaa7", "#a29bfe"];

  const yearOptions = (() => {
    const yearsSet = new Set(
      expenses
        .filter((e) => e.date)
        .map((e) => e.date.split("-")[0])
    );
    if (!yearsSet.size) yearsSet.add(thisYear);
    return Array.from(yearsSet).sort();
  })();

  return (
    <section className="section glass-card">
      <h2 className="title">Personal Expenses</h2>

      {/* Filters */}
      <div className="filters">
        <div className="filter-group">
          <label>Month</label>
          <select
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
          >
            {monthNamesShort.map((label, i) => {
              const mm = String(i + 1).padStart(2, "0");
              return (
                <option key={mm} value={mm}>
                  {label}
                </option>
              );
            })}
          </select>
        </div>

        <div className="filter-group">
          <label>Year</label>
          <select
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-summary">
          <span>
            Total for {filterMonth}/{filterYear}:{" "}
            <strong>₹{monthlyTotal}</strong>
          </span>
        </div>
      </div>

      {/* Budget warning */}
      {overBudget && (
        <div className="budget-warning">
          ⚠ You have crossed your monthly budget of ₹5000!
        </div>
      )}

      {/* Expense Form */}
      <form className="expense-form" onSubmit={handleSubmit}>
        <input
          type="number"
          placeholder="Amount"
          className="input"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <input
          type="text"
          placeholder="Description"
          className="input"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
        />

        <input
          type="date"
          className="input"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />

        <select
          className="input"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          {categories.map((cat) => (
            <option key={cat}>{cat}</option>
          ))}
        </select>

        <button className="btn-add">
          {editIndex !== null ? "Update Expense" : "Add Expense"}
        </button>
      </form>

      {/* Expense List */}
      <div className="expense-list">
        {filteredExpenses.length === 0 ? (
          <p className="no-expenses">No expenses for this month.</p>
        ) : (
          filteredExpenses.map((exp, index) => (
            <div key={index} className="expense-item">
              <div>
                <div className="expense-main">
                  <span className="amount">₹{exp.amount}</span>
                  <span className="desc">{exp.desc}</span>
                </div>
                <div className="expense-meta">
                  {exp.date} • {exp.type}
                </div>
              </div>

              <div className="actions">
                <button
                  className="btn-edit"
                  onClick={() => handleEdit(
                    expenses.indexOf(exp) // to keep indexes correct from full list
                  )}
                >
                  Edit
                </button>
                <button
                  className="btn-delete"
                  onClick={() => handleDelete(
                    expenses.indexOf(exp)
                  )}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Charts */}
      <div className="charts-grid">
        {/* Category Pie Chart */}
        <div className="chart-card">
          <h3>Category Breakdown (Selected Month)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                dataKey="value"
                data={pieAndCategoryBarData}
                outerRadius={90}
                label
              >
                {pieAndCategoryBarData.map((_, i) => (
                  <Cell key={i} fill={colors[i % colors.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Category Bar Chart */}
        <div className="chart-card">
          <h3>Category Comparison (Selected Month)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={pieAndCategoryBarData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value">
                {pieAndCategoryBarData.map((_, i) => (
                  <Cell key={i} fill={colors[i % colors.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Month Comparison Bar Chart */}
        <div className="chart-card full-width">
          <h3>Month-wise Total ({filterYear})</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthComparisonData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="total">
                {monthComparisonData.map((_, i) => (
                  <Cell key={i} fill={colors[i % colors.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}

export default PersonalSection;
