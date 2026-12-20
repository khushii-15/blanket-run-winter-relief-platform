
import React, { useState } from "react";
import {
  Building2, Plus, Search, Pencil, Trash2,
  Download, X, Users, BedDouble, MapPin,
  Phone, CheckCircle2, AlertTriangle
} from "lucide-react";

const emptyForm = {
  name: "",
  address: "",
  contact: "",
  capacity: "",
  occupied: "",
  manager: "",
  facilities: "",
  status: "Open"
};

export default function Shelters() {
  const [shelters, setShelters] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("blanketRunShelters")
      ) || [];
    } catch {
      return [];
    }
  });

  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const saveShelters = (data) => {
    setShelters(data);
    localStorage.setItem(
      "blanketRunShelters",
      JSON.stringify(data)
    );
  };

  const totalCapacity = shelters.reduce(
    (sum, s) => sum + Number(s.capacity), 0
  );

  const totalOccupied = shelters.reduce(
    (sum, s) => sum + Number(s.occupied), 0
  );

  const availableBeds = shelters.reduce(
    (sum, s) =>
      sum + Math.max(0, Number(s.capacity) - Number(s.occupied)),
    0
  );

  const openShelters = shelters.filter(
    s => s.status === "Open"
  ).length;

  const filtered = shelters.filter(s => {
    const matchSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.address.toLowerCase().includes(search.toLowerCase()) ||
      s.manager.toLowerCase().includes(search.toLowerCase());

    const matchStatus =
      filter === "All" || s.status === filter;

    return matchSearch && matchStatus;
  });

  const cardStyle = {
    background: "#fff",
    border: "1px solid #e8edf3",
    borderRadius: "12px",
    padding: "20px"
  };

  const buttonStyle = {
    padding: "10px 15px",
    border: 0,
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: 600,
    display: "inline-flex",
    alignItems: "center",
    gap: "7px"
  };

  const inputStyle = {
    width: "100%",
    padding: "11px",
    border: "1px solid #dce2ea",
    borderRadius: "7px",
    boxSizing: "border-box",
    marginTop: "7px",
    fontSize: "14px"
  };

  const openAddForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const openEditForm = (shelter) => {
    setForm({ ...shelter });
    setEditingId(shelter.id);
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const capacity = Number(form.capacity);
    const occupied = Number(form.occupied);

    if (
      !form.name.trim() ||
      !form.address.trim() ||
      !form.contact.trim() ||
      !form.manager.trim() ||
      !Number.isInteger(capacity) ||
      !Number.isInteger(occupied) ||
      capacity <= 0 ||
      occupied < 0 ||
      occupied > capacity
    ) {
      alert("Please enter valid shelter details. Occupancy cannot exceed capacity.");
      return;
    }

    const updated = editingId
      ? shelters.map(s =>
          s.id === editingId
            ? { ...form, id: editingId }
            : s
        )
      : [
          {
            ...form,
            id: Date.now().toString(),
            createdAt: new Date().toISOString().split("T")[0]
          },
          ...shelters
        ];

    saveShelters(updated);
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const deleteShelter = (id) => {
    if (window.confirm("Are you sure you want to delete this shelter?")) {
      saveShelters(shelters.filter(s => s.id !== id));
    }
  };

  const exportCSV = () => {
    const headers = [
      "Shelter Name", "Address", "Contact",
      "Capacity", "Occupied", "Available Beds",
      "Manager", "Facilities", "Status"
    ];

    const rows = filtered.map(s => [
      s.name,
      s.address,
      s.contact,
      s.capacity,
      s.occupied,
      Number(s.capacity) - Number(s.occupied),
      s.manager,
      s.facilities,
      s.status
    ]);

    const csv = [headers, ...rows]
      .map(row =>
        row.map(v =>
          `"${String(v ?? "").replace(/"/g, '""')}"`
        ).join(",")
      ).join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "blanket-run-shelters.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const getStatus = (s) => {
    if (s.status === "Closed") return "Closed";
    if (Number(s.occupied) >= Number(s.capacity)) return "Full";
    return "Available";
  };

  const statusColor = (status) => {
    if (status === "Available") return "#15945e";
    if (status === "Full") return "#d28a27";
    return "#d45555";
  };

  return (
    <div style={{
      padding: "25px",
      background: "#f7f9fc",
      minHeight: "100vh",
      color: "#263445"
    }}>

      {/* HEADER */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "15px",
        marginBottom: "25px"
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "26px" }}>
            Shelters Management
          </h1>
          <p style={{ color: "#788596", marginTop: "7px" }}>
            Manage shelter locations, capacity and occupancy.
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button onClick={exportCSV} style={{
            ...buttonStyle,
            background: "#fff",
            color: "#334155",
            border: "1px solid #dce2ea"
          }}>
            <Download size={17} /> Export CSV
          </button>

          <button onClick={openAddForm} style={{
            ...buttonStyle,
            background: "#3985e8",
            color: "#fff"
          }}>
            <Plus size={18} /> Add Shelter
          </button>
        </div>
      </div>

      {/* STATISTICS */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
        gap: "16px",
        marginBottom: "25px"
      }}>
        {[
          {
            title: "Total Shelters",
            value: shelters.length,
            icon: Building2,
            color: "#3985e8"
          },
          {
            title: "Open Shelters",
            value: openShelters,
            icon: CheckCircle2,
            color: "#16a36a"
          },
          {
            title: "Total Occupancy",
            value: totalOccupied,
            icon: Users,
            color: "#8b65d9"
          },
          {
            title: "Available Beds",
            value: availableBeds,
            icon: BedDouble,
            color: "#e99b35"
          }
        ].map((stat, index) => {
          const Icon = stat.icon;

          return (
            <div key={index} style={cardStyle}>
              <div style={{
                display: "flex",
                justifyContent: "space-between"
              }}>
                <span style={{ color: "#788596", fontSize: "14px" }}>
                  {stat.title}
                </span>
                <Icon size={22} color={stat.color} />
              </div>
              <h2 style={{
                fontSize: "27px",
                margin: "15px 0 0"
              }}>
                {stat.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* CAPACITY OVERVIEW */}
      <div style={{
        ...cardStyle,
        marginBottom: "20px"
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "12px"
        }}>
          <strong>Overall Shelter Occupancy</strong>
          <span style={{ color: "#788596" }}>
            {totalOccupied} / {totalCapacity} beds
          </span>
        </div>

        <div style={{
          height: "10px",
          background: "#edf0f4",
          borderRadius: "20px",
          overflow: "hidden"
        }}>
          <div style={{
            height: "100%",
            width: `${totalCapacity ? Math.min(100, totalOccupied / totalCapacity * 100) : 0}%`,
            background: "#3985e8",
            borderRadius: "20px",
            transition: "width 0.3s"
          }} />
        </div>

        <p style={{
          fontSize: "13px",
          color: "#788596",
          marginBottom: 0
        }}>
          {totalCapacity
            ? `${Math.round(totalOccupied / totalCapacity * 100)}% capacity occupied`
            : "No shelter capacity added yet."}
        </p>
      </div>

      {/* SEARCH AND FILTER */}
      <div style={{
        ...cardStyle,
        marginBottom: "20px",
        display: "flex",
        gap: "12px",
        flexWrap: "wrap"
      }}>
        <div style={{
          flex: 1,
          minWidth: "200px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
          border: "1px solid #dce2ea",
          padding: "0 12px",
          borderRadius: "7px"
        }}>
          <Search size={18} color="#8793a3" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search shelter, location or manager..."
            style={{
              border: 0,
              outline: 0,
              padding: "12px 0",
              flex: 1,
              minWidth: 0
            }}
          />
        </div>

        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
          style={{ ...inputStyle, width: "180px", marginTop: 0 }}
        >
          <option value="All">All Shelters</option>
          <option value="Open">Open</option>
          <option value="Closed">Closed</option>
        </select>
      </div>

      {/* SHELTER DIRECTORY */}
      <div style={{
        ...cardStyle,
        overflowX: "auto"
      }}>
        <h3 style={{ marginTop: 0 }}>
          Shelter Directory ({filtered.length})
        </h3>

        <table style={{
          width: "100%",
          minWidth: "900px",
          borderCollapse: "collapse",
          textAlign: "left"
        }}>
          <thead>
            <tr style={{
              background: "#f5f7fa",
              color: "#637083"
            }}>
              {[
                "SHELTER",
                "LOCATION",
                "CONTACT",
                "CAPACITY",
                "OCCUPANCY",
                "AVAILABLE",
                "STATUS",
                "ACTIONS"
              ].map(h => (
                <th key={h} style={{
                  padding: "14px 10px",
                  fontSize: "12px"
                }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {filtered.map(s => {
              const available =
                Number(s.capacity) - Number(s.occupied);

              const status = getStatus(s);
              const color = statusColor(status);

              return (
                <tr key={s.id} style={{
                  borderBottom: "1px solid #edf0f4"
                }}>
                  <td style={{ padding: "15px 10px" }}>
                    <strong>{s.name}</strong>
                    <div style={{
                      fontSize: "12px",
                      color: "#8793a3",
                      marginTop: "5px"
                    }}>
                      Manager: {s.manager}
                    </div>
                  </td>

                  <td style={{ padding: "15px 10px" }}>
                    <MapPin size={14} style={{
                      display: "inline",
                      marginRight: "4px"
                    }} />
                    {s.address}
                  </td>

                  <td style={{ padding: "15px 10px" }}>
                    <Phone size={13} style={{
                      display: "inline",
                      marginRight: "4px"
                    }} />
                    {s.contact}
                  </td>

                  <td style={{ padding: "15px 10px" }}>
                    {s.capacity}
                  </td>

                  <td style={{ padding: "15px 10px" }}>
                    {s.occupied}
                  </td>

                  <td style={{
                    padding: "15px 10px",
                    fontWeight: 600
                  }}>
                    {available}
                  </td>

                  <td style={{ padding: "15px 10px" }}>
                    <span style={{
                      color,
                      background: color + "18",
                      padding: "5px 9px",
                      borderRadius: "20px",
                      fontSize: "12px"
                    }}>
                      {status}
                    </span>
                  </td>

                  <td style={{ padding: "15px 10px" }}>
                    <div style={{
                      display: "flex",
                      gap: "7px"
                    }}>
                      <button
                        title="Edit"
                        onClick={() => openEditForm(s)}
                        style={{
                          ...buttonStyle,
                          padding: "8px",
                          background: "#edf4ff",
                          color: "#3985e8"
                        }}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        title="Delete"
                        onClick={() => deleteShelter(s.id)}
                        style={{
                          ...buttonStyle,
                          padding: "8px",
                          background: "#fff0f0",
                          color: "#df5555"
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div style={{
            textAlign: "center",
            padding: "40px",
            color: "#8995a5"
          }}>
            <Building2 size={35} />
            <p>No shelters found.</p>
            Add a shelter or change your search.
          </div>
        )}
      </div>

      {/* ADD / EDIT MODAL */}
      {showForm && (
        <div style={{
          position: "fixed",
          inset: 0,
          zIndex: 1000,
          background: "rgba(15,23,42,0.55)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "15px"
        }}>
          <div style={{
            background: "#fff",
            width: "100%",
            maxWidth: "600px",
            borderRadius: "14px",
            padding: "25px",
            maxHeight: "90vh",
            overflowY: "auto"
          }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px"
            }}>
              <h2 style={{ margin: 0 }}>
                {editingId ? "Edit Shelter" : "Add New Shelter"}
              </h2>

              <button
                onClick={() => setShowForm(false)}
                style={{
                  border: 0,
                  background: "#f1f4f8",
                  padding: "7px",
                  borderRadius: "7px",
                  cursor: "pointer"
                }}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "15px"
              }}>
                <label style={{ fontSize: "13px", fontWeight: 600 }}>
                  Shelter Name *
                  <input
                    required
                    value={form.name}
                    onChange={e => setForm({
                      ...form, name: e.target.value
                    })}
                    placeholder="Enter shelter name"
                    style={inputStyle}
                  />
                </label>

                <label style={{ fontSize: "13px", fontWeight: 600 }}>
                  Manager Name *
                  <input
                    required
                    value={form.manager}
                    onChange={e => setForm({
                      ...form, manager: e.target.value
                    })}
                    placeholder="Manager name"
                    style={inputStyle}
                  />
                </label>

                <label style={{
                  fontSize: "13px",
                  fontWeight: 600,
                  gridColumn: "1 / -1"
                }}>
                  Shelter Address *
                  <input
                    required
                    value={form.address}
                    onChange={e => setForm({
                      ...form, address: e.target.value
                    })}
                    placeholder="Full shelter address"
                    style={inputStyle}
                  />
                </label>

                <label style={{ fontSize: "13px", fontWeight: 600 }}>
                  Contact Number *
                  <input
                    required
                    type="tel"
                    value={form.contact}
                    onChange={e => setForm({
                      ...form, contact: e.target.value
                    })}
                    placeholder="Contact number"
                    style={inputStyle}
                  />
                </label>

                <label style={{ fontSize: "13px", fontWeight: 600 }}>
                  Total Capacity *
                  <input
                    required
                    type="number"
                    min="1"
                    step="1"
                    value={form.capacity}
                    onChange={e => setForm({
                      ...form, capacity: e.target.value
                    })}
                    placeholder="Total beds"
                    style={inputStyle}
                  />
                </label>

                <label style={{ fontSize: "13px", fontWeight: 600 }}>
                  Current Occupancy *
                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    value={form.occupied}
                    onChange={e => setForm({
                      ...form, occupied: e.target.value
                    })}
                    placeholder="Occupied beds"
                    style={inputStyle}
                  />
                </label>

                <label style={{ fontSize: "13px", fontWeight: 600 }}>
                  Facilities
                  <input
                    value={form.facilities}
                    onChange={e => setForm({
                      ...form, facilities: e.target.value
                    })}
                    placeholder="Food, Water, Medical..."
                    style={inputStyle}
                  />
                </label>

                <label style={{
                  fontSize: "13px",
                  fontWeight: 600,
                  gridColumn: "1 / -1"
                }}>
                  Shelter Status
                  <select
                    value={form.status}
                    onChange={e => setForm({
                      ...form, status: e.target.value
                    })}
                    style={inputStyle}
                  >
                    <option value="Open">Open</option>
                    <option value="Closed">Closed</option>
                  </select>
                </label>
              </div>

              <div style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
                marginTop: "25px"
              }}>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  style={{
                    ...buttonStyle,
                    background: "#edf0f4",
                    color: "#475569"
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  style={{
                    ...buttonStyle,
                    background: "#3985e8",
                    color: "#fff"
                  }}
                >
                  {editingId ? "Update Shelter" : "Save Shelter"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
