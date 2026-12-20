
import { useState } from "react";
import {
  Heart, Plus, Search, Trash2, Package,
  CheckCircle2, X, MapPin, Pencil, Download,
  Truck, Clock, ShieldCheck, Filter
} from "lucide-react";

const initialDonations = [
  {
    id: "BR-1001",
    donor: "Amit Sharma",
    phone: "9876543210",
    item: "Blankets",
    quantity: 120,
    location: "Lucknow Collection Point",
    date: "2026-12-18",
    status: "Collected"
  },
  {
    id: "BR-1002",
    donor: "Priya Verma",
    phone: "9876543211",
    item: "Jackets",
    quantity: 45,
    location: "Kanpur Collection Point",
    date: "2026-12-19",
    status: "Pending"
  }
];

const statuses = [
  "Pending",
  "Collected",
  "Verified",
  "Distributed"
];

const statusColors = {
  Pending: { bg: "#fff4e5", color: "#c47b12" },
  Collected: { bg: "#eaf3ff", color: "#2874c8" },
  Verified: { bg: "#e8f8ef", color: "#219653" },
  Distributed: { bg: "#f0eaff", color: "#7952c7" }
};

const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const emptyForm = {
  donor: "",
  phone: "",
  item: "Blankets",
  quantity: "",
  location: "",
  date: getToday()
};

export default function Donations() {
  const [donations, setDonations] = useState(() => {
    try {
      const saved = localStorage.getItem("blanketRunDonations");

      if (saved) {
        const parsed = JSON.parse(saved);

        return Array.isArray(parsed)
          ? parsed.map(d => ({
              ...d,
              status: statuses.includes(d.status)
                ? d.status
                : "Pending"
            }))
          : initialDonations;
      }

      return initialDonations;
    } catch {
      return initialDonations;
    }
  });

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [form, setForm] = useState(emptyForm);

  const saveDonations = (updated) => {
    setDonations(updated);
    localStorage.setItem(
      "blanketRunDonations",
      JSON.stringify(updated)
    );
  };

  const totalItems = donations.reduce(
    (sum, d) => sum + Number(d.quantity || 0), 0
  );

  const totalDistributed = donations
    .filter(d => d.status === "Distributed")
    .reduce((sum, d) => sum + Number(d.quantity || 0), 0);

  const categories = new Set(
    donations.map(d => d.item)
  ).size;

  const filtered = donations.filter(d => {
    const term = search.toLowerCase();

    const matchesSearch =
      `${d.id} ${d.donor} ${d.phone} ${d.item} ${d.location}`
        .toLowerCase()
        .includes(term);

    const matchesStatus =
      statusFilter === "All" || d.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // ADD OR UPDATE DONATION
  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !form.donor.trim() ||
      !/^[0-9]{10}$/.test(form.phone) ||
      !form.quantity ||
      Number(form.quantity) <= 0 ||
      !form.location.trim() ||
      !form.date
    ) {
      alert("Please enter valid donation details.");
      return;
    }

    const donationData = {
      ...form,
      donor: form.donor.trim(),
      location: form.location.trim(),
      quantity: Number(form.quantity)
    };

    if (editingId) {
      const updated = donations.map(d =>
        d.id === editingId
          ? { ...d, ...donationData }
          : d
      );

      saveDonations(updated);
    } else {
      const newDonation = {
        ...donationData,
        id: "BR-" + Date.now().toString().slice(-8),
        status: "Pending"
      };

      saveDonations([newDonation, ...donations]);
    }

    closeForm();
  };

  // OPEN EDIT FORM
  const editDonation = (donation) => {
    setEditingId(donation.id);

    setForm({
      donor: donation.donor,
      phone: donation.phone,
      item: donation.item,
      quantity: String(donation.quantity),
      location: donation.location,
      date: donation.date
    });

    setShowForm(true);
  };

  // DELETE DONATION
  const deleteDonation = (id) => {
    if (window.confirm("Are you sure you want to delete this donation?")) {
      saveDonations(donations.filter(d => d.id !== id));
    }
  };

  // UPDATE DONATION STATUS
  const updateStatus = (id, newStatus) => {
    const updated = donations.map(d =>
      d.id === id
        ? { ...d, status: newStatus }
        : d
    );

    saveDonations(updated);
  };

  // EXPORT CSV
  const exportDonations = () => {
    if (donations.length === 0) {
      alert("No donation records available to export.");
      return;
    }

    const headers = [
      "Donation ID",
      "Donor Name",
      "Contact Number",
      "Donation Item",
      "Quantity",
      "Collection Point",
      "Donation Date",
      "Status"
    ];

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = donations.map(d => [
      d.id,
      d.donor,
      d.phone,
      d.item,
      d.quantity,
      d.location,
      d.date,
      d.status
    ]);

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map(row => row.map(escapeCSV).join(","))
    ].join("\r\n");

    const blob = new Blob(
      ["\uFEFF" + csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Blanket_Run_Donations.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // CLOSE FORM
  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...emptyForm, date: getToday() });
  };

  const inputStyle = {
    width: "100%",
    padding: "11px 12px",
    border: "1px solid #dce3ed",
    borderRadius: "8px",
    fontSize: "14px",
    marginTop: "7px",
    boxSizing: "border-box",
    background: "#fff",
    color: "#17243a"
  };

  const labelStyle = {
    fontSize: "13px",
    fontWeight: 600,
    color: "#344054"
  };

  const stats = [
    {
      title: "Total Donations",
      value: donations.length,
      icon: Heart,
      color: "#3985e8"
    },
    {
      title: "Items Collected",
      value: totalItems,
      icon: Package,
      color: "#219653"
    },
    {
      title: "Donation Categories",
      value: categories,
      icon: CheckCircle2,
      color: "#9b65d6"
    },
    {
      title: "Items Distributed",
      value: totalDistributed,
      icon: Truck,
      color: "#e39a36"
    }
  ];

  return (
    <div style={{ paddingBottom: "30px", color: "#17243a" }}>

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
          <span style={{
            color: "#3985e8",
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "1.5px"
          }}>
            WINTER RELIEF MANAGEMENT
          </span>

          <h1 style={{ fontSize: "27px", margin: "8px 0" }}>
            Donations
          </h1>

          <p style={{ color: "#8993a3", margin: 0 }}>
            Manage and track all winter relief contributions.
          </p>
        </div>

        <div style={{
          display: "flex",
          gap: "10px",
          flexWrap: "wrap"
        }}>
          <button
            onClick={exportDonations}
            style={{
              background: "#eef5ff",
              color: "#3985e8",
              border: "1px solid #d5e5ff",
              padding: "12px 16px",
              borderRadius: "9px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontWeight: 600
            }}
          >
            <Download size={17} /> Export CSV
          </button>

          <button
            onClick={() => {
              setEditingId(null);
              setForm({ ...emptyForm, date: getToday() });
              setShowForm(true);
            }}
            style={{
              background: "#3985e8",
              color: "white",
              border: 0,
              padding: "12px 18px",
              borderRadius: "9px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontWeight: 600
            }}
          >
            <Plus size={18} /> Add Donation
          </button>
        </div>
      </div>

      {/* STATISTICS */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
        gap: "18px",
        marginBottom: "24px"
      }}>
        {stats.map(stat => {
          const Icon = stat.icon;

          return (
            <div key={stat.title} style={{
              background: "white",
              padding: "22px",
              border: "1px solid #edf0f5",
              borderRadius: "13px"
            }}>
              <Icon color={stat.color} size={23} />

              <h2 style={{
                fontSize: "27px",
                margin: "13px 0 5px"
              }}>
                {stat.value.toLocaleString("en-IN")}
              </h2>

              <p style={{
                color: "#8993a3",
                margin: 0,
                fontSize: "13px"
              }}>
                {stat.title}
              </p>
            </div>
          );
        })}
      </div>

      {/* STATUS OVERVIEW */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
        gap: "12px",
        marginBottom: "24px"
      }}>
        {statuses.map(status => (
          <div key={status} style={{
            background: "white",
            border: "1px solid #edf0f5",
            borderRadius: "11px",
            padding: "15px"
          }}>
            <div style={{
              color: statusColors[status].color,
              fontWeight: 700,
              fontSize: "13px"
            }}>
              {status}
            </div>

            <h2 style={{ margin: "8px 0 0", fontSize: "24px" }}>
              {donations.filter(d => d.status === status).length}
            </h2>

            <span style={{ color: "#8993a3", fontSize: "12px" }}>
              Donation records
            </span>
          </div>
        ))}
      </div>

      {/* DONATION RECORDS */}
      <div style={{
        background: "white",
        border: "1px solid #edf0f5",
        borderRadius: "13px",
        padding: "20px"
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "15px",
          marginBottom: "20px"
        }}>
          <div>
            <h3 style={{ margin: "0 0 5px" }}>
              Donation Records
            </h3>

            <p style={{
              margin: 0,
              color: "#8993a3",
              fontSize: "13px"
            }}>
              All registered contributions
            </p>
          </div>

          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            flexWrap: "wrap"
          }}>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              border: "1px solid #e2e7ef",
              borderRadius: "8px",
              padding: "9px 12px"
            }}>
              <Search size={17} color="#8993a3" />

              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search donations..."
                style={{
                  border: 0,
                  outline: 0,
                  width: "155px"
                }}
              />
            </div>

            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "6px"
            }}>
              <Filter size={16} color="#8993a3" />

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                style={{
                  ...inputStyle,
                  width: "auto",
                  marginTop: 0
                }}
              >
                <option value="All">All Status</option>
                {statuses.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{
            width: "100%",
            borderCollapse: "collapse",
            textAlign: "left",
            fontSize: "13px"
          }}>
            <thead>
              <tr style={{
                background: "#f7f9fc",
                color: "#657187"
              }}>
                {[
                  "Donation ID",
                  "Donor",
                  "Item",
                  "Quantity",
                  "Collection Point",
                  "Date",
                  "Status",
                  "Action"
                ].map(h => (
                  <th key={h} style={{
                    padding: "13px 10px",
                    whiteSpace: "nowrap"
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filtered.map(d => (
                <tr key={d.id} style={{
                  borderBottom: "1px solid #edf0f5"
                }}>
                  <td style={{
                    padding: "15px 10px",
                    fontWeight: 600
                  }}>
                    {d.id}
                  </td>

                  <td style={{ padding: "15px 10px" }}>
                    <strong>{d.donor}</strong>
                    <div style={{
                      color: "#8993a3",
                      marginTop: "4px"
                    }}>
                      {d.phone}
                    </div>
                  </td>

                  <td style={{ padding: "15px 10px" }}>
                    {d.item}
                  </td>

                  <td style={{
                    padding: "15px 10px",
                    fontWeight: 600
                  }}>
                    {d.quantity}
                  </td>

                  <td style={{
                    padding: "15px 10px",
                    whiteSpace: "nowrap"
                  }}>
                    <MapPin size={13} style={{
                      verticalAlign: "middle"
                    }} /> {d.location}
                  </td>

                  <td style={{
                    padding: "15px 10px",
                    whiteSpace: "nowrap"
                  }}>
                    {d.date}
                  </td>

                  <td style={{ padding: "15px 10px" }}>
                    <select
                      value={d.status}
                      onChange={e =>
                        updateStatus(d.id, e.target.value)
                      }
                      style={{
                        background: statusColors[d.status].bg,
                        color: statusColors[d.status].color,
                        border: "none",
                        borderRadius: "7px",
                        padding: "7px",
                        fontWeight: 600,
                        cursor: "pointer",
                        fontSize: "12px"
                      }}
                    >
                      {statuses.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>

                  <td style={{ padding: "15px 10px" }}>
                    <div style={{
                      display: "flex",
                      gap: "7px"
                    }}>
                      <button
                        onClick={() => editDonation(d)}
                        title="Edit donation"
                        style={{
                          border: 0,
                          background: "#eef5ff",
                          color: "#3985e8",
                          borderRadius: "7px",
                          padding: "8px",
                          cursor: "pointer"
                        }}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => deleteDonation(d.id)}
                        title="Delete donation"
                        style={{
                          border: 0,
                          background: "#fff1f1",
                          color: "#dc4c4c",
                          borderRadius: "7px",
                          padding: "8px",
                          cursor: "pointer"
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
        </div>

        {filtered.length === 0 && (
          <p style={{
            textAlign: "center",
            padding: "25px",
            color: "#8993a3"
          }}>
            No donation records found.
          </p>
        )}

        <p style={{
          color: "#8993a3",
          fontSize: "12px",
          marginTop: "15px"
        }}>
          Showing {filtered.length} of {donations.length} donation records
        </p>
      </div>

      {/* ADD / EDIT MODAL */}
      {showForm && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "#10182899",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
          padding: "15px"
        }}>
          <div style={{
            background: "white",
            borderRadius: "15px",
            padding: "25px",
            width: "100%",
            maxWidth: "480px",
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
                {editingId ? "Edit Donation" : "Register Donation"}
              </h2>

              <button
                onClick={closeForm}
                style={{
                  border: 0,
                  background: "#f2f4f7",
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
                gap: "15px"
              }}>
                <label style={labelStyle}>
                  Donor Name *
                  <input
                    required
                    style={inputStyle}
                    value={form.donor}
                    onChange={e =>
                      setForm({ ...form, donor: e.target.value })
                    }
                    placeholder="Enter donor name"
                  />
                </label>

                <label style={labelStyle}>
                  Contact Number *
                  <input
                    required
                    type="tel"
                    pattern="[0-9]{10}"
                    maxLength="10"
                    style={inputStyle}
                    value={form.phone}
                    onChange={e =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="10-digit mobile number"
                  />
                </label>

                <label style={labelStyle}>
                  Donation Item *
                  <select
                    style={inputStyle}
                    value={form.item}
                    onChange={e =>
                      setForm({ ...form, item: e.target.value })
                    }
                  >
                    <option>Blankets</option>
                    <option>Jackets</option>
                    <option>Sweaters</option>
                    <option>Winter Kits</option>
                  </select>
                </label>

                <label style={labelStyle}>
                  Quantity *
                  <input
                    required
                    type="number"
                    min="1"
                    style={inputStyle}
                    value={form.quantity}
                    onChange={e =>
                      setForm({ ...form, quantity: e.target.value })
                    }
                    placeholder="Enter quantity"
                  />
                </label>

                <label style={labelStyle}>
                  Collection Point *
                  <input
                    required
                    style={inputStyle}
                    value={form.location}
                    onChange={e =>
                      setForm({ ...form, location: e.target.value })
                    }
                    placeholder="Enter collection location"
                  />
                </label>

                <label style={labelStyle}>
                  Donation Date *
                  <input
                    required
                    type="date"
                    style={inputStyle}
                    value={form.date}
                    onChange={e =>
                      setForm({ ...form, date: e.target.value })
                    }
                  />
                </label>
              </div>

              <button
                type="submit"
                style={{
                  width: "100%",
                  marginTop: "22px",
                  padding: "13px",
                  border: 0,
                  borderRadius: "8px",
                  background: "#3985e8",
                  color: "white",
                  fontWeight: 600,
                  cursor: "pointer"
                }}
              >
                {editingId ? "Update Donation" : "Save Donation"}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
