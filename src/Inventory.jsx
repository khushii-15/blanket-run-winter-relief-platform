
import React, { useState } from "react";
import {
  Package, Plus, Search, Pencil, Trash2,
  Download, X, ArrowDownToLine, ArrowUpFromLine,
  AlertTriangle, Boxes, TrendingUp
} from "lucide-react";

const emptyForm = {
  name: "",
  category: "Blankets",
  quantity: "",
  unit: "Pieces",
  minStock: "10",
  supplier: "",
  location: "",
  status: "Available"
};

export default function Inventory() {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("blanketRunInventory")
      ) || [];
    } catch {
      return [];
    }
  });

  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [stockAction, setStockAction] = useState(null);
  const [stockAmount, setStockAmount] = useState("");

  const saveItems = (data) => {
    setItems(data);
    localStorage.setItem(
      "blanketRunInventory",
      JSON.stringify(data)
    );
  };

  const totalUnits = items.reduce(
    (sum, item) => sum + Number(item.quantity), 0
  );

  const lowStock = items.filter(
    item => Number(item.quantity) <= Number(item.minStock)
  ).length;

  const categories = [
    "Blankets",
    "Clothing",
    "Food",
    "Medical",
    "Hygiene",
    "Other"
  ];

  const filtered = items.filter(item => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.supplier.toLowerCase().includes(search.toLowerCase()) ||
      item.location.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      categoryFilter === "All" ||
      item.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const inputStyle = {
    width: "100%",
    padding: "11px",
    border: "1px solid #dce2ea",
    borderRadius: "7px",
    boxSizing: "border-box",
    outline: "none",
    fontSize: "14px"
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

  const cardStyle = {
    background: "#fff",
    border: "1px solid #e8edf3",
    borderRadius: "12px",
    padding: "20px"
  };

  const openAddForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setForm({ ...item });
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.quantity ||
      !form.supplier.trim() ||
      !form.location.trim() ||
      Number(form.quantity) < 0 ||
      Number(form.minStock) < 0
    ) {
      alert("Please enter valid inventory details.");
      return;
    }

    const updated = editingId
      ? items.map(item =>
          item.id === editingId
            ? { ...form, id: editingId }
            : item
        )
      : [
          {
            ...form,
            id: Date.now().toString(),
            createdAt: new Date().toISOString().split("T")[0]
          },
          ...items
        ];

    saveItems(updated);
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const deleteItem = (id) => {
    if (window.confirm("Delete this inventory item?")) {
      saveItems(items.filter(item => item.id !== id));
    }
  };

  const updateStock = (e) => {
    e.preventDefault();

    const amount = Number(stockAmount);

    if (!Number.isInteger(amount) || amount <= 0) {
      alert("Enter a valid positive whole number.");
      return;
    }

    const updated = items.map(item => {
      if (item.id !== stockAction.id) return item;

      const current = Number(item.quantity);
      const newQuantity =
        stockAction.type === "in"
          ? current + amount
          : current - amount;

      if (newQuantity < 0) return item;

      return { ...item, quantity: newQuantity };
    });

    const selected = items.find(
      item => item.id === stockAction.id
    );

    if (
      stockAction.type === "out" &&
      amount > Number(selected.quantity)
    ) {
      alert("Not enough stock available.");
      return;
    }

    saveItems(updated);
    setStockAction(null);
    setStockAmount("");
  };

  const exportCSV = () => {
    const headers = [
      "Item", "Category", "Quantity", "Unit",
      "Minimum Stock", "Supplier", "Location"
    ];

    const rows = filtered.map(item => [
      item.name,
      item.category,
      item.quantity,
      item.unit,
      item.minStock,
      item.supplier,
      item.location
    ]);

    const csv = [headers, ...rows]
      .map(row =>
        row.map(value =>
          `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(",")
      ).join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "blanket-run-inventory.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const getStockStatus = (item) => {
    if (Number(item.quantity) === 0) return "Out of Stock";
    if (Number(item.quantity) <= Number(item.minStock)) return "Low Stock";
    return "In Stock";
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
            Inventory Management
          </h1>
          <p style={{ color: "#788596", marginTop: "7px" }}>
            Monitor and manage winter relief supplies and stock.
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
            <Plus size={18} /> Add Item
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
            title: "Total Products",
            value: items.length,
            icon: Package,
            color: "#3985e8"
          },
          {
            title: "Total Stock Units",
            value: totalUnits,
            icon: Boxes,
            color: "#16a36a"
          },
          {
            title: "Low Stock Alerts",
            value: lowStock,
            icon: AlertTriangle,
            color: "#e99b35"
          },
          {
            title: "Stock Categories",
            value: new Set(items.map(i => i.category)).size,
            icon: TrendingUp,
            color: "#8b65d9"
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
                <Icon color={stat.color} size={22} />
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

      {/* LOW STOCK ALERT */}
      {lowStock > 0 && (
        <div style={{
          background: "#fff7e9",
          border: "1px solid #f5d9a8",
          color: "#a36a18",
          padding: "14px 18px",
          borderRadius: "9px",
          display: "flex",
          gap: "10px",
          alignItems: "center",
          marginBottom: "20px"
        }}>
          <AlertTriangle size={19} />
          <strong>
            Attention! {lowStock} item(s) are at or below minimum stock level.
          </strong>
        </div>
      )}

      {/* SEARCH */}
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
            placeholder="Search item, supplier or location..."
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
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
          style={{ ...inputStyle, width: "190px" }}
        >
          <option value="All">All Categories</option>
          {categories.map(category => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </div>

      {/* INVENTORY TABLE */}
      <div style={{
        ...cardStyle,
        overflowX: "auto"
      }}>
        <h3 style={{ marginTop: 0 }}>
          Inventory Directory ({filtered.length})
        </h3>

        <table style={{
          width: "100%",
          minWidth: "950px",
          borderCollapse: "collapse",
          textAlign: "left"
        }}>
          <thead>
            <tr style={{
              background: "#f5f7fa",
              color: "#637083"
            }}>
              {[
                "ITEM",
                "CATEGORY",
                "QUANTITY",
                "MIN. STOCK",
                "SUPPLIER",
                "LOCATION",
                "STOCK STATUS",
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
            {filtered.map(item => {
              const status = getStockStatus(item);
              const statusColor =
                status === "In Stock" ? "#13845a" :
                status === "Low Stock" ? "#c17c26" : "#d05a5a";

              return (
                <tr key={item.id} style={{
                  borderBottom: "1px solid #edf0f4"
                }}>
                  <td style={{ padding: "15px 10px" }}>
                    <strong>{item.name}</strong>
                  </td>

                  <td style={{ padding: "15px 10px" }}>
                    {item.category}
                  </td>

                  <td style={{ padding: "15px 10px" }}>
                    <strong>{item.quantity}</strong> {item.unit}
                  </td>

                  <td style={{ padding: "15px 10px" }}>
                    {item.minStock}
                  </td>

                  <td style={{ padding: "15px 10px" }}>
                    {item.supplier}
                  </td>

                  <td style={{ padding: "15px 10px" }}>
                    {item.location}
                  </td>

                  <td style={{ padding: "15px 10px" }}>
                    <span style={{
                      color: statusColor,
                      background: statusColor + "18",
                      padding: "5px 9px",
                      borderRadius: "20px",
                      fontSize: "12px",
                      whiteSpace: "nowrap"
                    }}>
                      {status}
                    </span>
                  </td>

                  <td style={{ padding: "15px 10px" }}>
                    <div style={{
                      display: "flex",
                      gap: "6px"
                    }}>
                      <button
                        title="Stock In"
                        onClick={() => {
                          setStockAction({ id: item.id, type: "in" });
                          setStockAmount("");
                        }}
                        style={{
                          ...buttonStyle,
                          padding: "8px",
                          background: "#e8f7ef",
                          color: "#13845a"
                        }}
                      >
                        <ArrowDownToLine size={16} />
                      </button>

                      <button
                        title="Stock Out"
                        onClick={() => {
                          setStockAction({ id: item.id, type: "out" });
                          setStockAmount("");
                        }}
                        style={{
                          ...buttonStyle,
                          padding: "8px",
                          background: "#fff4e4",
                          color: "#c17c26"
                        }}
                      >
                        <ArrowUpFromLine size={16} />
                      </button>

                      <button
                        title="Edit"
                        onClick={() => openEditForm(item)}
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
                        onClick={() => deleteItem(item.id)}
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
            <Package size={35} />
            <p>No inventory items found.</p>
            <span>Add an item or change your search.</span>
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
                {editingId ? "Edit Inventory Item" : "Add Inventory Item"}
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
                <label style={{ fontSize: "13px", fontWeight: 600 }}>
                  Item Name *
                  <input
                    required
                    value={form.name}
                    onChange={e => setForm({
                      ...form, name: e.target.value
                    })}
                    placeholder="e.g. Winter Blankets"
                    style={{ ...inputStyle, marginTop: "7px" }}
                  />
                </label>

                <label style={{ fontSize: "13px", fontWeight: 600 }}>
                  Category
                  <select
                    value={form.category}
                    onChange={e => setForm({
                      ...form, category: e.target.value
                    })}
                    style={{ ...inputStyle, marginTop: "7px" }}
                  >
                    {categories.map(c => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>

                <label style={{ fontSize: "13px", fontWeight: 600 }}>
                  Quantity *
                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    value={form.quantity}
                    onChange={e => setForm({
                      ...form, quantity: e.target.value
                    })}
                    style={{ ...inputStyle, marginTop: "7px" }}
                  />
                </label>

                <label style={{ fontSize: "13px", fontWeight: 600 }}>
                  Unit
                  <select
                    value={form.unit}
                    onChange={e => setForm({
                      ...form, unit: e.target.value
                    })}
                    style={{ ...inputStyle, marginTop: "7px" }}
                  >
                    <option>Pieces</option>
                    <option>Kg</option>
                    <option>Packets</option>
                    <option>Boxes</option>
                    <option>Litres</option>
                  </select>
                </label>

                <label style={{ fontSize: "13px", fontWeight: 600 }}>
                  Minimum Stock
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.minStock}
                    onChange={e => setForm({
                      ...form, minStock: e.target.value
                    })}
                    style={{ ...inputStyle, marginTop: "7px" }}
                  />
                </label>

                <label style={{ fontSize: "13px", fontWeight: 600 }}>
                  Supplier *
                  <input
                    required
                    value={form.supplier}
                    onChange={e => setForm({
                      ...form, supplier: e.target.value
                    })}
                    placeholder="Supplier name"
                    style={{ ...inputStyle, marginTop: "7px" }}
                  />
                </label>

                <label style={{
                  fontSize: "13px",
                  fontWeight: 600,
                  gridColumn: "1 / -1"
                }}>
                  Storage Location *
                  <input
                    required
                    value={form.location}
                    onChange={e => setForm({
                      ...form, location: e.target.value
                    })}
                    placeholder="Warehouse / Shelter location"
                    style={{ ...inputStyle, marginTop: "7px" }}
                  />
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
                  {editingId ? "Update Item" : "Save Item"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STOCK IN / OUT MODAL */}
      {stockAction && (
        <div style={{
          position: "fixed",
          inset: 0,
          zIndex: 1100,
          background: "rgba(15,23,42,0.55)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "15px"
        }}>
          <form
            onSubmit={updateStock}
            style={{
              background: "#fff",
              width: "100%",
              maxWidth: "400px",
              borderRadius: "14px",
              padding: "25px"
            }}
          >
            <h2 style={{ marginTop: 0 }}>
              {stockAction.type === "in" ? "Stock In" : "Stock Out"}
            </h2>

            <p style={{ color: "#788596" }}>
              {items.find(i => i.id === stockAction.id)?.name}
            </p>

            <label style={{ fontSize: "13px", fontWeight: 600 }}>
              Enter Quantity
              <input
                required
                type="number"
                min="1"
                step="1"
                value={stockAmount}
                onChange={e => setStockAmount(e.target.value)}
                placeholder="Enter quantity"
                style={{ ...inputStyle, marginTop: "8px" }}
              />
            </label>

            <div style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "10px",
              marginTop: "22px"
            }}>
              <button
                type="button"
                onClick={() => setStockAction(null)}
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
                  background: stockAction.type === "in" ? "#16a36a" : "#e99b35",
                  color: "#fff"
                }}
              >
                Confirm
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
