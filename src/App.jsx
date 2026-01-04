import React, { useState } from "react";

import Dashboard from "./components/Dashboard/Dashboard";
import RoomSection from "./components/Room/RoomSection";
import PGSection from "./components/PG/PGSection";
import MessSection from "./components/Mess/MessSection";
import PersonalSection from "./components/Personal/PersonalSection";

import "./App.css";

function App() {
  const [active, setActive] = useState("dashboard");

  return (
    <div className="app-bg">

      {/* ===== HEADER ===== */}
      <header className="header">
        <div className="container header-inner">

          <div className="logo-container">
            <div className="logo-orbit">
              <span className="logo-icon">₹</span>
            </div>
            <h1 className="app-title">
              Fin<span>Tracker</span>
            </h1>
          </div>

          <button
            className="btn-dashboard"
            onClick={() => setActive("dashboard")}
          >
            Dashboard
          </button>

        </div>
      </header>

      {/* ===== MAIN (FULL SCREEN AREA) ===== */}
      <main className="main">
        {active === "dashboard" && <Dashboard setActive={setActive} />}
        {active === "room" && <RoomSection />}
        {active === "pg" && <PGSection />}
        {active === "mess" && <MessSection />}
        {active === "personal" && <PersonalSection />}
      </main>

    </div>
  );
}

export default App;
