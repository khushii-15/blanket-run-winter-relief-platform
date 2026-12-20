
import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Html5QrcodeScanner } from "html5-qrcode";
import {
  QrCode, Search, Download, ScanLine,
  Eye, X, CheckCircle2, Clock, Truck
} from "lucide-react";

export default function QRTracking() {
  const [donations] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("blanketRunDonations")) || [];
    } catch {
      return [];
    }
  });

  const [records, setRecords] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("blanketRunQRTracking")) || [];
    } catch {
      return [];
    }
  });

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const [showScanner, setShowScanner] = useState(false);
  const [scanResult, setScanResult] = useState("");
  const [scanError, setScanError] = useState("");

  // Create tracking records for existing donations
  useEffect(() => {
    setRecords(prev => {
      const existingIds = new Set(prev.map(item => item.donationId));

      const newRecords = donations
        .filter(d => d.id && !existingIds.has(d.id))
        .map(d => ({
          donationId: d.id,
          donor: d.donor || "Unknown Donor",
          item: d.item || "Blankets",
          quantity: Number(d.quantity) || 0,
          location: d.location || "Not specified",
          status: "Pending",
          createdAt: d.date || new Date().toLocaleDateString()
        }));

      return [...newRecords, ...prev];
    });
  }, [donations]);

  // Save tracking data
  useEffect(() => {
    localStorage.setItem(
      "blanketRunQRTracking",
      JSON.stringify(records)
    );
  }, [records]);

  // QR scanner
  useEffect(() => {
    if (!showScanner) return;

    let scanner;
    let cancelled = false;

    const startScanner = async () => {
      try {
        scanner = new Html5QrcodeScanner(
          "qr-reader",
          {
            fps: 10,
            qrbox: { width: 230, height: 230 },
            rememberLastUsedCamera: true
          },
          false
        );

        scanner.render(
          (decodedText) => {
            const donationId = decodedText.startsWith("BR:")
              ? decodedText.substring(3)
              : decodedText;

            const found = records.find(
              item => String(item.donationId) === String(donationId)
            );

            if (found) {
              setScanResult("QR Verified Successfully!");
              setScanError("");
              setSelected(found);
              setShowScanner(false);
              setRecords(prev => prev.map(item =>
                item.donationId === donationId
                  ? { ...item, status: "In Transit" }
                  : item
              ));
            } else {
              setScanError("Invalid QR Code. Donation not found.");
              setScanResult("");
            }
          },
          () => {}
        );
      } catch (error) {
        if (!cancelled) {
          setScanError("Camera could not start. Please allow camera access.");
        }
      }
    };

    startScanner();

    return () => {
      cancelled = true;
      if (scanner) {
        scanner.clear().catch(() => {});
      }
    };
  }, [showScanner, records]);

  const updateStatus = (id, status) => {
    setRecords(prev => prev.map(item =>
      item.donationId === id ? { ...item, status } : item
    ));
  };

  const filteredRecords = records.filter(item => {
    const matchesSearch =
      item.donor.toLowerCase().includes(search.toLowerCase()) ||
      item.donationId.toLowerCase().includes(search.toLowerCase()) ||
      item.location.toLowerCase().includes(search.toLowerCase());

    return matchesSearch &&
      (filter === "All" || item.status === filter);
  });

  const pending = records.filter(r => r.status === "Pending").length;
  const transit = records.filter(r => r.status === "In Transit").length;
  const delivered = records.filter(r => r.status === "Delivered").length;

  const exportCSV = () => {
    const headers = [
      "Donation ID", "Donor", "Item",
      "Quantity", "Location", "Status"
    ];

    const rows = records.map(r => [
      r.donationId, r.donor, r.item,
      r.quantity, r.location, r.status
    ]);

    const csv = [headers, ...rows]
      .map(row => row.map(value =>
        `"${String(value ?? "").replace(/"/g, '""')}"`
      ).join(","))
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "QR_Tracking_Report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const cardStyle = {
    background: "#fff",
    border: "1px solid #e8edf3",
    borderRadius: "12px",
    padding: "22px"
  };

  const buttonStyle = {
    border: 0,
    borderRadius: "8px",
    padding: "11px 16px",
    background: "#3985e8",
    color: "white",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontWeight: 600
  };

  const statusColor = status => {
    if (status === "Delivered") return "#15803d";
    if (status === "In Transit") return "#b45309";
    return "#64748b";
  };

  return (
    <div style={{ color: "#263449" }}>

      {/* HEADER */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "15px",
        marginBottom: "28px"
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "28px" }}>
            QR Tracking
          </h1>
          <p style={{ color: "#8290a3", marginTop: "8px" }}>
            Generate, scan and track donation deliveries.
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button onClick={exportCSV} style={{
            ...buttonStyle,
            background: "white",
            color: "#263449",
            border: "1px solid #ddd"
          }}>
            <Download size={17} /> Export CSV
          </button>

          <button onClick={() => {
            setScanError("");
            setScanResult("");
            setShowScanner(true);
          }} style={buttonStyle}>
            <ScanLine size={18} /> Scan QR
          </button>
        </div>
      </div>

      {/* STATISTICS */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
        gap: "18px",
        marginBottom: "25px"
      }}>
        {[
          {
            title: "Total QR Codes",
            value: records.length,
            icon: <QrCode color="#3985e8" size={24} />
          },
          {
            title: "Pending",
            value: pending,
            icon: <Clock color="#64748b" size={24} />
          },
          {
            title: "In Transit",
            value: transit,
            icon: <Truck color="#d97706" size={24} />
          },
          {
            title: "Delivered",
            value: delivered,
            icon: <CheckCircle2 color="#16a34a" size={24} />
          }
        ].map((stat, index) => (
          <div key={index} style={cardStyle}>
            <div style={{
              display: "flex",
              justifyContent: "space-between"
            }}>
              <span style={{ color: "#8290a3" }}>
                {stat.title}
              </span>
              {stat.icon}
            </div>
            <h2 style={{ fontSize: "28px", margin: "15px 0 0" }}>
              {stat.value}
            </h2>
          </div>
        ))}
      </div>

      {/* SEARCH AND FILTER */}
      <div style={{
        ...cardStyle,
        display: "flex",
        gap: "12px",
        flexWrap: "wrap",
        marginBottom: "22px"
      }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          border: "1px solid #ddd",
          borderRadius: "8px",
          padding: "10px 14px",
          flex: 1,
          minWidth: "200px"
        }}>
          <Search size={18} color="#8290a3" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search donation ID, donor or location..."
            style={{
              border: 0,
              outline: 0,
              width: "100%"
            }}
          />
        </div>

        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
          style={{
            padding: "10px 14px",
            border: "1px solid #ddd",
            borderRadius: "8px",
            minWidth: "150px"
          }}
        >
          <option value="All">All Status</option>
          <option value="Pending">Pending</option>
          <option value="In Transit">In Transit</option>
          <option value="Delivered">Delivered</option>
        </select>
      </div>

      {/* TRACKING TABLE */}
      <div style={{ ...cardStyle, overflowX: "auto" }}>
        <h3 style={{ marginTop: 0 }}>
          Donation Tracking ({filteredRecords.length})
        </h3>

        <table style={{
          width: "100%",
          minWidth: "750px",
          borderCollapse: "collapse"
        }}>
          <thead>
            <tr style={{
              background: "#f4f7fb",
              textAlign: "left"
            }}>
              {[
                "DONATION ID", "DONOR", "ITEM",
                "QUANTITY", "LOCATION", "STATUS", "ACTIONS"
              ].map(heading => (
                <th key={heading} style={{
                  padding: "14px 10px",
                  fontSize: "12px",
                  color: "#8290a3"
                }}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {filteredRecords.map(item => (
              <tr key={item.donationId} style={{
                borderBottom: "1px solid #edf0f4"
              }}>
                <td style={{ padding: "16px 10px" }}>
                  <strong>{item.donationId}</strong>
                </td>

                <td style={{ padding: "16px 10px" }}>
                  {item.donor}
                </td>

                <td style={{ padding: "16px 10px" }}>
                  {item.item}
                </td>

                <td style={{ padding: "16px 10px" }}>
                  {item.quantity}
                </td>

                <td style={{ padding: "16px 10px" }}>
                  {item.location}
                </td>

                <td style={{ padding: "16px 10px" }}>
                  <select
                    value={item.status}
                    onChange={e => updateStatus(
                      item.donationId, e.target.value
                    )}
                    style={{
                      padding: "7px",
                      borderRadius: "7px",
                      border: "1px solid #ddd",
                      color: statusColor(item.status),
                      fontWeight: 600
                    }}
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Transit">In Transit</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                </td>

                <td style={{ padding: "16px 10px" }}>
                  <button
                    onClick={() => setSelected(item)}
                    title="View QR Code"
                    style={{
                      border: 0,
                      background: "transparent",
                      color: "#3985e8",
                      cursor: "pointer"
                    }}
                  >
                    <Eye size={19} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredRecords.length === 0 && (
          <div style={{
            textAlign: "center",
            padding: "45px 10px",
            color: "#8290a3"
          }}>
            <QrCode size={40} />
            <p>No tracking records found.</p>
            <small>Add donations in the Donations module first.</small>
          </div>
        )}
      </div>

      {/* QR CODE MODAL */}
      {selected && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(15,23,42,0.55)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 9999,
          padding: "15px"
        }}>
          <div style={{
            background: "white",
            borderRadius: "14px",
            padding: "25px",
            width: "100%",
            maxWidth: "400px",
            textAlign: "center"
          }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}>
              <h2>Donation QR Code</h2>
              <button onClick={() => setSelected(null)}
                style={{ border: 0, background: "transparent", cursor: "pointer" }}>
                <X />
              </button>
            </div>

            <div style={{ margin: "25px auto" }}>
              <QRCodeSVG
                value={`BR:${selected.donationId}`}
                size={210}
                level="H"
                includeMargin
              />
            </div>

            <h3>{selected.donationId}</h3>
            <p>{selected.donor}</p>
            <p>{selected.item} · Quantity: {selected.quantity}</p>
            <p>{selected.location}</p>
            <p style={{
              color: statusColor(selected.status),
              fontWeight: 700
            }}>
              {selected.status}
            </p>

            <button onClick={() => window.print()} style={{
              ...buttonStyle,
              width: "100%",
              justifyContent: "center"
            }}>
              Print QR Code
            </button>
          </div>
        </div>
      )}

      {/* CAMERA SCANNER MODAL */}
      {showScanner && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(15,23,42,0.65)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 10000,
          padding: "15px"
        }}>
          <div style={{
            background: "white",
            borderRadius: "14px",
            padding: "22px",
            width: "100%",
            maxWidth: "480px"
          }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}>
              <h2>Scan Donation QR</h2>
              <button onClick={() => setShowScanner(false)}
                style={{ border: 0, background: "transparent", cursor: "pointer" }}>
                <X />
              </button>
            </div>

            <p style={{ color: "#8290a3" }}>
              Allow camera access and place the QR code inside the scanning box.
            </p>

            <div id="qr-reader" style={{ width: "100%" }} />

            {scanResult && (
              <p style={{ color: "#15803d", fontWeight: 600 }}>
                {scanResult}
              </p>
            )}

            {scanError && (
              <p style={{ color: "#dc2626" }}>
                {scanError}
              </p>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
