
import React, { useEffect, useMemo, useState } from "react";
import {
  MapContainer, TileLayer, Marker, Popup, useMap
} from "react-leaflet";
import L from "leaflet";
import {
  MapPin, Search, Plus, X, Trash2, Download,
  Building2, Users, Truck
} from "lucide-react";
import "leaflet/dist/leaflet.css";

// Fix default Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png"
});

const emptyForm = {
  name: "",
  type: "Shelter",
  address: "",
  lat: "26.8467",
  lng: "80.9462",
  status: "Active"
};

function MapUpdater({ selected }) {
  const map = useMap();

  useEffect(() => {
    if (selected) {
      map.flyTo(
        [Number(selected.lat), Number(selected.lng)],
        15,
        { duration: 1 }
      );
    }
  }, [selected, map]);

  return null;
}

export default function LiveMap() {
  const [locations, setLocations] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("blanketRunMapLocations")
      ) || [];
    } catch {
      return [];
    }
  });

  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    localStorage.setItem(
      "blanketRunMapLocations",
      JSON.stringify(locations)
    );
  }, [locations]);

  const icons = useMemo(() => ({
    Shelter: new L.Icon({
      iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
      shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34]
    }),
    Volunteer: new L.Icon({
      iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
      shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34]
    }),
    Delivery: new L.Icon({
      iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
      shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34]
    })
  }), []);

  const addLocation = (e) => {
    e.preventDefault();

    const lat = Number(form.lat);
    const lng = Number(form.lng);

    if (
      !form.name.trim() ||
      !form.address.trim() ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 || lat > 90 ||
      lng < -180 || lng > 180
    ) {
      alert("Enter valid location details and coordinates.");
      return;
    }

    const newLocation = {
      ...form,
      id: "LOC-" + Date.now(),
      lat,
      lng
    };

    setLocations(prev => [newLocation, ...prev]);
    setSelected(newLocation);
    setShowForm(false);
    setForm(emptyForm);
  };

  const deleteLocation = (id) => {
    if (window.confirm("Delete this map location?")) {
      setLocations(prev => prev.filter(x => x.id !== id));
      if (selected?.id === id) setSelected(null);
    }
  };

  const filtered = locations.filter(item => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.address.toLowerCase().includes(search.toLowerCase());

    return matchesSearch &&
      (typeFilter === "All" || item.type === typeFilter);
  });

  const exportCSV = () => {
    const headers = ["Name", "Type", "Address", "Latitude", "Longitude", "Status"];
    const rows = filtered.map(x => [
      x.name, x.type, x.address, x.lat, x.lng, x.status
    ]);

    const csv = [headers, ...rows]
      .map(row => row.map(v =>
        `"${String(v ?? "").replace(/"/g, '""')}"`
      ).join(",")).join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "BlanketRun_Map_Locations.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const counts = {
    Shelter: locations.filter(x => x.type === "Shelter").length,
    Volunteer: locations.filter(x => x.type === "Volunteer").length,
    Delivery: locations.filter(x => x.type === "Delivery").length
  };

  const button = {
    padding: "10px 15px",
    border: 0,
    borderRadius: "8px",
    background: "#3985e8",
    color: "#fff",
    cursor: "pointer",
    fontWeight: 600,
    display: "flex",
    gap: "7px",
    alignItems: "center"
  };

  const card = {
    background: "#fff",
    border: "1px solid #e8edf3",
    borderRadius: "12px",
    padding: "18px"
  };

  const input = {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px",
    border: "1px solid #dce2ea",
    borderRadius: "8px",
    marginTop: "7px"
  };

  return (
    <div style={{ color: "#263449" }}>

      {/* HEADER */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        flexWrap: "wrap",
        alignItems: "center",
        gap: "15px",
        marginBottom: "22px"
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "28px" }}>
            Live Map Tracking
          </h1>
          <p style={{ color: "#8290a3" }}>
            View and manage relief locations on an interactive map.
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button onClick={exportCSV} style={{
            ...button,
            background: "#fff",
            color: "#263449",
            border: "1px solid #ddd"
          }}>
            <Download size={16} /> Export
          </button>

          <button onClick={() => setShowForm(true)} style={button}>
            <Plus size={17} /> Add Location
          </button>
        </div>
      </div>

      {/* STATS */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))",
        gap: "15px",
        marginBottom: "20px"
      }}>
        {[
          ["Shelters", counts.Shelter, <Building2 color="#16a36a" />],
          ["Volunteers", counts.Volunteer, <Users color="#3985e8" />],
          ["Deliveries", counts.Delivery, <Truck color="#e05252" />],
          ["Total Locations", locations.length, <MapPin color="#8b65d9" />]
        ].map(([title, value, icon]) => (
          <div key={title} style={card}>
            <div style={{
              display: "flex",
              justifyContent: "space-between"
            }}>
              <span style={{ color: "#8290a3" }}>{title}</span>
              {icon}
            </div>
            <h2 style={{ marginBottom: 0, fontSize: "27px" }}>
              {value}
            </h2>
          </div>
        ))}
      </div>

      {/* FILTERS */}
      <div style={{
        ...card,
        display: "flex",
        gap: "12px",
        flexWrap: "wrap",
        marginBottom: "20px"
      }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          flex: 1,
          minWidth: "190px"
        }}>
          <Search color="#8290a3" size={18} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search location..."
            style={{ ...input, marginTop: 0 }}
          />
        </div>

        <select
          value={typeFilter}
          onChange={e => setTypeFilter(e.target.value)}
          style={{ ...input, width: "180px", marginTop: 0 }}
        >
          <option>All</option>
          <option>Shelter</option>
          <option>Volunteer</option>
          <option>Delivery</option>
        </select>
      </div>

      {/* MAP */}
      <div style={{
        ...card,
        padding: "10px",
        marginBottom: "20px"
      }}>
        <div style={{
          display: "flex",
          gap: "18px",
          flexWrap: "wrap",
          padding: "10px"
        }}>
          {[
            ["Shelter", "#16a36a"],
            ["Volunteer", "#3985e8"],
            ["Delivery", "#e05252"]
          ].map(([name, color]) => (
            <span key={name} style={{
              display: "flex",
              alignItems: "center",
              gap: "7px",
              fontSize: "13px"
            }}>
              <span style={{
                width: "10px",
                height: "10px",
                background: color,
                borderRadius: "50%"
              }} />
              {name}
            </span>
          ))}
        </div>

        <MapContainer
          center={[26.8467, 80.9462]}
          zoom={12}
          scrollWheelZoom={true}
          style={{
            height: "470px",
            width: "100%",
            borderRadius: "9px"
          }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapUpdater selected={selected} />

          {filtered.map(item => (
            <Marker
              key={item.id}
              position={[Number(item.lat), Number(item.lng)]}
              icon={icons[item.type]}
              eventHandlers={{
                click: () => setSelected(item)
              }}
            >
              <Popup>
                <strong>{item.name}</strong>
                <br />
                {item.type}
                <br />
                {item.address}
                <br />
                Status: {item.status}
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        <p style={{
          fontSize: "12px",
          color: "#8290a3",
          margin: "10px 3px 3px"
        }}>
          Map data © OpenStreetMap contributors. Markers appear at manually entered coordinates.
        </p>
      </div>

      {/* LOCATION DIRECTORY */}
      <div style={{ ...card, overflowX: "auto" }}>
        <h3 style={{ marginTop: 0 }}>
          Location Directory ({filtered.length})
        </h3>

        <table style={{
          width: "100%",
          minWidth: "650px",
          borderCollapse: "collapse",
          textAlign: "left"
        }}>
          <thead>
            <tr style={{ background: "#f4f7fb" }}>
              {["NAME", "TYPE", "ADDRESS", "COORDINATES", "STATUS", "ACTION"].map(h => (
                <th key={h} style={{
                  padding: "13px 10px",
                  fontSize: "12px",
                  color: "#8290a3"
                }}>{h}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {filtered.map(item => (
              <tr key={item.id} style={{
                borderBottom: "1px solid #edf0f4"
              }}>
                <td style={{ padding: "14px 10px" }}>
                  <strong>{item.name}</strong>
                </td>
                <td style={{ padding: "14px 10px" }}>{item.type}</td>
                <td style={{ padding: "14px 10px" }}>{item.address}</td>
                <td style={{ padding: "14px 10px" }}>
                  {Number(item.lat).toFixed(4)}, {Number(item.lng).toFixed(4)}
                </td>
                <td style={{ padding: "14px 10px" }}>
                  {item.status}
                </td>
                <td style={{ padding: "14px 10px" }}>
                  <button
                    title="Show on map"
                    onClick={() => setSelected(item)}
                    style={{
                      border: 0,
                      background: "none",
                      color: "#3985e8",
                      cursor: "pointer",
                      marginRight: "10px"
                    }}
                  >
                    <MapPin size={17} />
                  </button>
                  <button
                    title="Delete location"
                    onClick={() => deleteLocation(item.id)}
                    style={{
                      border: 0,
                      background: "none",
                      color: "#e05252",
                      cursor: "pointer"
                    }}
                  >
                    <Trash2 size={17} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <p style={{
            textAlign: "center",
            color: "#8290a3",
            padding: "25px"
          }}>
            No map locations added yet.
          </p>
        )}
      </div>

      {/* ADD LOCATION MODAL */}
      {showForm && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(15,23,42,.6)",
          zIndex: 9999,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "15px"
        }}>
          <div style={{
            background: "#fff",
            width: "100%",
            maxWidth: "460px",
            padding: "25px",
            borderRadius: "14px",
            maxHeight: "90vh",
            overflowY: "auto"
          }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between"
            }}>
              <h2 style={{ marginTop: 0 }}>Add Map Location</h2>
              <button
                onClick={() => setShowForm(false)}
                style={{ border: 0, background: "none", cursor: "pointer" }}
              >
                <X />
              </button>
            </div>

            <form onSubmit={addLocation}>
              {[
                ["name", "Location Name"],
                ["address", "Full Address"],
                ["lat", "Latitude"],
                ["lng", "Longitude"]
              ].map(([key, label]) => (
                <label key={key} style={{
                  display: "block",
                  marginBottom: "13px",
                  fontWeight: 600,
                  fontSize: "13px"
                }}>
                  {label}
                  <input
                    required
                    type={key === "lat" || key === "lng" ? "number" : "text"}
                    step={key === "lat" || key === "lng" ? "any" : undefined}
                    value={form[key]}
                    onChange={e => setForm({
                      ...form,
                      [key]: e.target.value
                    })}
                    style={input}
                  />
                </label>
              ))}

              <label style={{
                display: "block",
                fontSize: "13px",
                fontWeight: 600
              }}>
                Location Type
                <select
                  value={form.type}
                  onChange={e => setForm({
                    ...form,
                    type: e.target.value
                  })}
                  style={input}
                >
                  <option>Shelter</option>
                  <option>Volunteer</option>
                  <option>Delivery</option>
                </select>
              </label>

              <label style={{
                display: "block",
                fontSize: "13px",
                fontWeight: 600,
                marginTop: "13px"
              }}>
                Status
                <select
                  value={form.status}
                  onChange={e => setForm({
                    ...form,
                    status: e.target.value
                  })}
                  style={input}
                >
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </label>

              <button type="submit" style={{
                ...button,
                width: "100%",
                justifyContent: "center",
                marginTop: "20px"
              }}>
                Save Location
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
