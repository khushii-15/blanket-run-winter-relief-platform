
import React, { useState } from "react";
import {
  Users, Plus, Search, Pencil, Trash2,
  X, Download, Phone, Mail, MapPin,
  UserCheck, Clock, ClipboardList
} from "lucide-react";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  location: "",
  skills: "",
  availability: "Available",
  task: "",
  status: "Active"
};

export default function Volunteers() {
  const [volunteers, setVolunteers] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("blanketRunVolunteers")
      ) || [];
    } catch {
      return [];
    }
  });

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const saveData = (data) => {
    setVolunteers(data);
    localStorage.setItem(
      "blanketRunVolunteers",
      JSON.stringify(data)
    );
  };

  const filtered = volunteers.filter((v) => {
    const matchSearch =
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.email.toLowerCase().includes(search.toLowerCase()) ||
      v.phone.includes(search) ||
      v.location.toLowerCase().includes(search.toLowerCase());

    const matchFilter =
      filter === "All" ||
      v.status === filter ||
      v.availability === filter;

    return matchSearch && matchFilter;
  });

  const activeCount = volunteers.filter(
    v => v.status === "Active"
  ).length;

  const availableCount = volunteers.filter(
    v => v.availability === "Available" &&
         v.status === "Active"
  ).length;

  const assignedCount = volunteers.filter(
    v => v.task.trim() !== ""
  ).length;

  const openAddForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const openEditForm = (volunteer) => {
    setForm({ ...volunteer });
    setEditingId(volunteer.id);
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.location.trim()
    ) {
      alert("Please fill all required fields.");
      return;
    }

    const updated = editingId
      ? volunteers.map(v =>
          v.id === editingId ? { ...form, id: editingId } : v
        )
      : [
          {
            ...form,
            id: Date.now().toString(),
            joined: new Date().toISOString().split("T")[0]
          },
          ...volunteers
        ];

    saveData(updated);
    setShowForm(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const deleteVolunteer = (id) => {
    if (window.confirm("Are you sure you want to delete this volunteer?")) {
      saveData(volunteers.filter(v => v.id !== id));
    }
  };

  const exportCSV = () => {
    const headers = [
      "Name", "Email", "Phone", "Location",
      "Skills", "Availability", "Task", "Status"
    ];

    const rows = filtered.map(v => [
      v.name, v.email, v.phone, v.location,
      v.skills, v.availability, v.task, v.status
    ]);

    const csv = [headers, ...rows]
      .map(row =>
        row.map(value =>
          `"${String(value || "").replace(/"/g, '""')}"`
        ).join(",")
      ).join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "volunteers.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const cardStyle = {
    background: "#fff",
    border: "1px solid #e8edf3",
    borderRadius: "12px",
    padding: "20px"
  };

  const inputStyle = {
    width: "100%",
    padding: "11px",
    border: "1px solid #dce2ea",
    borderRadius: "7px",
    outline: "none",
    boxSizing: "border-box",
    fontSize: "14px"
  };

  const buttonStyle = {
    padding: "10px 15px",
    border: "0",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: 600,
    display: "inline-flex",
    alignItems: "center",
    gap: "7px"
  };

  return (
    <div style={{
      padding: "25px",
      color: "#263445",
      background: "#f7f9fc",
      minHeight: "100vh"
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
            Volunteers Management
          </h1>
          <p style={{ color: "#788596", marginTop: "7px" }}>
            Manage volunteers and coordinate winter relief activities.
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button
            onClick={exportCSV}
            style={{
              ...buttonStyle,
              background: "#fff",
              color: "#334155",
              border: "1px solid #dce2ea"
            }}
          >
            <Download size={17} /> Export CSV
          </button>

          <button
            onClick={openAddForm}
            style={{
              ...buttonStyle,
              background: "#3985e8",
              color: "#fff"
            }}
          >
            <Plus size={18} /> Add Volunteer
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
            title: "Total Volunteers",
            value: volunteers.length,
            icon: Users,
            color: "#3985e8"
          },
          {
            title: "Active Volunteers",
            value: activeCount,
            icon: UserCheck,
            color: "#16a36a"
          },
          {
            title: "Available Volunteers",
            value: availableCount,
            icon: Clock,
            color: "#e99b35"
          },
          {
            title: "Assigned Volunteers",
            value: assignedCount,
            icon: ClipboardList,
            color: "#8b65d9"
          }
        ].map((item, index) => {
          const Icon = item.icon;
          return (
            <div key={index} style={cardStyle}>
              <div style={{
                display: "flex",
                justifyContent: "space-between"
              }}>
                <span style={{ color: "#788596", fontSize: "14px" }}>
                  {item.title}
                </span>
                <Icon color={item.color} size={22} />
              </div>
              <h2 style={{
                fontSize: "27px",
                margin: "15px 0 0"
              }}>
                {item.value}
              </h2>
            </div>
          );
        })}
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
            placeholder="Search name, email, phone or location..."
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
          style={{ ...inputStyle, width: "180px" }}
        >
          <option value="All">All Volunteers</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Available">Available</option>
          <option value="Unavailable">Unavailable</option>
        </select>
      </div>

      {/* VOLUNTEER TABLE */}
      <div style={{
        ...cardStyle,
        overflowX: "auto"
      }}>
        <h3 style={{ marginTop: 0 }}>
          Volunteer Directory ({filtered.length})
        </h3>

        <table style={{
          width: "100%",
          borderCollapse: "collapse",
          minWidth: "850px",
          textAlign: "left"
        }}>
          <thead>
            <tr style={{
              background: "#f5f7fa",
              color: "#637083"
            }}>
              {[
                "VOLUNTEER",
                "CONTACT",
                "LOCATION",
                "AVAILABILITY",
                "ASSIGNED TASK",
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
            {filtered.map(v => (
              <tr key={v.id} style={{
                borderBottom: "1px solid #edf0f4"
              }}>
                <td style={{ padding: "15px 10px" }}>
                  <strong>{v.name}</strong>
                  <div style={{
                    fontSize: "12px",
                    color: "#8793a3",
                    marginTop: "5px"
                  }}>
                    {v.skills || "General Volunteer"}
                  </div>
                </td>

                <td style={{ padding: "15px 10px", fontSize: "13px" }}>
                  <div><Mail size={13} style={{ display: "inline" }} /> {v.email}</div>
                  <div style={{ marginTop: "5px" }}>
                    <Phone size={13} style={{ display: "inline" }} /> {v.phone}
                  </div>
                </td>

                <td style={{ padding: "15px 10px", fontSize: "13px" }}>
                  <MapPin size={14} style={{ display: "inline" }} /> {v.location}
                </td>

                <td style={{ padding: "15px 10px" }}>
                  <span style={{
                    color: v.availability === "Available" ? "#13845a" : "#c17c26",
                    background: v.availability === "Available" ? "#e8f7ef" : "#fff4e4",
                    padding: "5px 9px",
                    borderRadius: "20px",
                    fontSize: "12px"
                  }}>
                    {v.availability}
                  </span>
                </td>

                <td style={{ padding: "15px 10px", fontSize: "13px" }}>
                  {v.task || "Not assigned"}
                </td>

                <td style={{ padding: "15px 10px" }}>
                  <span style={{
                    color: v.status === "Active" ? "#13845a" : "#d05a5a",
                    background: v.status === "Active" ? "#e8f7ef" : "#fff0f0",
                    padding: "5px 9px",
                    borderRadius: "20px",
                    fontSize: "12px"
                  }}>
                    {v.status}
                  </span>
                </td>

                <td style={{ padding: "15px 10px" }}>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      title="Edit"
                      onClick={() => openEditForm(v)}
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
                      onClick={() => deleteVolunteer(v.id)}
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
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div style={{
            textAlign: "center",
            padding: "40px",
            color: "#8995a5"
          }}>
            <Users size={35} />
            <p>No volunteers found.</p>
            <span>Add a volunteer or change your search.</span>
          </div>
        )}
      </div>

      {/* ADD / EDIT FORM */}
      {showForm && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(15,23,42,0.55)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "15px",
          zIndex: 1000,
          overflowY: "auto"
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
                {editingId ? "Edit Volunteer" : "Register Volunteer"}
              </h2>

              <button
                onClick={() => setShowForm(false)}
                style={{
                  border: 0,
                  background: "#f1f4f8",
                  borderRadius: "7px",
                  padding: "7px",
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
                {[
                  ["name", "Full Name *"],
                  ["email", "Email Address *"],
                  ["phone", "Phone Number *"],
                  ["location", "Location *"],
                  ["skills", "Skills / Expertise"],
                  ["task", "Assigned Task"]
                ].map(([key, label]) => (
                  <label key={key} style={{
                    fontSize: "13px",
                    fontWeight: 600
                  }}>
                    {label}
                    <input
                      required={["name", "email", "phone", "location"].includes(key)}
                      type={key === "email" ? "email" : "text"}
                      value={form[key]}
                      onChange={e =>
                        setForm({ ...form, [key]: e.target.value })
                      }
                      placeholder={`Enter ${label.replace(" *", "").toLowerCase()}`}
                      style={{
                        ...inputStyle,
                        marginTop: "7px"
                      }}
                    />
                  </label>
                ))}

                <label style={{ fontSize: "13px", fontWeight: 600 }}>
                  Availability
                  <select
                    value={form.availability}
                    onChange={e =>
                      setForm({ ...form, availability: e.target.value })
                    }
                    style={{ ...inputStyle, marginTop: "7px" }}
                  >
                    <option>Available</option>
                    <option>Unavailable</option>
                  </select>
                </label>

                <label style={{ fontSize: "13px", fontWeight: 600 }}>
                  Volunteer Status
                  <select
                    value={form.status}
                    onChange={e =>
                      setForm({ ...form, status: e.target.value })
                    }
                    style={{ ...inputStyle, marginTop: "7px" }}
                  >
                    <option>Active</option>
                    <option>Inactive</option>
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
                  {editingId ? "Update Volunteer" : "Save Volunteer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
