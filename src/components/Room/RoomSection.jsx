import React, { useEffect, useMemo, useState } from "react";
import "./Room.css";

const STORAGE_KEY = "MULTI_HOTEL_MANAGER_V1";

const EMPTY_HOTEL = { name: "", location: "", totalFloors: "" };
const EMPTY_FLOOR = { floorNo: "" };
const EMPTY_ROOM = {
  roomNo: "",
  sharing: "Single",
  rent: "",
  ac: false,
  wifi: false,
  washroom: false,
};

function RoomSection() {
  const [hotels, setHotels] = useState([]);
  const [hotelForm, setHotelForm] = useState(EMPTY_HOTEL);
  const [floorForm, setFloorForm] = useState(EMPTY_FLOOR);
  const [roomForm, setRoomForm] = useState(EMPTY_ROOM);

  const [activeHotelId, setActiveHotelId] = useState(null);
  const [activeFloorNo, setActiveFloorNo] = useState("");

  const [searchText, setSearchText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // load saved data
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setHotels(data.hotels || []);
        setActiveHotelId(data.activeHotelId || null);
      } catch {
        setHotels([]);
      }
    }
  }, []);

  // save to localStorage
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ hotels, activeHotelId })
    );
  }, [hotels, activeHotelId]);

  // stats
  const stats = useMemo(() => {
    let totalHotels = hotels.length;
    let totalRooms = 0;
    let bookedRooms = 0;
    hotels.forEach((h) => {
      h.floors?.forEach((f) => {
        totalRooms += f.rooms.length;
        f.rooms.forEach((r) => {
          if (r.customer) bookedRooms += 1;
        });
      });
    });
    return {
      totalHotels,
      totalRooms,
      bookedRooms,
      freeRooms: totalRooms - bookedRooms,
    };
  }, [hotels]);

  const formatCurrency = (v) =>
    (Number(v) || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
    });

  const activeHotel = hotels.find((h) => h.id === activeHotelId) || null;

  // filtered hotel list for view (search by customer name or room no)
  const filteredHotels = useMemo(() => {
    if (!searchQuery.trim()) return hotels;
    const s = searchQuery.toLowerCase();
    return hotels.map((h) => ({
      ...h,
      floors: h.floors.map((f) => ({
        ...f,
        rooms: f.rooms.filter((r) => {
          const c = r.customer;
          const inRoom = r.roomNo.toLowerCase().includes(s);
          const inName = c?.name?.toLowerCase().includes(s);
          return inRoom || inName;
        }),
      })),
    }));
  }, [hotels, searchQuery]);

  const handleSearch = () => {
    setSearchQuery(searchText.trim());
  };

  const addHotel = () => {
    if (!hotelForm.name.trim()) {
      alert("Enter hotel name.");
      return;
    }
    const id = Date.now().toString();
    const newHotel = {
      id,
      name: hotelForm.name.trim(),
      location: hotelForm.location.trim(),
      totalFloors: Number(hotelForm.totalFloors) || 0,
      floors: [],
    };
    setHotels((prev) => [...prev, newHotel]);
    setHotelForm(EMPTY_HOTEL);
    setActiveHotelId(id);
    setActiveFloorNo("");
  };

  const addFloor = () => {
    if (!activeHotel) {
      alert("Select a hotel first.");
      return;
    }
    if (!floorForm.floorNo.trim()) {
      alert("Enter floor number.");
      return;
    }
    const floorNo = floorForm.floorNo.trim();
    const exists = activeHotel.floors.some((f) => f.floorNo === floorNo);
    if (exists) {
      alert("This floor already exists.");
      return;
    }
    setHotels((prev) =>
      prev.map((h) =>
        h.id === activeHotel.id
          ? {
              ...h,
              floors: [...h.floors, { floorNo, rooms: [] }],
            }
          : h
      )
    );
    setFloorForm(EMPTY_FLOOR);
    setActiveFloorNo(floorNo);
  };

  const addRoom = () => {
    if (!activeHotel || !activeFloorNo) {
      alert("Select hotel and floor first.");
      return;
    }
    if (!roomForm.roomNo.trim() || !roomForm.rent) {
      alert("Enter room no and rent.");
      return;
    }
    setHotels((prev) =>
      prev.map((h) =>
        h.id === activeHotel.id
          ? {
              ...h,
              floors: h.floors.map((f) =>
                f.floorNo === activeFloorNo
                  ? {
                      ...f,
                      rooms: [
                        ...f.rooms,
                        {
                          roomNo: roomForm.roomNo.trim(),
                          sharing: roomForm.sharing,
                          rent: Number(roomForm.rent),
                          ac: roomForm.ac,
                          wifi: roomForm.wifi,
                          washroom: roomForm.washroom,
                          customer: null,
                        },
                      ],
                    }
                  : f
              ),
            }
          : h
      )
    );
    setRoomForm(EMPTY_ROOM);
  };

  const deleteRoom = (floorNo, roomNo) => {
    if (!window.confirm("Delete this room?")) return;
    setHotels((prev) =>
      prev.map((h) =>
        h.id === activeHotelId
          ? {
              ...h,
              floors: h.floors.map((f) =>
                f.floorNo === floorNo
                  ? {
                      ...f,
                      rooms: f.rooms.filter((r) => r.roomNo !== roomNo),
                    }
                  : f
              ),
            }
          : h
      )
    );
  };

  const updateCustomerField = (floorNo, roomNo, field, value) => {
    setHotels((prev) =>
      prev.map((h) =>
        h.id === activeHotelId
          ? {
              ...h,
              floors: h.floors.map((f) =>
                f.floorNo === floorNo
                  ? {
                      ...f,
                      rooms: f.rooms.map((r) => {
                        if (r.roomNo !== roomNo) return r;
                        const prevCust = r.customer || {
                          name: "",
                          mobile: "",
                          aadhaar: "",
                          joinDate: "",
                          paid: "",
                          remaining: r.rent,
                        };
                        const updated = { ...prevCust, [field]: value };
                        const paidNum = Number(updated.paid) || 0;
                        updated.remaining = Math.max(r.rent - paidNum, 0);
                        return { ...r, customer: updated };
                      }),
                    }
                  : f
              ),
            }
          : h
      )
    );
  };

  const saveCustomer = (floorNo, roomNo) => {
    const hotel = hotels.find((h) => h.id === activeHotelId);
    if (!hotel) return;
    const floor = hotel.floors.find((f) => f.floorNo === floorNo);
    if (!floor) return;
    const room = floor.rooms.find((r) => r.roomNo === roomNo);
    if (!room || !room.customer) {
      alert("Fill customer details first.");
      return;
    }
    const c = room.customer;
    if (!c.name || !c.mobile || !c.aadhaar || !c.joinDate) {
      alert("Fill all customer fields.");
      return;
    }
    alert("Customer saved for this room.");
  };

  const clearCustomer = (floorNo, roomNo) => {
    if (!window.confirm("Clear customer for this room?")) return;
    setHotels((prev) =>
      prev.map((h) =>
        h.id === activeHotelId
          ? {
              ...h,
              floors: h.floors.map((f) =>
                f.floorNo === floorNo
                  ? {
                      ...f,
                      rooms: f.rooms.map((r) =>
                        r.roomNo === roomNo ? { ...r, customer: null } : r
                      ),
                    }
                  : f
              ),
            }
          : h
      )
    );
  };

  return (
    <section className="hm-page">
      {/* HEADER */}
      <header className="hm-header">
        <div className="hm-title-block">
          <h2>Multi-Hotel Room Manager</h2>
          <p>Add hotels, floors, rooms and register customers per room.</p>
        </div>

        <div className="hm-header-right">
          <div className="hm-search-wrap">
            <input
              className="hm-search"
              placeholder="Search by customer name or room no..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            <button className="hm-search-btn" onClick={handleSearch}>
              Search
            </button>
          </div>
          <div className="hm-stats">
            <div>
              <span>Hotels</span>
              <strong>{stats.totalHotels}</strong>
            </div>
            <div>
              <span>Rooms</span>
              <strong>{stats.totalRooms}</strong>
            </div>
            <div>
              <span>Booked</span>
              <strong>{stats.bookedRooms}</strong>
            </div>
            <div>
              <span>Free</span>
              <strong>{stats.freeRooms}</strong>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN */}
      <div className="hm-main">
        {/* LEFT: HOTELS */}
        <aside className="hm-hotels">
          <h3>Hotels</h3>
          <div className="hm-hotel-form">
            <input
              placeholder="Hotel name"
              value={hotelForm.name}
              onChange={(e) =>
                setHotelForm({ ...hotelForm, name: e.target.value })
              }
            />
            <input
              placeholder="Location"
              value={hotelForm.location}
              onChange={(e) =>
                setHotelForm({ ...hotelForm, location: e.target.value })
              }
            />
            <input
              type="number"
              placeholder="Total floors"
              value={hotelForm.totalFloors}
              onChange={(e) =>
                setHotelForm({
                  ...hotelForm,
                  totalFloors: e.target.value,
                })
              }
            />
            <button onClick={addHotel}>Add Hotel</button>
          </div>

          <div className="hm-hotel-list">
            {hotels.length === 0 ? (
              <div className="hm-empty">No hotels yet.</div>
            ) : (
              hotels.map((h) => (
                <div
                  key={h.id}
                  className={
                    "hm-hotel-item" +
                    (h.id === activeHotelId ? " active" : "")
                  }
                  onClick={() => {
                    setActiveHotelId(h.id);
                    setActiveFloorNo("");
                  }}
                >
                  <div className="hm-hotel-name">{h.name}</div>
                  <div className="hm-hotel-sub">
                    {h.location || "No location"}
                  </div>
                  <div className="hm-hotel-sub">
                    Floors: {h.floors.length}
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* RIGHT: FLOORS + ROOMS */}
        <main className="hm-content">
          {!activeHotel ? (
            <div className="hm-empty-large">
              Select a hotel from the left or add a new one.
            </div>
          ) : (
            <>
              <div className="hm-hotel-header">
                <div>
                  <h3>{activeHotel.name}</h3>
                  <p>{activeHotel.location}</p>
                </div>
                <div className="hm-floor-form">
                  <input
                    placeholder="Floor no"
                    value={floorForm.floorNo}
                    onChange={(e) =>
                      setFloorForm({
                        ...floorForm,
                        floorNo: e.target.value,
                      })
                    }
                  />
                  <button onClick={addFloor}>Add Floor</button>
                  {activeHotel.floors.length > 0 && (
                    <select
                      value={activeFloorNo}
                      onChange={(e) => setActiveFloorNo(e.target.value)}
                    >
                      <option value="">Select floor</option>
                      {activeHotel.floors.map((f) => (
                        <option key={f.floorNo} value={f.floorNo}>
                          Floor {f.floorNo}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              {activeFloorNo && (
                <div className="hm-room-form">
                  <input
                    placeholder="Room no"
                    value={roomForm.roomNo}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, roomNo: e.target.value })
                    }
                  />
                  <select
                    value={roomForm.sharing}
                    onChange={(e) =>
                      setRoomForm({
                        ...roomForm,
                        sharing: e.target.value,
                      })
                    }
                  >
                    <option>Single</option>
                    <option>Double</option>
                    <option>Triple</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Rent (₹)"
                    value={roomForm.rent}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, rent: e.target.value })
                    }
                  />
                  <label>
                    <input
                      type="checkbox"
                      checked={roomForm.ac}
                      onChange={(e) =>
                        setRoomForm({ ...roomForm, ac: e.target.checked })
                      }
                    />
                    AC
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={roomForm.wifi}
                      onChange={(e) =>
                        setRoomForm({
                          ...roomForm,
                          wifi: e.target.checked,
                        })
                      }
                    />
                    WiFi
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={roomForm.washroom}
                      onChange={(e) =>
                        setRoomForm({
                          ...roomForm,
                          washroom: e.target.checked,
                        })
                      }
                    />
                    Washroom
                  </label>
                  <button onClick={addRoom}>Add Room</button>
                </div>
              )}

              {(() => {
                const hotelForView =
                  filteredHotels.find((h) => h.id === activeHotelId) ||
                  activeHotel;
                if (!hotelForView || hotelForView.floors.length === 0) {
                  return (
                    <div className="hm-empty-large">
                      No floors yet. Add a floor above.
                    </div>
                  );
                }
                return hotelForView.floors.map((floor) => (
                  <div key={floor.floorNo} className="hm-floor-block">
                    <div className="hm-floor-header">
                      <h4>Floor {floor.floorNo}</h4>
                      {searchQuery && (
                        <span className="hm-floor-count">
                          {floor.rooms.length} rooms match search
                        </span>
                      )}
                    </div>
                    {floor.rooms.length === 0 ? (
                      <div className="hm-empty">
                        No rooms match search on this floor.
                      </div>
                    ) : (
                      <div className="hm-room-grid">
                        {floor.rooms.map((r) => {
                          const c = r.customer;
                          return (
                            <div
                              key={r.roomNo}
                              className={
                                "hm-room-card " + (c ? "booked" : "free")
                              }
                            >
                              <div className="hm-room-header">
                                <div>
                                  <div className="hm-room-title">
                                    Room {r.roomNo} • {r.sharing}
                                  </div>
                                  <div className="hm-room-sub">
                                    Rent {formatCurrency(r.rent)}
                                  </div>
                                  <div className="hm-room-sub">
                                    {r.ac && "AC "}
                                    {r.wifi && "WiFi "}
                                    {r.washroom && "Washroom"}
                                    {!r.ac &&
                                      !r.wifi &&
                                      !r.washroom &&
                                      "No facility"}
                                  </div>
                                </div>
                                <button
                                  className="hm-btn small danger"
                                  onClick={() =>
                                    deleteRoom(floor.floorNo, r.roomNo)
                                  }
                                >
                                  Delete
                                </button>
                              </div>

                              <div className="hm-room-form-inner">
                                <input
                                  placeholder="Customer name"
                                  value={c?.name || ""}
                                  onChange={(e) =>
                                    updateCustomerField(
                                      floor.floorNo,
                                      r.roomNo,
                                      "name",
                                      e.target.value
                                    )
                                  }
                                />
                                <input
                                  placeholder="Mobile"
                                  value={c?.mobile || ""}
                                  onChange={(e) =>
                                    updateCustomerField(
                                      floor.floorNo,
                                      r.roomNo,
                                      "mobile",
                                      e.target.value
                                    )
                                  }
                                />
                                <input
                                  placeholder="Aadhaar"
                                  value={c?.aadhaar || ""}
                                  onChange={(e) =>
                                    updateCustomerField(
                                      floor.floorNo,
                                      r.roomNo,
                                      "aadhaar",
                                      e.target.value
                                    )
                                  }
                                />
                                <input
                                  type="date"
                                  value={c?.joinDate || ""}
                                  onChange={(e) =>
                                    updateCustomerField(
                                      floor.floorNo,
                                      r.roomNo,
                                      "joinDate",
                                      e.target.value
                                    )
                                  }
                                />
                                <input
                                  type="number"
                                  placeholder="Paid (₹)"
                                  value={c?.paid || ""}
                                  onChange={(e) =>
                                    updateCustomerField(
                                      floor.floorNo,
                                      r.roomNo,
                                      "paid",
                                      e.target.value
                                    )
                                  }
                                />
                              </div>

                              <div className="hm-room-amounts">
                                <div>
                                  <span>Rent</span>
                                  <strong>
                                    {formatCurrency(r.rent)}
                                  </strong>
                                </div>
                                <div>
                                  <span>Paid</span>
                                  <strong>
                                    {formatCurrency(c?.paid || 0)}
                                  </strong>
                                </div>
                                <div>
                                  <span>Remaining</span>
                                  <strong className="hm-remaining">
                                    {formatCurrency(
                                      c?.remaining ?? r.rent
                                    )}
                                  </strong>
                                </div>
                              </div>

                              <div className="hm-room-actions">
                                <button
                                  className="hm-btn small save"
                                  onClick={() =>
                                    saveCustomer(floor.floorNo, r.roomNo)
                                  }
                                >
                                  Save
                                </button>
                                {c && (
                                  <button
                                    className="hm-btn small"
                                    onClick={() =>
                                      clearCustomer(
                                        floor.floorNo,
                                        r.roomNo
                                      )
                                    }
                                  >
                                    Clear
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ));
              })()}
            </>
          )}
        </main>
      </div>
    </section>
  );
}

export default RoomSection;
