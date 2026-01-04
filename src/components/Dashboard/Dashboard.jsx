import "./Dashboard.css";

function Dashboard({ setActive }) {
  return (
    <div className="dashboard">

      <div className="dashboard-grid">

        <div className="card blue" onClick={() => setActive("room")}>
          <span>🏠</span>
          <h3>Room</h3>
          <p>Tenants & Rent</p>
        </div>

        <div className="card green" onClick={() => setActive("pg")}>
          <span>🏢</span>
          <h3>PG</h3>
          <p>Members</p>
        </div>

        <div className="card orange" onClick={() => setActive("mess")}>
          <span>🍽️</span>
          <h3>Mess</h3>
          <p>Meals</p>
        </div>

        <div className="card pink" onClick={() => setActive("personal")}>
          <span>💰</span>
          <h3>Personal</h3>
          <p>Expenses</p>
        </div>

      </div>

    </div>
  );
}

export default Dashboard;
