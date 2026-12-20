
import Analytics from "./Analytics";
import WeatherAlerts from "./WeatherAlerts";
import AIAssistant from "./AIAssistant";
import LiveMap from "./LiveMap";
import QRTracking from "./QRTracking";
import Shelters from "./Shelters";
import Inventory from "./Inventory";
import Volunteers from "./Volunteers";
import Donations from "./Donations";
import { useState } from "react";
import {
  LayoutDashboard, Package, Heart, Building2,
  Users, QrCode, MapPin, BrainCircuit,
  CloudSun, BarChart3, Settings, Bell,
  Search, ArrowUpRight, ArrowDownRight,
  Truck, CheckCircle2, Clock, Menu
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area,
  XAxis, YAxis, Tooltip, CartesianGrid
} from "recharts";
import "./App.css";

const navigation = [
  { title: "Overview", icon: LayoutDashboard },
  { title: "Donations", icon: Heart },
  { title: "Inventory", icon: Package },
  { title: "Shelters", icon: Building2 },
  { title: "Volunteers", icon: Users },
  { title: "QR Tracking", icon: QrCode },
  { title: "Live Map", icon: MapPin },
  { title: "AI Assistant", icon: BrainCircuit },
  { title: "Weather Alerts", icon: CloudSun },
  { title: "Analytics", icon: BarChart3 },
];

const stats = [
  { title: "Total Donations", value: "1,284", change: "+12.8%", icon: Heart, color: "blue" },
  { title: "Blankets Collected", value: "3,650", change: "+8.4%", icon: Package, color: "purple" },
  { title: "Shelters Helped", value: "24", change: "+4.2%", icon: Building2, color: "orange" },
  { title: "Active Volunteers", value: "86", change: "+16.5%", icon: Users, color: "green" },
];

const chartData = [
  { day: "Mon", donations: 120 },
  { day: "Tue", donations: 180 },
  { day: "Wed", donations: 150 },
  { day: "Thu", donations: 240 },
  { day: "Fri", donations: 200 },
  { day: "Sat", donations: 310 },
  { day: "Sun", donations: 280 },
];

const deliveries = [
  { name: "Hope Shelter", location: "Lucknow, UP", quantity: "120 blankets", status: "Delivered", color: "green" },
  { name: "Care Foundation", location: "Kanpur, UP", quantity: "85 blankets", status: "In Transit", color: "blue" },
  { name: "Helping Hands", location: "Agra, UP", quantity: "60 blankets", status: "Pending", color: "orange" },
];

export default function App() {
  const [active, setActive] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">B</div>
          <div>
            <h2>Blanket Run</h2>
            <span>WINTER RELIEF PLATFORM</span>
          </div>
        </div>

        <div className="nav-label">MAIN MENU</div>
        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                className={`nav-item ${active === item.title ? "active" : ""}`}
                onClick={() => {
                  setActive(item.title);
                  setMenuOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.title}</span>
                {item.title === "Weather Alerts" && <i className="notification-dot" />}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">❄</div>
            <strong>Winter is here!</strong>
            <p>Every blanket can make a difference.</p>
          </div>
          <button className="nav-item">
            <Settings size={19} /> Settings
          </button>
          <div className="profile">
            <div className="avatar">BR</div>
            <div><strong>Admin User</strong><span>Platform Manager</span></div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)}>
            <Menu />
          </button>
          <div className="breadcrumb">Pages / <strong>{active}</strong></div>
          <div className="top-actions">
            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search anything..." />
            </div>
            <button className="bell"><Bell size={19} /><i /></button>
            <div className="top-avatar">BR</div>
          </div>
        </header>

        <div className="dashboard">
         {active === "Donations" ? (
  <Donations />
) : active === "Inventory" ? (
  <Inventory />
) : active === "Volunteers" ? (
  <Volunteers />
  ) : active === "Shelters" ? (
  <Shelters />
  ): active === "QR Tracking" ? (
  <QRTracking />
)
 : active === "Live Map" ? 
  <LiveMap />
 :
  active === "AI Assistant" ? 
    <AIAssistant />
  
  : active === "Weather Alerts" ? (
    <WeatherAlerts />
)
  
  : active === "Analytics" ? 
  <Analytics />
  :


  <>
          <div className="welcome-row">
            <div>
              <span className="eyebrow">WINTER RELIEF MANAGEMENT</span>
              <h1>{active === "Overview" ? "Good morning, Admin 👋" : active}</h1>
              <p>Here's what's happening with your winter relief operations.</p>
            </div>
            <button className="primary-button">
              <Heart size={17} /> New Donation
            </button>
          </div>

          <section className="stats-grid">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <article className="stat-card" key={stat.title}>
                  <div className="stat-top">
                    <div className={`stat-icon ${stat.color}`}><Icon size={21} /></div>
                    <span className="growth"><ArrowUpRight size={15} /> {stat.change}</span>
                  </div>
                  <h2>{stat.value}</h2>
                  <p>{stat.title}</p>
                  <span className="stat-note">Compared to last month</span>
                </article>
              );
            })}
          </section>

          <section className="content-grid">
            <article className="panel chart-panel">
              <div className="panel-heading">
                <div><h3>Donation Overview</h3><p>Weekly collection activity</p></div>
                <span className="chart-tag">This week</span>
              </div>
              <div className="chart-area">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="donationGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3985e8" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#3985e8" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Area type="monotone" dataKey="donations" stroke="#3985e8" strokeWidth={3} fill="url(#donationGradient)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="panel progress-panel">
              <div className="panel-heading">
                <div><h3>Relief Progress</h3><p>Monthly collection target</p></div>
              </div>
              <div className="progress-circle">
                <div><strong>72%</strong><span>Completed</span></div>
              </div>
              <div className="progress-info">
                <span>3,650 blankets collected</span>
                <strong>5,000 goal</strong>
              </div>
              <div className="progress-track"><div /></div>
              <p className="progress-caption">1,350 more blankets to reach the goal!</p>
            </article>
          </section>

          <section className="bottom-grid">
            <article className="panel delivery-panel">
              <div className="panel-heading">
                <div><h3>Recent Deliveries</h3><p>Latest winter relief activities</p></div>
                <button className="text-button">View all <ArrowUpRight size={15} /></button>
              </div>
              <div className="delivery-list">
                {deliveries.map((delivery) => (
                  <div className="delivery-row" key={delivery.name}>
                    <div className="delivery-icon"><Truck size={19} /></div>
                    <div className="delivery-details">
                      <strong>{delivery.name}</strong>
                      <span>{delivery.location} · {delivery.quantity}</span>
                    </div>
                    <span className={`status ${delivery.color}`}>{delivery.status}</span>
                  </div>
                ))}
              </div>
            </article>

            <article className="panel alerts-panel">
              <div className="panel-heading">
                <div><h3>Winter Alerts</h3><p>Important notifications</p></div>
                <CloudSun color="#3985e8" />
              </div>
              <div className="alert-item">
                <div className="alert-symbol"><CloudSun size={19} /></div>
                <div><strong>Cold weather advisory</strong><p>Monitor shelter requirements in your region.</p></div>
              </div>
              <div className="alert-item">
                <div className="alert-symbol orange"><Clock size={19} /></div>
                <div><strong>Pending deliveries</strong><p>One delivery needs volunteer confirmation.</p></div>
              </div>
              <div className="alert-item">
                <div className="alert-symbol green"><CheckCircle2 size={19} /></div>
                <div><strong>Collection milestone</strong><p>Your team has crossed 3,500 blankets!</p></div>
              </div>
            </article>
          </section>

          <footer>© 2026 Blanket Run · Every Blanket Counts. Every Delivery Matters.</footer>
          </>}
        </div>
      </main>
    </div>
  );
}
