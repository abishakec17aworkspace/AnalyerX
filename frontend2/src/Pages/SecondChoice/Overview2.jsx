
import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import {
  Database,
  Rows3,
  Columns3,
  AlertCircle,
  Copy,
  ChartNoAxesCombined,
  Table2,
  ArrowUpRight,
  Sparkles,
  Brush,
} from "lucide-react";

// Sample data (used until backend data is provided)
const sampleData = {
  dataset_size: {
    rows: 258,
    columns: 16,
    cells: 4128,
  },

  duplicates: 8,

  missing_values: {
    game_name: 5,
    platform: 4,
    region: 6,
    publisher: 3,
  },

  column_information: [
    { column_name: "game_name", datatype: "object", missing_value: 5 },
    { column_name: "platform", datatype: "object", missing_value: 4 },
    { column_name: "region", datatype: "object", missing_value: 6 },
    { column_name: "year", datatype: "int64", missing_value: 0 },
    { column_name: "sales", datatype: "float64", missing_value: 0 },
    { column_name: "rating", datatype: "float64", missing_value: 0 },
  ],

  complete_data: [
    { game_name: "Game A", platform: "PC", region: "Asia", year: 2022, sales: 120 },
    { game_name: "Game B", platform: "PS5", region: "Europe", year: 2023, sales: 240 },
    { game_name: "Game C", platform: "Xbox", region: "Asia", year: 2021, sales: 180 },
    { game_name: "Game D", platform: "PC", region: "America", year: 2024, sales: 320 },
  ],

  describe: {
    sales: {
      count: 258,
      mean: 145.5,
      std: 52.4,
      min: 10,
      max: 450,
    },
  },

  categorical_frequency: [
    { name: "PC", count: 120 },
    { name: "PS5", count: 95 },
    { name: "Xbox", count: 75 },
    { name: "Mobile", count: 45 },
    { name: "Switch", count: 30 },
  ],
};

const COLORS = ["#a78bfa", "#38bdf8", "#34d399", "#fbbf24"];

const Overview2 = ({
  overview = sampleData,
  datasetName = "gaming_data.csv",
  onNavigateCleaning,
}) => {

  const size = overview?.dataset_size || {};
  const columns = overview?.column_information || [];
  const preview = overview?.complete_data || [];

  const rows = size.rows ?? size[0] ?? 0;
  const cols = size.columns ?? size[1] ?? 0;
  const cells = size.cells ?? (rows * cols);

  const duplicates =
    typeof overview?.duplicates === "number"
      ? overview.duplicates
      : overview?.duplicates?.count ?? 0;

  // Missing values chart
  const missingData = Array.isArray(overview?.missing_values)
    ? overview.missing_values.map((item) => ({
        name: item.column_name || item.column,
        missing: item.missing_value ?? item.count ?? 0,
      }))
    : Object.entries(overview?.missing_values || {}).map(
        ([name, value]) => ({
          name,
          missing: typeof value === "number"
            ? value
            : value?.count ?? value?.missing_value ?? 0,
        })
      );

  // Data type chart
  const typeCounts = columns.reduce((acc, col) => {
    const type = String(col.datatype || col.dtype || "Other");

    const category =
      /int|float|decimal|number/i.test(type)
        ? "Numerical"
        : /date|time/i.test(type)
        ? "DateTime"
        : /bool/i.test(type)
        ? "Boolean"
        : "Categorical";

    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {});

  const typeData = Object.entries(typeCounts).map(([name, value]) => ({
    name,
    value,
  }));

  // Categorical frequency
  const frequencyData =
    overview?.categorical_frequency?.length
      ? overview.categorical_frequency
      : sampleData.categorical_frequency;

  // Statistical information
  const statistics = overview?.describe || {};
  const firstStatColumn = Object.keys(statistics)[0];
  const statValues = firstStatColumn
    ? statistics[firstStatColumn]
    : {};

  const statKeys = ["count", "mean", "std", "min", "max"];

  // Dataset profile
  const profileData = [
    { name: "Rows", value: rows },
    { name: "Columns", value: cols },
    { name: "Cells", value: cells },
  ];

  const basicCards = [
    {
      title: "Total Rows",
      value: rows.toLocaleString(),
      icon: Rows3,
    },
    {
      title: "Total Columns",
      value: cols.toLocaleString(),
      icon: Columns3,
    },
    {
      title: "Missing Values",
      value: missingData.reduce((sum, item) => sum + item.missing, 0),
      icon: AlertCircle,
    },
    {
      title: "Duplicates",
      value: duplicates,
      icon: Copy,
    },
  ];

  const Card = ({ title, icon: Icon, children, className = "" }) => (
    <section
      className={`rounded-2xl border border-white/10 bg-[#111318] p-5 shadow-lg ${className}`}
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-200">
          {title}
        </h2>
        {Icon && <Icon size={18} className="text-gray-500" />}
      </div>
      {children}
    </section>
  );

  return (
    <div className="min-h-screen bg-[#090a0d] p-4 text-white sm:p-6 lg:p-8">

      {/* Header */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">

        <div>
          <p className="mb-1 text-xs font-medium uppercase tracking-[3px] text-violet-400">
            Analytics Workspace
          </p>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Dataset Overview
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Explore your dataset and understand its structure.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#15171d] px-4 py-3">
          <Database size={18} className="text-violet-400" />
          <span className="max-w-[180px] truncate text-sm text-gray-300">
            {datasetName}
          </span>
        </div>

      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        {/* LEFT SIDE */}

        <div className="space-y-5">

          {/* Dataset Profile */}
          <Card title="Dataset Profile" icon={Database}>

            <div className="mb-3">
              <h3 className="truncate text-lg font-semibold text-white">
                {datasetName}
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Dataset size and structure
              </p>
            </div>

            <div className="mb-4 grid grid-cols-3 gap-2">
              <div className="rounded-lg bg-white/5 p-3">
                <p className="text-xs text-gray-500">Rows</p>
                <p className="mt-1 text-lg font-semibold">{rows}</p>
              </div>
              <div className="rounded-lg bg-white/5 p-3">
                <p className="text-xs text-gray-500">Columns</p>
                <p className="mt-1 text-lg font-semibold">{cols}</p>
              </div>
              <div className="rounded-lg bg-white/5 p-3">
                <p className="text-xs text-gray-500">Cells</p>
                <p className="mt-1 text-lg font-semibold">{cells}</p>
              </div>
            </div>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={profileData}>
                  <defs>
                    <linearGradient id="profileGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#252832" strokeDasharray="3 3" />
                  <XAxis dataKey="name" stroke="#777" fontSize={11} />
                  <YAxis stroke="#777" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      background: "#17191f",
                      border: "1px solid #333",
                      borderRadius: "10px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#a78bfa"
                    fill="url(#profileGradient)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

          </Card>

          {/* Data Type and Categorical Frequency */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

            <Card title="Data Type Chart" icon={ChartNoAxesCombined}>

              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={typeData.length ? typeData : [{ name: "No data", value: 1 }]}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={48}
                      outerRadius={70}
                      paddingAngle={4}
                    >
                      {(typeData.length ? typeData : [{ name: "No data", value: 1 }])
                        .map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "#17191f",
                        border: "1px solid #333",
                        borderRadius: "10px",
                      }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: "10px" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

            </Card>

            <Card title="Categorical Frequency" icon={ChartNoAxesCombined}>

              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={frequencyData} margin={{ left: -25 }}>
                    <CartesianGrid stroke="#252832" strokeDasharray="3 3" />
                    <XAxis dataKey="name" stroke="#777" fontSize={10} />
                    <YAxis stroke="#777" fontSize={10} />
                    <Tooltip
                      contentStyle={{
                        background: "#17191f",
                        border: "1px solid #333",
                        borderRadius: "10px",
                      }}
                    />
                    <Bar
                      dataKey="count"
                      fill="#38bdf8"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

            </Card>

          </div>

          {/* Column Preview and Clean Column */}
          <Card title="Column Preview / Clean Column" icon={Brush}>

            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-xs text-gray-500">
                Inspect your dataset columns before cleaning.
              </p>

              <button
                onClick={onNavigateCleaning}
                className="shrink-0 rounded-lg bg-violet-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-violet-500"
              >
                Open Cleaning Studio
                <ArrowUpRight size={13} className="ml-1 inline" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px] text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-gray-500">
                    <th className="px-3 py-3">Column Name</th>
                    <th className="px-3 py-3">Data Type</th>
                    <th className="px-3 py-3">Missing</th>
                    <th className="px-3 py-3">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {columns.slice(0, 7).map((col, index) => (
                    <tr
                      key={index}
                      className="border-b border-white/5 transition hover:bg-white/5"
                    >
                      <td className="px-3 py-3 font-medium text-gray-200">
                        {col.column_name || col.name}
                      </td>
                      <td className="px-3 py-3 text-gray-400">
                        {col.datatype || col.dtype}
                      </td>
                      <td className="px-3 py-3 text-gray-400">
                        {col.missing_value ?? 0}
                      </td>
                      <td className="px-3 py-3">
                        <span className={`rounded-md px-2 py-1 ${
                          Number(col.missing_value) > 0
                            ? "bg-amber-400/10 text-amber-400"
                            : "bg-emerald-400/10 text-emerald-400"
                        }`}>
                          {Number(col.missing_value) > 0 ? "Review" : "Clean"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </Card>

        </div>

        {/* RIGHT SIDE */}

        <div className="space-y-5">

          {/* Basic Information */}
          <Card title="Basic Information" icon={Database}>

            <div className="grid grid-cols-2 gap-3">
              {basicCards.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-white/5 bg-[#191b22] p-4 transition hover:border-violet-500/30"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-xs text-gray-500">{item.title}</p>
                    <item.icon size={17} className="text-violet-400" />
                  </div>
                  <h3 className="text-2xl font-bold tracking-tight">
                    {item.value}
                  </h3>
                </div>
              ))}
            </div>

          </Card>

          {/* Missing Data Chart */}
          <Card title="Missing Data Chart" icon={AlertCircle}>

            <p className="mb-4 text-xs text-gray-500">
              Missing values distribution across columns
            </p>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={missingData}
                  margin={{ top: 5, right: 5, left: -15, bottom: 5 }}
                >
                  <CartesianGrid stroke="#252832" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="name"
                    stroke="#777"
                    fontSize={10}
                    angle={-20}
                    textAnchor="end"
                    interval={0}
                    height={55}
                  />
                  <YAxis stroke="#777" fontSize={10} />
                  <Tooltip
                    contentStyle={{
                      background: "#17191f",
                      border: "1px solid #333",
                      borderRadius: "10px",
                    }}
                  />
                  <Bar
                    dataKey="missing"
                    name="Missing Values"
                    fill="#f59e0b"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

          </Card>

          {/* Statistical Information */}
          <Card title="Statistical Information" icon={Table2}>

            <p className="mb-4 text-xs text-gray-500">
              Statistical summary of {firstStatColumn || "numerical columns"}
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs text-gray-500">
                    <th className="py-3">Metric</th>
                    <th className="py-3 text-right">Value</th>
                  </tr>
                </thead>

                <tbody>
                  {statKeys.map((key) => (
                    <tr
                      key={key}
                      className="border-b border-white/5"
                    >
                      <td className="py-3 capitalize text-gray-400">
                        {key}
                      </td>
                      <td className="py-3 text-right font-medium text-gray-200">
                        {statValues[key] !== undefined
                          ? Number(statValues[key]).toFixed(2)
                          : "--"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </Card>

          {/* Quick Insight */}
          <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 to-[#111318] p-5">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles size={18} className="text-violet-400" />
              <h3 className="text-sm font-semibold">Dataset Summary</h3>
            </div>

            <p className="text-sm leading-6 text-gray-400">
              Your dataset contains{" "}
              <span className="font-semibold text-white">{rows}</span> rows
              and{" "}
              <span className="font-semibold text-white">{cols}</span> columns.
              There are{" "}
              <span className="font-semibold text-amber-400">
                {missingData.reduce((sum, item) => sum + item.missing, 0)}
              </span>{" "}
              missing values that may require cleaning.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};

export default Overview2;
