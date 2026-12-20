
import { useMemo, useState } from "react";
import {
  BarChart3, TrendingUp, TrendingDown, Heart,
  Package, Building2, Users, Truck,
  Download, CalendarDays, ArrowUpRight,
  ArrowDownRight, PieChart as PieIcon,
  Activity, Target, CheckCircle2
} from "lucide-react";

import {
  ResponsiveContainer, AreaChart, Area,
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  Legend
} from "recharts";

import "./Analytics.css";

const donationData = [
  { day: "Mon", donations: 120, blankets: 95 },
  { day: "Tue", donations: 180, blankets: 140 },
  { day: "Wed", donations: 150, blankets: 115 },
  { day: "Thu", donations: 240, blankets: 190 },
  { day: "Fri", donations: 200, blankets: 160 },
  { day: "Sat", donations: 310, blankets: 250 },
  { day: "Sun", donations: 280, blankets: 220 }
];

const distributionData = [
  { name: "Blankets", value: 45 },
  { name: "Clothing", value: 25 },
  { name: "Food", value: 18 },
  { name: "Other", value: 12 }
];

const deliveryData = [
  { name: "Mon", delivered: 45, pending: 12 },
  { name: "Tue", delivered: 62, pending: 10 },
  { name: "Wed", delivered: 55, pending: 15 },
  { name: "Thu", delivered: 78, pending: 9 },
  { name: "Fri", delivered: 85, pending: 11 },
  { name: "Sat", delivered: 95, pending: 8 },
  { name: "Sun", delivered: 88, pending: 6 }
];

const COLORS = ["#3985e8", "#8b6ce8", "#f3a64a", "#27b98b"];

const periods = {
  "7 Days": donationData,
  "30 Days": [
    { day: "Week 1", donations: 720, blankets: 570 },
    { day: "Week 2", donations: 860, blankets: 690 },
    { day: "Week 3", donations: 940, blankets: 740 },
    { day: "Week 4", donations: 1100, blankets: 850 }
  ],
  "All Time": [
    { day: "Jan", donations: 850, blankets: 650 },
    { day: "Feb", donations: 1050, blankets: 820 },
    { day: "Mar", donations: 1284, blankets: 980 }
  ]
};

function downloadCSV(data, filename) {
  const headers = Object.keys(data[0]);
  const rows = data.map(row =>
    headers.map(key => `"${String(row[key]).replace(/"/g, '""')}"`).join(",")
  );

  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
}

export default function Analytics() {
  const [period, setPeriod] = useState("7 Days");
  const [reportType, setReportType] = useState("Donations");

  const chartData = useMemo(
    () => periods[period],
    [period]
  );

  const stats = [
    {
      title: "Total Donations",
      value: "1,284",
      change: "+12.8%",
      icon: Heart,
      color: "blue",
      trend: "up"
    },
    {
      title: "Blankets Collected",
      value: "3,650",
      change: "+8.4%",
      icon: Package,
      color: "purple",
      trend: "up"
    },
    {
      title: "Shelters Helped",
      value: "24",
      change: "+4.2%",
      icon: Building2,
      color: "orange",
      trend: "up"
    },
    {
      title: "Active Volunteers",
      value: "86",
      change: "+16.5%",
      icon: Users,
      color: "green",
      trend: "up"
    }
  ];

  const reportData = useMemo(() => {
    if (reportType === "Donations") {
      return chartData;
    }

    if (reportType === "Deliveries") {
      return deliveryData;
    }

    if (reportType === "Inventory") {
      return distributionData;
    }

    return [
      { category: "Shelters", total: 24 },
      { category: "Volunteers", total: 86 },
      { category: "Blankets", total: 3650 },
      { category: "Donations", total: 1284 }
    ];
  }, [reportType, chartData]);

  const handleDownload = () => {
    downloadCSV(reportData, `blanket-run-${reportType.toLowerCase()}-report.csv`);
  };

  return (
    <div className="analytics-page">

      {/* Page Header */}
      <div className="analytics-heading">
        <div>
          <span className="analytics-eyebrow">
            <Activity size={14} /> PERFORMANCE & INSIGHTS
          </span>
          <h1>Analytics Dashboard</h1>
          <p>Track relief activities, performance and operational progress.</p>
        </div>

        <button
          className="analytics-download"
          onClick={handleDownload}
        >
          <Download size={17} />
          Export Report
        </button>
      </div>

      {/* Filter Bar */}
      <div className="analytics-toolbar">
        <div className="analytics-toolbar-label">
          <CalendarDays size={17} />
          <span>Report Period</span>
        </div>

        <div className="analytics-periods">
          {Object.keys(periods).map(item => (
            <button
              key={item}
              className={period === item ? "selected" : ""}
              onClick={() => setPeriod(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <section className="analytics-stats">
        {stats.map(stat => {
          const Icon = stat.icon;

          return (
            <article className="analytics-stat-card" key={stat.title}>
              <div className="analytics-stat-top">
                <div className={`analytics-stat-icon ${stat.color}`}>
                  <Icon size={21} />
                </div>
                <span className="analytics-growth">
                  <ArrowUpRight size={14} />
                  {stat.change}
                </span>
              </div>

              <h2>{stat.value}</h2>
              <p>{stat.title}</p>
              <span className="analytics-stat-note">
                Compared to previous period
              </span>
            </article>
          );
        })}
      </section>

      {/* Main Charts */}
      <section className="analytics-chart-grid">

        <article className="analytics-panel analytics-main-chart">
          <div className="analytics-panel-heading">
            <div>
              <h3>Donation Performance</h3>
              <p>Donation activity over {period.toLowerCase()}</p>
            </div>
            <span className="analytics-chart-badge">
              <TrendingUp size={14} /> Performance
            </span>
          </div>

          <div className="analytics-chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="analyticsBlue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3985e8" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#3985e8" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="analyticsPurple" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#9274e9" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#9274e9" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Legend />

                <Area
                  type="monotone"
                  dataKey="donations"
                  name="Donations"
                  stroke="#3985e8"
                  strokeWidth={3}
                  fill="url(#analyticsBlue)"
                />

                <Area
                  type="monotone"
                  dataKey="blankets"
                  name="Blankets"
                  stroke="#9274e9"
                  strokeWidth={2}
                  fill="url(#analyticsPurple)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="analytics-panel analytics-pie-panel">
          <div className="analytics-panel-heading">
            <div>
              <h3>Donation Categories</h3>
              <p>Distribution by item type</p>
            </div>
            <PieIcon size={19} color="#3985e8" />
          </div>

          <div className="analytics-pie-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distributionData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={92}
                  paddingAngle={4}
                >
                  {distributionData.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip formatter={value => `${value}%`} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="analytics-legend">
            {distributionData.map((item, index) => (
              <div key={item.name}>
                <span>
                  <i style={{ background: COLORS[index] }} />
                  {item.name}
                </span>
                <strong>{item.value}%</strong>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* Delivery Chart */}
      <section className="analytics-panel analytics-delivery-panel">
        <div className="analytics-panel-heading">
          <div>
            <h3>Delivery Performance</h3>
            <p>Successful and pending deliveries</p>
          </div>
          <Truck size={21} color="#3985e8" />
        </div>

        <div className="analytics-delivery-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={deliveryData} barGap={7}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="delivered"
                name="Delivered"
                fill="#3985e8"
                radius={[5, 5, 0, 0]}
              />
              <Bar
                dataKey="pending"
                name="Pending"
                fill="#f3a64a"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Progress Cards */}
      <section className="analytics-bottom-grid">

        <article className="analytics-panel analytics-progress-panel">
          <div className="analytics-panel-heading">
            <div>
              <h3>Monthly Collection Goal</h3>
              <p>Blanket collection progress</p>
            </div>
            <Target size={20} color="#3985e8" />
          </div>

          <div className="analytics-goal-value">
            <strong>73%</strong>
            <span>3,650 / 5,000 blankets</span>
          </div>

          <div className="analytics-progress-track">
            <div style={{ width: "73%" }} />
          </div>

          <div className="analytics-goal-footer">
            <span>Collected: 3,650</span>
            <strong>Remaining: 1,350</strong>
          </div>
        </article>

        <article className="analytics-panel analytics-summary-panel">
          <div className="analytics-panel-heading">
            <div>
              <h3>Operational Summary</h3>
              <p>Current project overview</p>
            </div>
            <CheckCircle2 size={20} color="#27b98b" />
          </div>

          <div className="analytics-summary-row">
            <span><Truck size={16} /> Delivered</span>
            <strong>85%</strong>
          </div>

          <div className="analytics-summary-row">
            <span><Building2 size={16} /> Shelters Supported</span>
            <strong>24</strong>
          </div>

          <div className="analytics-summary-row">
            <span><Users size={16} /> Active Volunteers</span>
            <strong>86</strong>
          </div>

          <div className="analytics-summary-row">
            <span><Heart size={16} /> Total Donations</span>
            <strong>1,284</strong>
          </div>
        </article>
      </section>

      <div className="analytics-note">
        <Activity size={14} />
        Analytics preview uses sample project data. Live database synchronization can be added separately.
      </div>

    </div>
  );
}
