
import React, { useEffect, useMemo, useState } from "react";
import { toPng } from "html-to-image";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  ZAxis,
  ComposedChart,
} from "recharts";

import {
  Database,
  ShieldCheck,
  ChartNoAxesCombined,
  GitBranch,
  ChartLine,
  Activity,
  AlertTriangle,
  Download,
  Table2,
  Info,
} from "lucide-react";

import { useDataset } from "../../context/DatasetContext";

// ==================================================
// THEME
// ==================================================

const COLORS = [
  "#8b5cf6",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#3b82f6",
  "#f97316",
  "#a3e635",
];

const tooltipStyle = {
  backgroundColor: "#15171d",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: "10px",
  color: "#fff",
};

const axisProps = {
  stroke: "#9296a2",
  tick: { fill: "#9296a2", fontSize: 11 },
  tickLine: false,
  axisLine: false,
};

const gridProps = {
  stroke: "#292c35",
  strokeDasharray: "3 3",
};

// ==================================================
// DATA HELPERS
// ==================================================

const toNumber = (value) => {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
  }

  const number = Number(value);

  return Number.isFinite(number) ? number : null;
};

const getNumericValues = (rows, column) => {
  return rows
    .map((row) => toNumber(row[column]))
    .filter((value) => value !== null);
};

const mean = (values) => {
  if (!values.length) return 0;

  return (
    values.reduce((sum, value) => sum + value, 0) /
    values.length
  );
};

const median = (values) => {
  if (!values.length) return 0;

  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
};

const percentile = (values, percentage) => {
  if (!values.length) return 0;

  const sorted = [...values].sort((a, b) => a - b);

  const position = (sorted.length - 1) * percentage;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);

  if (lower === upper) return sorted[lower];

  return (
    sorted[lower] +
    (sorted[upper] - sorted[lower]) *
      (position - lower)
  );
};

const standardDeviation = (values) => {
  if (values.length < 2) return 0;

  const average = mean(values);

  const variance =
    values.reduce(
      (sum, value) => sum + (value - average) ** 2,
      0
    ) / values.length;

  return Math.sqrt(variance);
};

const skewness = (values) => {
  if (values.length < 3) return 0;

  const average = mean(values);
  const deviation = standardDeviation(values);

  if (!deviation) return 0;

  return (
    values.reduce(
      (sum, value) =>
        sum + ((value - average) / deviation) ** 3,
      0
    ) / values.length
  );
};

const pearsonCorrelation = (xValues, yValues) => {
  const pairs = xValues
    .map((x, index) => [x, yValues[index]])
    .filter(
      ([x, y]) => x !== null && y !== null
    );

  if (pairs.length < 2) return 0;

  const xs = pairs.map(([x]) => x);
  const ys = pairs.map(([, y]) => y);

  const xMean = mean(xs);
  const yMean = mean(ys);

  const numerator = pairs.reduce(
    (sum, [x, y]) =>
      sum + (x - xMean) * (y - yMean),
    0
  );

  const denominator = Math.sqrt(
    xs.reduce(
      (sum, x) => sum + (x - xMean) ** 2,
      0
    ) *
    ys.reduce(
      (sum, y) => sum + (y - yMean) ** 2,
      0
    )
  );

  return denominator ? numerator / denominator : 0;
};

const formatNumber = (value, digits = 2) => {
  if (!Number.isFinite(value)) return "—";

  return Number(value).toLocaleString(undefined, {
    maximumFractionDigits: digits,
  });
};

const getCorrelationLabel = (value) => {
  const absolute = Math.abs(value);

  if (absolute >= 0.7) return "Strong";
  if (absolute >= 0.4) return "Moderate";
  if (absolute >= 0.2) return "Weak";

  return "Very weak";
};

// ==================================================
// STATISTICAL ANALYSIS HELPERS
// ==================================================

const createHistogram = (values, binCount = 10) => {
  if (!values.length) return [];

  const minimum = Math.min(...values);
  const maximum = Math.max(...values);

  if (minimum === maximum) {
    return [
      {
        range: String(minimum),
        count: values.length,
      },
    ];
  }

  const width = (maximum - minimum) / binCount;

  const bins = Array.from(
    { length: binCount },
    (_, index) => {
      const start = minimum + index * width;
      const end = start + width;

      return {
        range: `${formatNumber(start, 1)} - ${formatNumber(end, 1)}`,
        count: 0,
      };
    }
  );

  values.forEach((value) => {
    let index = Math.floor(
      (value - minimum) / width
    );

    index = Math.min(index, binCount - 1);

    bins[index].count += 1;
  });

  return bins;
};

const getBoxStats = (values) => {
  if (!values.length) return null;

  const q1 = percentile(values, 0.25);
  const q2 = percentile(values, 0.5);
  const q3 = percentile(values, 0.75);

  const iqr = q3 - q1;

  const lowerFence = q1 - 1.5 * iqr;
  const upperFence = q3 + 1.5 * iqr;

  const outliers = values.filter(
    (value) =>
      value < lowerFence || value > upperFence
  );

  return {
    minimum: Math.min(...values),
    q1,
    median: q2,
    q3,
    maximum: Math.max(...values),
    iqr,
    outliers: outliers.length,
  };
};

const getRegression = (points) => {
  if (points.length < 2) return [];

  const xValues = points.map((point) => point.x);
  const yValues = points.map((point) => point.y);

  const xMean = mean(xValues);
  const yMean = mean(yValues);

  const numerator = points.reduce(
    (sum, point) =>
      sum +
      (point.x - xMean) * (point.y - yMean),
    0
  );

  const denominator = points.reduce(
    (sum, point) =>
      sum + (point.x - xMean) ** 2,
    0
  );

  if (!denominator) return [];

  const slope = numerator / denominator;
  const intercept = yMean - slope * xMean;

  const minX = Math.min(...xValues);
  const maxX = Math.max(...xValues);

  return [
    {
      x: minX,
      y: slope * minX + intercept,
    },
    {
      x: maxX,
      y: slope * maxX + intercept,
    },
  ];
};

// ==================================================
// REUSABLE COMPONENTS
// ==================================================

const SectionHeader = ({
  icon: Icon,
  title,
  description,
}) => (
  <div className="mb-5 flex items-start gap-3">
    <div className="rounded-xl border border-violet-400/20 bg-violet-500/10 p-2.5">
      <Icon size={19} className="text-violet-400" />
    </div>

    <div>
      <h2 className="text-lg font-semibold text-white">
        {title}
      </h2>

      <p className="mt-1 text-sm text-gray-500">
        {description}
      </p>
    </div>
  </div>
);

// ==================================================
// CHART DOWNLOAD HELPERS
// ==================================================

const downloadCSV = (data, fileName) => {
  if (!Array.isArray(data) || data.length === 0) {
    alert("No chart data available to download.");
    return;
  }

  const headers = Object.keys(data[0]);
  const escapeCSV = (value) => {
    const normalized =
      value === null || value === undefined ? "" : String(value);
    return `"${normalized.replace(/"/g, '""')}"`;
  };

  const csv = [
    headers.map(escapeCSV).join(","),
    ...data.map((row) =>
      headers.map((header) => escapeCSV(row[header])).join(",")
    ),
  ].join("\r\n");

  const blob = new Blob(["\uFEFF", csv], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `${fileName}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

const downloadPNG = async (element, fileName) => {
  if (!element) return;

  try {
    const dataUrl = await toPng(element, {
      backgroundColor: "#111318",
      pixelRatio: 2,
      cacheBust: true,
    });

    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `${fileName}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  } catch (error) {
    console.error("Chart PNG export failed:", error);
    alert("Unable to export this chart as an image. Please try again.");
  }
};

// ==================================================
// REUSABLE CHART CARD WITH EXPORT BUTTONS
// ==================================================

const ChartCard = ({
  title,
  description,
  children,
  className = "",
  exportData = [],
  fileName = "analyxer-chart",
}) => {
  const chartRef = React.useRef(null);

  return (
    <div
      ref={chartRef}
      className={`min-w-0 rounded-2xl border border-white/10 bg-[#111318] p-4 sm:p-5 ${className}`}
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 bg-[#111318]">
          <h3 className="text-sm font-semibold text-gray-100">
            {title}
          </h3>

          {description && (
            <p className="mt-1 text-xs leading-relaxed text-gray-500">
              {description}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => downloadPNG(chartRef.current, fileName)}
            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0b0d11] px-2.5 py-2 text-xs text-gray-300 transition hover:border-violet-500/40 hover:text-violet-300"
            title="Download chart as PNG"
          >
            <Download size={14} />
            PNG
          </button>

          <button
            type="button"
            onClick={() => downloadCSV(exportData, fileName)}
            disabled={!Array.isArray(exportData) || exportData.length === 0}
            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0b0d11] px-2.5 py-2 text-xs text-gray-300 transition hover:border-cyan-500/40 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-30"
            title="Download chart data as CSV"
          >
            <Download size={14} />
            CSV
          </button>
        </div>
      </div>

      <div className="min-w-0 bg-[#111318]">
        {children}
      </div>
    </div>
  );
};

const SummaryCard = ({
  icon: Icon,
  label,
  value,
  description,
}) => (
  <div className="min-w-0 rounded-2xl border border-white/10 bg-[#111318] p-4">
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs font-medium text-gray-400">
        {label}
      </span>

      <Icon size={17} className="text-violet-400" />
    </div>

    <p className="mt-3 break-words text-2xl font-semibold text-white">
      {value}
    </p>

    {description && (
      <p className="mt-1 text-xs text-gray-500">
        {description}
      </p>
    )}
  </div>
);

const SelectField = ({
  label,
  value,
  onChange,
  options,
}) => (
  <label className="flex min-w-0 flex-col gap-2">
    <span className="text-xs font-medium text-gray-400">
      {label}
    </span>

    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="w-full min-w-0 rounded-lg border border-white/10 bg-[#0b0d11] px-3 py-2.5 text-sm text-gray-200 outline-none transition focus:border-violet-500"
    >
      {options.map((option) => (
        <option
          key={option}
          value={option}
          className="bg-[#111318]"
        >
          {option}
        </option>
      ))}
    </select>
  </label>
);

const EmptyState = ({ message }) => (
  <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/10 bg-[#0c0e12] p-6 text-center">
    <Info size={24} className="text-gray-600" />

    <p className="max-w-sm text-sm text-gray-500">
      {message}
    </p>
  </div>
);

const ChartTooltip = () => (
  <Tooltip
    contentStyle={tooltipStyle}
    labelStyle={{ color: "#fff" }}
    itemStyle={{ color: "#d1d5db" }}
  />
);

// ==================================================
// MAIN CHARTS COMPONENT
// ==================================================

const Charts2 = () => {
  const { datasetResponse } = useDataset();

  const overview = datasetResponse?.overview;

  const rows = overview?.complete_data || [];
  const datasetSize = overview?.dataset_size || {};
  const missingValues = overview?.missing_values || {};
  const duplicates = overview?.duplicates || {};
  const columnInformation =
    overview?.column_information || [];

  // ==================================================
  // COLUMN DETECTION
  // ==================================================

  const allColumns = useMemo(() => {
    return rows.length ? Object.keys(rows[0]) : [];
  }, [rows]);

  const numericColumns = useMemo(() => {
    return allColumns.filter((column) => {
      const values = rows
        .map((row) => row[column])
        .filter(
          (value) =>
            value !== null &&
            value !== undefined &&
            value !== ""
        );

      if (!values.length) return false;

      const numericCount = values.filter(
        (value) => toNumber(value) !== null
      ).length;

      return numericCount / values.length >= 0.8;
    });
  }, [rows, allColumns]);

  const categoricalColumns = useMemo(() => {
    return allColumns.filter(
      (column) => !numericColumns.includes(column)
    );
  }, [allColumns, numericColumns]);

  const dateColumns = useMemo(() => {
    return allColumns.filter((column) => {
      const nameLooksLikeDate =
        /date|time|year|month|day/i.test(column);

      const values = rows
        .map((row) => row[column])
        .filter(
          (value) =>
            value !== null &&
            value !== undefined &&
            value !== ""
        );

      if (!values.length) return false;

      const validDates = values.filter(
        (value) =>
          !Number.isNaN(Date.parse(value))
      ).length;

      return nameLooksLikeDate
        ? validDates / values.length >= 0.5
        : validDates / values.length >= 0.8;
    });
  }, [rows, allColumns]);

  // ==================================================
  // INTERACTIVE SELECTIONS
  // ==================================================

  const [selectedNumeric, setSelectedNumeric] =
    useState("");

  const [selectedX, setSelectedX] = useState("");
  const [selectedY, setSelectedY] = useState("");

  const [selectedCategory, setSelectedCategory] =
    useState("");

  const [selectedGroupMetric, setSelectedGroupMetric] =
    useState("");

  const [selectedDate, setSelectedDate] =
    useState("");

  const [selectedTrendMetric, setSelectedTrendMetric] =
    useState("");

  const [binCount, setBinCount] = useState("10");

  useEffect(() => {
    if (!numericColumns.length) return;

    if (!numericColumns.includes(selectedNumeric)) {
      setSelectedNumeric(numericColumns[0]);
    }

    if (!numericColumns.includes(selectedX)) {
      setSelectedX(numericColumns[0]);
    }

    if (!numericColumns.includes(selectedY)) {
      setSelectedY(
        numericColumns[1] || numericColumns[0]
      );
    }

    if (
      !numericColumns.includes(selectedGroupMetric)
    ) {
      setSelectedGroupMetric(numericColumns[0]);
    }

    if (
      !numericColumns.includes(selectedTrendMetric)
    ) {
      setSelectedTrendMetric(numericColumns[0]);
    }
  }, [numericColumns]);

  useEffect(() => {
    if (
      categoricalColumns.length &&
      !categoricalColumns.includes(selectedCategory)
    ) {
      setSelectedCategory(categoricalColumns[0]);
    }
  }, [categoricalColumns]);

  useEffect(() => {
    if (
      dateColumns.length &&
      !dateColumns.includes(selectedDate)
    ) {
      setSelectedDate(dateColumns[0]);
    }
  }, [dateColumns]);

  // ==================================================
  // DATASET METRICS
  // ==================================================

  const totalRows =
    datasetSize.total_rows ?? rows.length;

  const totalColumns =
    datasetSize.total_columns ?? allColumns.length;

  const totalCells = totalRows * totalColumns;

  const missingCount =
    missingValues.total ??
    columnInformation.reduce(
      (sum, column) =>
        sum + (Number(column.missing_value) || 0),
      0
    );

  const missingPercentage = totalCells
    ? (missingCount / totalCells) * 100
    : 0;

  const duplicateCount = duplicates.count ?? 0;

  const completeness = Math.max(
    0,
    100 - missingPercentage
  );

  // ==================================================
  // MISSING VALUE ANALYSIS
  // ==================================================

  const missingChartData = useMemo(() => {
    const columnWise =
      missingValues.column_wise || {};

    return Object.entries(columnWise)
      .map(([name, value]) => ({
        name,
        missing:
          Number(
            typeof value === "object"
              ? value.missing
              : value
          ) || 0,
      }))
      .filter((item) => item.missing > 0)
      .sort((a, b) => b.missing - a.missing);
  }, [missingValues]);

  // ==================================================
  // DATA TYPE DISTRIBUTION
  // ==================================================

  const typeChartData = useMemo(() => {
    const counts = {};

    columnInformation.forEach((column) => {
      const type = column.datatype || "Unknown";

      counts[type] = (counts[type] || 0) + 1;
    });

    return Object.entries(counts).map(
      ([name, value]) => ({
        name,
        value,
      })
    );
  }, [columnInformation]);

  // ==================================================
  // STATISTICAL ANALYSIS
  // ==================================================

  const statisticalData = useMemo(() => {
    return numericColumns.map((column) => {
      const values = getNumericValues(rows, column);

      return {
        column,
        count: values.length,
        mean: mean(values),
        median: median(values),
        min: values.length ? Math.min(...values) : 0,
        max: values.length ? Math.max(...values) : 0,
        std: standardDeviation(values),
        skewness: skewness(values),
      };
    });
  }, [rows, numericColumns]);

  // ==================================================
  // HISTOGRAM
  // ==================================================

  const histogramData = useMemo(() => {
    if (!selectedNumeric) return [];

    return createHistogram(
      getNumericValues(rows, selectedNumeric),
      Number(binCount)
    );
  }, [rows, selectedNumeric, binCount]);

  // ==================================================
  // SCATTER PLOT
  // ==================================================

  const scatterData = useMemo(() => {
    if (!selectedX || !selectedY) return [];

    return rows
      .map((row) => ({
        x: toNumber(row[selectedX]),
        y: toNumber(row[selectedY]),
      }))
      .filter(
        (point) =>
          point.x !== null && point.y !== null
      );
  }, [rows, selectedX, selectedY]);

  const regressionData = useMemo(
    () => getRegression(scatterData),
    [scatterData]
  );

  const scatterCorrelation = pearsonCorrelation(
    scatterData.map((point) => point.x),
    scatterData.map((point) => point.y)
  );

  // ==================================================
  // CORRELATION MATRIX
  // ==================================================

  const correlationMatrix = useMemo(() => {
    return numericColumns.map((columnA) => {
      const values = {};

      numericColumns.forEach((columnB) => {
        const x = rows.map((row) =>
          toNumber(row[columnA])
        );

        const y = rows.map((row) =>
          toNumber(row[columnB])
        );

        values[columnB] = pearsonCorrelation(x, y);
      });

      return {
        column: columnA,
        values,
      };
    });
  }, [rows, numericColumns]);

  // ==================================================
  // BOX & OUTLIER ANALYSIS
  // ==================================================

  const boxStats = useMemo(() => {
    return numericColumns.map((column) => ({
      column,
      ...getBoxStats(
        getNumericValues(rows, column)
      ),
    }));
  }, [rows, numericColumns]);

  // ==================================================
  // GROUPED COMPARISON
  // ==================================================

  const groupedData = useMemo(() => {
    if (
      !selectedCategory ||
      !selectedGroupMetric
    ) {
      return [];
    }

    const groups = {};

    rows.forEach((row) => {
      const category = String(
        row[selectedCategory] ?? "Missing"
      );

      const value = toNumber(
        row[selectedGroupMetric]
      );

      if (value === null) return;

      if (!groups[category]) {
        groups[category] = [];
      }

      groups[category].push(value);
    });

    return Object.entries(groups)
      .map(([name, values]) => ({
        name,
        average: mean(values),
        median: median(values),
        count: values.length,
      }))
      .sort((a, b) => b.average - a.average)
      .slice(0, 12);
  }, [rows, selectedCategory, selectedGroupMetric]);

  // ==================================================
  // CATEGORICAL FREQUENCY
  // ==================================================

  const categoryData = useMemo(() => {
    if (!selectedCategory) return [];

    const counts = {};

    rows.forEach((row) => {
      const value = row[selectedCategory];

      const key =
        value === null ||
        value === undefined ||
        value === ""
          ? "Missing"
          : String(value);

      counts[key] = (counts[key] || 0) + 1;
    });

    const sorted = Object.entries(counts)
      .map(([name, count]) => ({
        name,
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const total = rows.length;
    let cumulative = 0;

    return sorted.map((item) => {
      const percentage = total
        ? (item.count / total) * 100
        : 0;

      cumulative += percentage;

      return {
        ...item,
        percentage,
        cumulative: Math.min(cumulative, 100),
      };
    });
  }, [rows, selectedCategory]);

  // ==================================================
  // TREND ANALYSIS
  // ==================================================

  const trendData = useMemo(() => {
    if (!selectedDate || !selectedTrendMetric) {
      return [];
    }

    const groups = {};

    rows.forEach((row) => {
      const date = new Date(row[selectedDate]);

      const value = toNumber(
        row[selectedTrendMetric]
      );

      if (
        Number.isNaN(date.getTime()) ||
        value === null
      ) {
        return;
      }

      const key = date.toISOString().slice(0, 10);

      if (!groups[key]) groups[key] = [];

      groups[key].push(value);
    });

    return Object.entries(groups)
      .map(([date, values]) => ({
        date,
        average: mean(values),
        count: values.length,
      }))
      .sort((a, b) =>
        a.date.localeCompare(b.date)
      );
  }, [rows, selectedDate, selectedTrendMetric]);

  // ==================================================
  // EXPORT STATISTICAL REPORT
  // ==================================================

  const downloadReport = () => {
    const lines = [
      [
        "Column",
        "Count",
        "Mean",
        "Median",
        "Min",
        "Max",
        "Std Dev",
        "Skewness",
      ],

      ...statisticalData.map((item) => [
        item.column,
        item.count,
        item.mean,
        item.median,
        item.min,
        item.max,
        item.std,
        item.skewness,
      ]),
    ];

    const csv = lines
      .map((line) =>
        line
          .map(
            (value) =>
              `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "analyxer-statistical-report.csv";

    link.click();

    URL.revokeObjectURL(url);
  };

  // ==================================================
  // EMPTY DATA STATE
  // ==================================================

  if (!overview || !rows.length) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#090a0d] p-6">
        <div className="max-w-md text-center">
          <Database
            size={40}
            className="mx-auto mb-4 text-gray-600"
          />

          <h2 className="text-xl font-semibold text-white">
            No Dataset Available
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Upload a CSV dataset to explore its
            statistical properties, relationships,
            trends, and data quality.
          </p>
        </div>
      </div>
    );
  }

  // ==================================================
  // MAIN RENDER
  // ==================================================

  return (
    <main className="min-h-screen w-full space-y-8 bg-[#090a0d] p-4 text-white sm:p-6 lg:p-8">

      {/* ==========================================
          PAGE HEADER
      ========================================== */}

      <header className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-violet-400">
            <Activity size={14} />
            Analytics Studio
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Data Visualization & Analytics 
          </h1>

          <p className="mt-2 max-w-2xl text-sm text-gray-500">
            Explore dataset quality, statistical
            distributions, feature relationships,
            category comparisons, and trends.
          </p>
        </div>

        <button
          onClick={downloadReport}
          className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#15171d] px-4 py-3 text-sm font-medium text-gray-200 transition hover:border-violet-500/40 hover:bg-[#1b1e26]"
        >
          <Download size={16} />
          Export Statistics
        </button>
      </header>

      {/* ==========================================
          01 — DATASET OVERVIEW
      ========================================== */}

      <section>
        <SectionHeader
          icon={Database}
          title="01 — Dataset Overview"
          description="A quick summary of the dataset currently loaded into Analyxer X."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            icon={Database}
            label="Total Records"
            value={totalRows.toLocaleString()}
            description="Rows in the dataset"
          />

          <SummaryCard
            icon={Table2}
            label="Total Columns"
            value={totalColumns.toLocaleString()}
            description="Available features"
          />

          <SummaryCard
            icon={AlertTriangle}
            label="Missing Values"
            value={missingCount.toLocaleString()}
            description={`${formatNumber(missingPercentage)}% of all cells`}
          />

          <SummaryCard
            icon={ShieldCheck}
            label="Data Completeness"
            value={`${formatNumber(completeness)}%`}
            description={`${duplicateCount} duplicate rows detected`}
          />
        </div>
      </section>

      {/* ==========================================
          02 — DATA QUALITY ANALYSIS
      ========================================== */}

      <section>
        <SectionHeader
          icon={ShieldCheck}
          title="02 — Data Quality Analysis"
          description="Identify incomplete columns, understand data types, and evaluate duplicate records."
        />

        <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">

          {/* Missing Values */}

          <ChartCard
            title="Missing Values by Column"
            description="Columns ranked by the number of missing values."
            exportData={missingChartData}
            fileName="missing-values-analysis"
          >
            {missingChartData.length ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={missingChartData}
                  layout="vertical"
                  margin={{
                    left: 15,
                    right: 20,
                    top: 5,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    {...gridProps}
                    horizontal={false}
                  />

                  <XAxis
                    type="number"
                    {...axisProps}
                  />

                  <YAxis
                    type="category"
                    dataKey="name"
                    {...axisProps}
                    width={100}
                  />

                  <ChartTooltip />

                  <Bar
                    dataKey="missing"
                    fill="#ef4444"
                    radius={[0, 5, 5, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState message="No missing values were detected in this dataset." />
            )}
          </ChartCard>

          {/* Data Type Distribution */}

          <ChartCard
            title="Column Data Type Distribution"
            description="Distribution of numerical, categorical, and other column types."
            exportData={typeChartData}
            fileName="data-type-distribution"
          >
            {typeChartData.length ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={typeChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="48%"
                    outerRadius={100}
                    innerRadius={58}
                    paddingAngle={3}
                  >
                    {typeChartData.map(
                      (entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={
                            COLORS[
                              index % COLORS.length
                            ]
                          }
                        />
                      )
                    )}
                  </Pie>

                  <ChartTooltip />

                  <Legend
                    wrapperStyle={{
                      color: "#a1a1aa",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState message="Column type information is unavailable." />
            )}
          </ChartCard>

          {/* Duplicate Analysis — Full Width */}

          <ChartCard
            title="Duplicate Record Analysis"
            description="Number and percentage of duplicate records identified in the dataset."
            className="xl:col-span-2"
            exportData={[
              { metric: "Total Records", value: totalRows },
              { metric: "Duplicate Records", value: duplicateCount },
              {
                metric: "Duplicate Percentage",
                value: duplicates.percentage ??
                  (totalRows ? (duplicateCount / totalRows) * 100 : 0),
              },
              {
                metric: "Unique Records",
                value: Math.max(0, totalRows - duplicateCount),
              },
            ]}
            fileName="duplicate-record-analysis"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-white/5 bg-[#0d0f14] p-4">
                <p className="text-xs text-gray-500">
                  Duplicate Records
                </p>

                <p className="mt-2 text-2xl font-semibold text-white">
                  {duplicateCount.toLocaleString()}
                </p>
              </div>

              <div className="rounded-xl border border-white/5 bg-[#0d0f14] p-4">
                <p className="text-xs text-gray-500">
                  Duplicate Percentage
                </p>

                <p className="mt-2 text-2xl font-semibold text-amber-400">
                  {formatNumber(
                    duplicates.percentage ??
                      (totalRows
                        ? (duplicateCount / totalRows) * 100
                        : 0)
                  )}%
                </p>
              </div>

              <div className="rounded-xl border border-white/5 bg-[#0d0f14] p-4">
                <p className="text-xs text-gray-500">
                  Unique Records
                </p>

                <p className="mt-2 text-2xl font-semibold text-emerald-400">
                  {Math.max(
                    0,
                    totalRows - duplicateCount
                  ).toLocaleString()}
                </p>
              </div>
            </div>
          </ChartCard>

        </div>
      </section>

      {/* ==========================================
          03 — STATISTICAL & DISTRIBUTION ANALYSIS
      ========================================== */}

      <section>
        <SectionHeader
          icon={ChartNoAxesCombined}
          title="03 — Statistical & Distribution Analysis"
          description="Understand numerical features through descriptive statistics, distributions, and outlier detection."
        />

        <div className="space-y-5">

          {/* Descriptive Statistics — Full Width */}

          <ChartCard
            title="Descriptive Statistical Analysis"
            description="Mean, median, minimum, maximum, standard deviation, and skewness for numerical features."
            exportData={statisticalData}
            fileName="descriptive-statistics"
          >
            {statisticalData.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-sm">
                  <thead className="border-b border-white/10 bg-white/[0.02]">
                    <tr className="text-left text-xs text-gray-500">
                      {[
                        "Column",
                        "Count",
                        "Mean",
                        "Median",
                        "Min",
                        "Max",
                        "Std Dev",
                        "Skewness",
                      ].map((heading) => (
                        <th
                          key={heading}
                          className="px-3 py-3 font-medium"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {statisticalData.map((item) => (
                      <tr
                        key={item.column}
                        className="border-b border-white/5 text-gray-300 transition hover:bg-white/[0.02]"
                      >
                        <td className="px-3 py-3 font-medium text-white">
                          {item.column}
                        </td>

                        <td className="px-3 py-3">
                          {item.count}
                        </td>

                        <td className="px-3 py-3">
                          {formatNumber(item.mean)}
                        </td>

                        <td className="px-3 py-3">
                          {formatNumber(item.median)}
                        </td>

                        <td className="px-3 py-3">
                          {formatNumber(item.min)}
                        </td>

                        <td className="px-3 py-3">
                          {formatNumber(item.max)}
                        </td>

                        <td className="px-3 py-3">
                          {formatNumber(item.std)}
                        </td>

                        <td className="px-3 py-3">
                          {formatNumber(item.skewness)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState message="No numerical columns are available for statistical analysis." />
            )}
          </ChartCard>

          {/* Histogram + Box Statistics */}

          <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">

            {/* Histogram */}

            <ChartCard
              title="Numerical Distribution — Histogram"
              description="Explore how numerical values are distributed across intervals."
              exportData={histogramData}
              fileName={`histogram-${selectedNumeric || "data"}`}
            >
              {numericColumns.length ? (
                <>
                  <div className="mb-4 grid grid-cols-2 gap-3">
                    <SelectField
                      label="Numerical Column"
                      value={selectedNumeric}
                      onChange={setSelectedNumeric}
                      options={numericColumns}
                    />

                    <SelectField
                      label="Number of Bins"
                      value={binCount}
                      onChange={setBinCount}
                      options={[
                        "5",
                        "10",
                        "15",
                        "20",
                        "30",
                      ]}
                    />
                  </div>

                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={histogramData}>
                      <CartesianGrid {...gridProps} />

                      <XAxis
                        dataKey="range"
                        {...axisProps}
                        angle={-25}
                        textAnchor="end"
                        height={65}
                      />

                      <YAxis {...axisProps} />

                      <ChartTooltip />

                      <Bar
                        dataKey="count"
                        fill="#8b5cf6"
                        radius={[5, 5, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </>
              ) : (
                <EmptyState message="No numerical columns are available." />
              )}
            </ChartCard>

            {/* Box & Outlier Statistics */}

            <ChartCard
              title="Box & Outlier Statistics"
              description="Use the interquartile range (IQR) to identify unusually low and high observations."
              exportData={boxStats}
              fileName="box-outlier-analysis"
            >
              {boxStats.length ? (
                <div className="max-h-[350px] space-y-3 overflow-y-auto pr-2">
                  {boxStats.map((item) => (
                    <div
                      key={item.column}
                      className="rounded-xl border border-white/5 bg-[#0d0f14] p-3"
                    >
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <span className="truncate text-sm font-medium text-white">
                          {item.column}
                        </span>

                        <span className="whitespace-nowrap rounded-lg bg-red-500/10 px-2 py-1 text-xs text-red-400">
                          {item.outliers} outliers
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {[
                          ["Min", item.minimum],
                          ["Q1", item.q1],
                          ["Median", item.median],
                          ["Q3", item.q3],
                          ["Max", item.maximum],
                          ["IQR", item.iqr],
                        ].map(([label, value]) => (
                          <div key={label}>
                            <p className="text-[11px] text-gray-500">
                              {label}
                            </p>

                            <p className="mt-1 text-sm font-medium text-gray-200">
                              {formatNumber(value)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState message="No numerical features are available for outlier analysis." />
              )}
            </ChartCard>

          </div>
        </div>
      </section>

      {/* ==========================================
          04 — RELATIONSHIP & COMPARATIVE ANALYSIS
      ========================================== */}

      <section>
        <SectionHeader
          icon={GitBranch}
          title="04 — Relationship & Comparative Analysis"
          description="Discover relationships between numerical features and compare metrics across categories."
        />

        <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">

          {/* CORRELATION HEATMAP — FULL WIDTH */}

          <ChartCard
            title="Correlation Heatmap"
            description="Identify positive and negative linear relationships between numerical features."
            className="xl:col-span-2"
            exportData={correlationMatrix.map((row) => ({
              feature: row.column,
              ...row.values,
            }))}
            fileName="correlation-heatmap"
          >
            {numericColumns.length ? (
              <div className="overflow-x-auto rounded-lg border border-white/10">
                <table className="min-w-full text-xs">
                  <thead className="sticky top-0 z-10 bg-[#1a1d25]">
                    <tr>
                      <th className="sticky left-0 bg-[#1a1d25] px-4 py-3 text-left text-gray-400">
                        Feature
                      </th>

                      {numericColumns.map((column) => (
                        <th
                          key={column}
                          className="whitespace-nowrap px-4 py-3 text-center text-gray-400"
                        >
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {correlationMatrix.map((row) => (
                      <tr
                        key={row.column}
                        className="border-t border-white/5"
                      >
                        <td className="sticky left-0 bg-[#111318] px-4 py-3 font-medium text-gray-300">
                          {row.column}
                        </td>

                        {numericColumns.map((column) => {
                          const value = row.values[column];

                          const intensity = Math.min(
                            Math.abs(value),
                            1
                          );

                          const background =
                            value >= 0
                              ? `rgba(16,185,129,${0.08 + intensity * 0.65})`
                              : `rgba(239,68,68,${0.08 + intensity * 0.65})`;

                          return (
                            <td
                              key={column}
                              className="px-4 py-3 text-center font-medium text-white"
                              style={{ background }}
                              title={`${row.column} vs ${column}: ${formatNumber(value, 3)}`}
                            >
                              {formatNumber(value, 2)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState message="Numerical columns are required to calculate correlation." />
            )}

            <div className="mt-4 flex flex-wrap gap-4 text-xs text-gray-400">
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-emerald-500" />
                Positive correlation
              </span>

              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-red-500" />
                Negative correlation
              </span>
            </div>
          </ChartCard>

          {/* SCATTER PLOT */}

          <ChartCard
            title="Numerical Relationship — Scatter Plot"
            description="Explore how two numerical variables move together, with a fitted regression line."
            exportData={scatterData}
            fileName={`scatter-${selectedX || "x"}-vs-${selectedY || "y"}`}
          >
            {numericColumns.length ? (
              <>
                <div className="mb-4 grid grid-cols-2 gap-3">
                  <SelectField
                    label="X Axis"
                    value={selectedX}
                    onChange={setSelectedX}
                    options={numericColumns}
                  />

                  <SelectField
                    label="Y Axis"
                    value={selectedY}
                    onChange={setSelectedY}
                    options={numericColumns}
                  />
                </div>

                <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-lg bg-violet-500/10 px-3 py-2 text-violet-300">
                    Correlation:{" "}
                    {formatNumber(scatterCorrelation, 3)}
                  </span>

                  <span className="rounded-lg bg-white/5 px-3 py-2 text-gray-300">
                    {getCorrelationLabel(scatterCorrelation)} relationship
                  </span>

                  <span className="rounded-lg bg-white/5 px-3 py-2 text-gray-400">
                    {scatterCorrelation > 0
                      ? "Positive"
                      : scatterCorrelation < 0
                      ? "Negative"
                      : "No direction"}
                  </span>
                </div>

                <ResponsiveContainer width="100%" height={280}>
                  <ScatterChart
                    margin={{
                      top: 10,
                      right: 15,
                      bottom: 10,
                      left: 0,
                    }}
                  >
                    <CartesianGrid {...gridProps} />

                    <XAxis
                      type="number"
                      dataKey="x"
                      name={selectedX}
                      {...axisProps}
                    />

                    <YAxis
                      type="number"
                      dataKey="y"
                      name={selectedY}
                      {...axisProps}
                    />

                    <ZAxis range={[45, 45]} />

                    <ChartTooltip
                    />

                    <Scatter
                      name="Observations"
                      data={scatterData}
                      fill="#8b5cf6"
                    />

                    {regressionData.length > 0 && (
                      <Scatter
                        name="Regression Line"
                        data={regressionData}
                        line={{
                          stroke: "#f59e0b",
                          strokeWidth: 2,
                        }}
                        shape={() => null}
                        legendType="line"
                        isAnimationActive={false}
                      />
                    )}
                  </ScatterChart>
                </ResponsiveContainer>
              </>
            ) : (
              <EmptyState message="At least one numerical feature is needed for scatter analysis." />
            )}
          </ChartCard>

          {/* GROUPED COMPARISON */}

          <ChartCard
            title="Grouped Comparison Analysis"
            description="Compare the average and median of a numerical metric across categories."
            exportData={groupedData}
            fileName={`grouped-${selectedCategory || "category"}-${selectedGroupMetric || "metric"}`}
          >
            {categoricalColumns.length &&
            numericColumns.length ? (
              <>
                <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <SelectField
                    label="Category"
                    value={selectedCategory}
                    onChange={setSelectedCategory}
                    options={categoricalColumns}
                  />

                  <SelectField
                    label="Numerical Metric"
                    value={selectedGroupMetric}
                    onChange={setSelectedGroupMetric}
                    options={numericColumns}
                  />
                </div>

                <ResponsiveContainer width="100%" height={280}>
                  <ComposedChart
                    data={groupedData}
                    margin={{
                      top: 10,
                      right: 15,
                      bottom: 10,
                      left: 0,
                    }}
                  >
                    <CartesianGrid {...gridProps} />

                    <XAxis
                      dataKey="name"
                      {...axisProps}
                      interval={0}
                      angle={-20}
                      textAnchor="end"
                      height={65}
                    />

                    <YAxis {...axisProps} />

                    <ChartTooltip />

                    <Legend
                      wrapperStyle={{
                        color: "#a1a1aa",
                        fontSize: "12px",
                      }}
                    />

                    <Bar
                      dataKey="average"
                      name="Average"
                      fill="#8b5cf6"
                      radius={[5, 5, 0, 0]}
                    />

                    <Line
                      dataKey="median"
                      name="Median"
                      stroke="#06b6d4"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </>
            ) : (
              <EmptyState message="Grouped comparison requires at least one categorical and one numerical column." />
            )}
          </ChartCard>

        </div>
      </section>

      {/* ==========================================
          05 — CATEGORICAL & TREND ANALYSIS
      ========================================== */}

      <section>
        <SectionHeader
          icon={ChartLine}
          title="05 — Categorical & Trend Analysis"
          description="Understand category dominance and identify changes in numerical metrics over time."
        />

        <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">

          {/* CATEGORICAL FREQUENCY */}

          <ChartCard
            title="Categorical Frequency Analysis"
            description="Top 10 categories with their frequency and percentage contribution."
            exportData={categoryData}
            fileName={`category-frequency-${selectedCategory || "data"}`}
          >
            {categoricalColumns.length ? (
              <>
                <div className="mb-4">
                  <SelectField
                    label="Category Column"
                    value={selectedCategory}
                    onChange={setSelectedCategory}
                    options={categoricalColumns}
                  />
                </div>

                <ResponsiveContainer width="100%" height={280}>
                  <BarChart
                    data={categoryData}
                    layout="vertical"
                    margin={{
                      left: 10,
                      right: 20,
                      top: 5,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid
                      {...gridProps}
                      horizontal={false}
                    />

                    <XAxis
                      type="number"
                      {...axisProps}
                    />

                    <YAxis
                      type="category"
                      dataKey="name"
                      {...axisProps}
                      width={100}
                    />

                    <ChartTooltip />

                    <Bar
                      dataKey="count"
                      fill="#06b6d4"
                      radius={[0, 5, 5, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[360px] text-xs">
                    <thead className="border-b border-white/10 text-left text-gray-500">
                      <tr>
                        <th className="py-2">Category</th>
                        <th className="py-2">Count</th>
                        <th className="py-2">Percentage</th>
                        <th className="py-2">Cumulative</th>
                      </tr>
                    </thead>

                    <tbody>
                      {categoryData.map((item) => (
                        <tr
                          key={item.name}
                          className="border-b border-white/5 text-gray-300"
                        >
                          <td className="max-w-[120px] truncate py-2">
                            {item.name}
                          </td>

                          <td className="py-2">
                            {item.count}
                          </td>

                          <td className="py-2">
                            {formatNumber(item.percentage)}%
                          </td>

                          <td className="py-2">
                            {formatNumber(item.cumulative)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <EmptyState message="No categorical columns are available." />
            )}
          </ChartCard>

          {/* TREND ANALYSIS */}

          <ChartCard
            title="Trend Analysis"
            description="Track average numerical values across an ordered date or time column."
            exportData={trendData}
            fileName={`trend-${selectedTrendMetric || "data"}`}
          >
            {dateColumns.length &&
            numericColumns.length ? (
              <>
                <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <SelectField
                    label="Date / Time Column"
                    value={selectedDate}
                    onChange={setSelectedDate}
                    options={dateColumns}
                  />

                  <SelectField
                    label="Numerical Metric"
                    value={selectedTrendMetric}
                    onChange={setSelectedTrendMetric}
                    options={numericColumns}
                  />
                </div>

                {trendData.length ? (
                  <>
                    <div className="mb-3 flex flex-wrap gap-3 text-xs">
                      <span className="rounded-lg bg-cyan-500/10 px-3 py-2 text-cyan-300">
                        {trendData.length} time periods
                      </span>

                      <span className="rounded-lg bg-white/5 px-3 py-2 text-gray-300">
                        {trendData[
                          trendData.length - 1
                        ].average >= trendData[0].average
                          ? "Overall upward trend"
                          : "Overall downward trend"}
                      </span>
                    </div>

                    <ResponsiveContainer width="100%" height={280}>
                      <AreaChart data={trendData}>
                        <defs>
                          <linearGradient
                            id="trendFill"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#06b6d4"
                              stopOpacity={0.3}
                            />

                            <stop
                              offset="95%"
                              stopColor="#06b6d4"
                              stopOpacity={0}
                            />
                          </linearGradient>
                        </defs>

                        <CartesianGrid {...gridProps} />

                        <XAxis
                          dataKey="date"
                          {...axisProps}
                          minTickGap={25}
                        />

                        <YAxis {...axisProps} />

                        <ChartTooltip />

                        <Area
                          type="monotone"
                          dataKey="average"
                          stroke="#06b6d4"
                          strokeWidth={2}
                          fill="url(#trendFill)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </>
                ) : (
                  <EmptyState message="No valid date and numerical value combinations were found." />
                )}
              </>
            ) : (
              <EmptyState message="Trend analysis requires a recognizable date/time column and at least one numerical column." />
            )}
          </ChartCard>

        </div>
      </section>

      {/* ==========================================
          FOOTER
      ========================================== */}

      <footer className="flex flex-col justify-between gap-3 border-t border-white/10 pt-5 text-xs text-gray-600 sm:flex-row">
        <p>
          Analyxer X · Exploratory Data Analysis Workspace
        </p>

        <p>
          Analysis based on{" "}
          {totalRows.toLocaleString()} records and{" "}
          {totalColumns.toLocaleString()} columns.
        </p>
      </footer>

    </main>
  );
};

export default Charts2;
