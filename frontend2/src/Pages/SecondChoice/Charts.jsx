
import React, { useEffect, useMemo, useRef, useState } from "react";
import { toPng, toJpeg, toSvg } from "html-to-image";
import jsPDF from "jspdf";

import {
  Download,
  ChevronDown,
  Database,
  ChartNoAxesColumn,
  Activity,
  ChartPie,
  AlertCircle,
  BarChart3,
  RefreshCw,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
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
} from "recharts";

// IMPORTANT:
// Adjust this path if your Charts.jsx is located elsewhere.
import { useDataset } from "../../context/DatasetContext";
import Charts2 from "../../component/Charts2";

// =====================================================
// 1. CONSTANTS
// =====================================================

const COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#ec4899",
  "#14b8a6",
];

const TOOLTIP_STYLE = {
  backgroundColor: "#191b22",
  border: "1px solid #333640",
  borderRadius: "10px",
  color: "#ffffff",
  fontSize: 12,
};

const GRID_STYLE = {
  stroke: "#292d36",
  strokeDasharray: "3 3",
};

const AXIS_STYLE = {
  stroke: "#737987",
  fontSize: 11,
  tickLine: false,
};

// =====================================================
// 2. HELPER FUNCTIONS
// =====================================================

const toNumber = (value) => {
  if (
    value === null ||
    value === undefined ||
    String(value).trim() === ""
  ) {
    return null;
  }

  const cleanedValue =
    typeof value === "string"
      ? value.replace(/,/g, "").trim()
      : value;

  const number = Number(cleanedValue);

  return Number.isFinite(number) ? number : null;
};

const getNumericValues = (rows, column) => {
  return rows
    .map((row) => toNumber(row[column]))
    .filter((value) => value !== null);
};

const downloadFile = (data, filename) => {
  const link = document.createElement("a");

  link.href = data;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const getSafeFilename = (title) => {
  return title
    .replace(/[^a-z0-9]/gi, "_")
    .toLowerCase();
};

// =====================================================
// 3. CHART EXPORT FUNCTIONS
// =====================================================

const downloadSingleChart = async (
  chartElement,
  chartTitle,
  format
) => {
  if (!chartElement) return;

  const options = {
    backgroundColor: "#111318",
    pixelRatio: 2,
    filter: (node) => !node?.dataset?.exportIgnore,
  };

  const filename = getSafeFilename(chartTitle);

  let image;

  switch (format) {
    case "PNG":
      image = await toPng(chartElement, options);
      downloadFile(image, `${filename}.png`);
      break;

    case "JPG":
      image = await toJpeg(chartElement, {
        ...options,
        quality: 0.95,
      });
      downloadFile(image, `${filename}.jpg`);
      break;

    case "SVG":
      image = await toSvg(chartElement, options);
      downloadFile(image, `${filename}.svg`);
      break;

    case "PDF": {
      image = await toPng(chartElement, options);

      const pdf = new jsPDF("l", "mm", "a4");

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const properties = pdf.getImageProperties(image);
      const margin = 10;

      const scale = Math.min(
        (pageWidth - margin * 2) / properties.width,
        (pageHeight - margin * 2) / properties.height
      );

      const width = properties.width * scale;
      const height = properties.height * scale;

      pdf.addImage(
        image,
        "PNG",
        (pageWidth - width) / 2,
        (pageHeight - height) / 2,
        width,
        height
      );

      pdf.save(`${filename}.pdf`);
      break;
    }

    default:
      throw new Error(`Unsupported format: ${format}`);
  }
};

const downloadAllCharts = async () => {
  try {
    const chartElements = document.querySelectorAll(
      ".export-chart-card"
    );

    if (!chartElements.length) {
      alert("No charts available to download.");
      return;
    }

    const pdf = new jsPDF("p", "mm", "a4");

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    const margin = 10;

    for (let i = 0; i < chartElements.length; i++) {
      const image = await toPng(chartElements[i], {
        backgroundColor: "#111318",
        pixelRatio: 2,
        filter: (node) => !node?.dataset?.exportIgnore,
      });

      const properties = pdf.getImageProperties(image);

      const imageWidth = pdfWidth - margin * 2;

      const imageHeight =
        (properties.height * imageWidth) / properties.width;

      if (i > 0) {
        pdf.addPage();
      }

      const scale = Math.min(
        imageWidth / properties.width,
        (pdfHeight - margin * 2) / properties.height
      );

      pdf.addImage(
        image,
        "PNG",
        margin,
        margin,
        properties.width * scale,
        properties.height * scale
      );
    }

    pdf.save("AnalyxerX_Charts_Report.pdf");
  } catch (error) {
    console.error("Chart download failed:", error);
    alert("Unable to download charts. Please try again.");
  }
};

// =====================================================
// 4. DATA ANALYSIS FUNCTIONS
// =====================================================

const calculatePercentile = (sortedValues, percentile) => {
  if (!sortedValues.length) return null;

  const index = (sortedValues.length - 1) * percentile;

  const lower = Math.floor(index);
  const upper = Math.ceil(index);

  if (lower === upper) {
    return sortedValues[lower];
  }

  return (
    sortedValues[lower] +
    (sortedValues[upper] - sortedValues[lower]) *
      (index - lower)
  );
};

const calculateNumericalStatistics = (values) => {
  if (!values.length) return null;

  const sorted = [...values].sort((a, b) => a - b);

  const sum = values.reduce(
    (total, value) => total + value,
    0
  );

  return {
    count: values.length,
    min: sorted[0],
    q1: calculatePercentile(sorted, 0.25),
    median: calculatePercentile(sorted, 0.5),
    q3: calculatePercentile(sorted, 0.75),
    max: sorted[sorted.length - 1],
    mean: sum / values.length,
  };
};

const createHistogram = (values, binCount = 10) => {
  if (!values.length) return [];

  const min = Math.min(...values);
  const max = Math.max(...values);

  if (min === max) {
    return [
      {
        range: String(min),
        count: values.length,
      },
    ];
  }

  const binSize = (max - min) / binCount;

  const bins = Array.from(
    { length: binCount },
    (_, index) => {
      const start = min + index * binSize;

      const end =
        index === binCount - 1
          ? max
          : start + binSize;

      return {
        range: `${start.toFixed(1)} - ${end.toFixed(1)}`,
        count: 0,
      };
    }
  );

  values.forEach((value) => {
    let index = Math.floor((value - min) / binSize);

    index = Math.min(index, binCount - 1);

    bins[index].count += 1;
  });

  return bins;
};

const getCategoryCounts = (rows, column) => {
  const counts = {};

  rows.forEach((row) => {
    const value = row[column];

    if (
      value !== null &&
      value !== undefined &&
      String(value).trim() !== ""
    ) {
      const key = String(value);

      counts[key] = (counts[key] || 0) + 1;
    }
  });

  return Object.entries(counts)
    .map(([name, count]) => ({
      name,
      count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
};

const getCorrelation = (rows, columnA, columnB) => {
  const pairs = rows
    .map((row) => ({
      x: toNumber(row[columnA]),
      y: toNumber(row[columnB]),
    }))
    .filter(
      (pair) => pair.x !== null && pair.y !== null
    );

  if (pairs.length < 2) return null;

  const meanX =
    pairs.reduce((sum, pair) => sum + pair.x, 0) /
    pairs.length;

  const meanY =
    pairs.reduce((sum, pair) => sum + pair.y, 0) /
    pairs.length;

  const numerator = pairs.reduce(
    (sum, pair) =>
      sum +
      (pair.x - meanX) * (pair.y - meanY),
    0
  );

  const denominatorX = Math.sqrt(
    pairs.reduce(
      (sum, pair) => sum + (pair.x - meanX) ** 2,
      0
    )
  );

  const denominatorY = Math.sqrt(
    pairs.reduce(
      (sum, pair) => sum + (pair.y - meanY) ** 2,
      0
    )
  );

  if (!denominatorX || !denominatorY) {
    return null;
  }

  return numerator / (denominatorX * denominatorY);
};

const getBoxStatistics = (values) => {
  if (!values.length) return null;

  const sorted = [...values].sort((a, b) => a - b);

  const min = sorted[0];
  const max = sorted[sorted.length - 1];

  const q1 = calculatePercentile(sorted, 0.25);
  const median = calculatePercentile(sorted, 0.5);
  const q3 = calculatePercentile(sorted, 0.75);

  const iqr = q3 - q1;

  const lowerFence = q1 - 1.5 * iqr;
  const upperFence = q3 + 1.5 * iqr;

  const outliers = sorted.filter(
    (value) => value < lowerFence || value > upperFence
  );

  return {
    min,
    q1,
    median,
    q3,
    max,
    iqr,
    outliers,
    outlierCount: outliers.length,
  };
};

const formatNumber = (value) => {
  if (!Number.isFinite(Number(value))) return "N/A";

  return Number(value).toLocaleString(undefined, {
    maximumFractionDigits: 3,
  });
};

// =====================================================
// 5. REUSABLE UI COMPONENTS
// =====================================================

const SummaryCard = ({
  title,
  value,
  icon: Icon,
  color,
  description,
}) => {
  return (
    <div className="min-w-0 rounded-2xl border border-white/10 bg-[#111318] p-5 transition hover:border-white/20">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-gray-400">
          {title}
        </p>

        <div className={`rounded-xl p-2.5 ${color}`}>
          <Icon size={19} />
        </div>
      </div>

      <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white">
        {value}
      </h2>

      <p className="mt-2 text-xs text-gray-500">
        {description}
      </p>
    </div>
  );
};

const ChartCard = ({
  title,
  description,
  children,
  className = "",
}) => {
  const chartRef = useRef(null);

  const [format, setFormat] = useState("PNG");
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (downloading) return;

    setDownloading(true);

    try {
      await downloadSingleChart(
        chartRef.current,
        title,
        format
      );
    } catch (error) {
      console.error(error);
      alert("Unable to export chart. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section
      ref={chartRef}
      className={`export-chart-card min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-[#111318] p-5 transition hover:border-white/20 sm:p-6 ${className}`}
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-white sm:text-lg">
            {title}
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-gray-500 sm:text-sm">
            {description}
          </p>
        </div>

        <div
          data-export-ignore="true"
          className="flex shrink-0 items-center gap-2"
        >
          <div className="relative">
            <select
              value={format}
              onChange={(event) =>
                setFormat(event.target.value)
              }
              aria-label={`Export format for ${title}`}
              className="appearance-none rounded-lg border border-white/10 bg-[#191b22] px-3 py-2 pr-8 text-xs text-gray-300 outline-none transition focus:border-violet-500"
            >
              <option value="PNG">PNG</option>
              <option value="JPG">JPG</option>
              <option value="SVG">SVG</option>
              <option value="PDF">PDF</option>
            </select>

            <ChevronDown
              size={13}
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500"
            />
          </div>

          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="flex items-center gap-2 rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-xs font-medium text-violet-300 transition hover:bg-violet-500/20 disabled:opacity-50"
          >
            <Download size={14} />
            {downloading ? "Exporting..." : "Download"}
          </button>
        </div>
      </div>

      <div className="mt-6 min-w-0">
        {children}
      </div>
    </section>
  );
};

const SelectField = ({
  label,
  value,
  onChange,
  options,
}) => {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label className="text-xs font-medium text-gray-400">
        {label}
      </label>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full min-w-0 rounded-xl border border-white/10 bg-[#191b22] px-4 py-3 text-sm text-gray-200 outline-none transition focus:border-violet-500 sm:max-w-xs"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
};

const EmptyChart = ({ message }) => {
  return (
    <div className="flex h-72 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.01] px-4 text-center">
      <ChartNoAxesColumn
        size={32}
        className="mb-3 text-gray-600"
      />

      <p className="text-sm text-gray-400">
        {message}
      </p>
    </div>
  );
};

const ChartTooltip = () => null;

// =====================================================
// 6. MAIN CHARTS COMPONENT
// =====================================================

const Charts = () => {

  // -------------------------------------
  // GET DATASET FROM CONTEXT
  // -------------------------------------

  const { datasetResponse } = useDataset();

  const data = datasetResponse;
  const overview = data?.overview;

  const rows = Array.isArray(overview?.complete_data)
    ? overview.complete_data
    : [];

  const datasetSize = overview?.dataset_size || {};
  const missingValues = overview?.missing_values || {};
  const duplicates = overview?.duplicates || {};

  const columnInformation =
    overview?.column_information || [];

  // -------------------------------------
  // DATASET COLUMNS
  // -------------------------------------

  const allColumns = useMemo(() => {
    return rows.length > 0 ? Object.keys(rows[0]) : [];
  }, [rows]);

  // -------------------------------------
  // NUMERICAL COLUMNS
  // -------------------------------------

  const numericColumns = useMemo(() => {
    return allColumns.filter((column) => {
      const values = getNumericValues(rows, column);

      const nonEmptyValues = rows.filter(
        (row) =>
          row[column] !== null &&
          row[column] !== undefined &&
          String(row[column]).trim() !== ""
      );

      return (
        nonEmptyValues.length > 0 &&
        values.length / nonEmptyValues.length >= 0.8
      );
    });
  }, [rows, allColumns]);

  // -------------------------------------
  // CATEGORICAL COLUMNS
  // -------------------------------------

  const categoricalColumns = useMemo(() => {
    return allColumns.filter(
      (column) => !numericColumns.includes(column)
    );
  }, [allColumns, numericColumns]);

  // -------------------------------------
  // SELECTOR STATES
  // -------------------------------------

  const [selectedColumn, setSelectedColumn] = useState("");
  const [xColumn, setXColumn] = useState("");
  const [yColumn, setYColumn] = useState("");
  const [categoryColumn, setCategoryColumn] = useState("");

  // Set default selections and update when dataset changes.
  useEffect(() => {
    setSelectedColumn(numericColumns[0] || "");
    setXColumn(numericColumns[0] || "");
    setYColumn(numericColumns[1] || numericColumns[0] || "");
    setCategoryColumn(categoricalColumns[0] || "");
  }, [numericColumns, categoricalColumns]);

  // -------------------------------------
  // MISSING VALUES
  // -------------------------------------

  const missingChartData = useMemo(() => {
    return Object.entries(missingValues?.column_wise || {})
      .map(([column, count]) => ({
        column,
        missing: Number(count),
      }))
      .filter((item) => Number.isFinite(item.missing));
  }, [missingValues]);

  // -------------------------------------
  // DATA TYPE DISTRIBUTION
  // -------------------------------------

  const dataTypeChartData = useMemo(() => {
    const counts = {};

    columnInformation.forEach((column) => {
      const type =
        column?.datatype ||
        column?.data_type ||
        column?.dtype ||
        "Unknown";

      counts[type] = (counts[type] || 0) + 1;
    });

    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
    }));
  }, [columnInformation]);

  // -------------------------------------
  // NUMERICAL STATISTICS
  // -------------------------------------

  const selectedValues = useMemo(() => {
    if (!selectedColumn) return [];

    return getNumericValues(rows, selectedColumn);
  }, [rows, selectedColumn]);

  const selectedStats = useMemo(() => {
    return calculateNumericalStatistics(selectedValues);
  }, [selectedValues]);

  const statisticalChartData = selectedStats
    ? [
        { statistic: "Minimum", value: selectedStats.min },
        { statistic: "Q1", value: selectedStats.q1 },
        { statistic: "Median", value: selectedStats.median },
        { statistic: "Q3", value: selectedStats.q3 },
        { statistic: "Maximum", value: selectedStats.max },
      ]
    : [];

  // -------------------------------------
  // HISTOGRAM
  // -------------------------------------

  const histogramData = useMemo(() => {
    return createHistogram(selectedValues, 10);
  }, [selectedValues]);

  // -------------------------------------
  // SCATTER PLOT
  // -------------------------------------

  const scatterData = useMemo(() => {
    if (!xColumn || !yColumn) return [];

    return rows
      .map((row) => ({
        x: toNumber(row[xColumn]),
        y: toNumber(row[yColumn]),
      }))
      .filter(
        (point) => point.x !== null && point.y !== null
      );
  }, [rows, xColumn, yColumn]);

  // -------------------------------------
  // CATEGORICAL FREQUENCY
  // -------------------------------------

  const categoryData = useMemo(() => {
    if (!categoryColumn) return [];

    return getCategoryCounts(rows, categoryColumn);
  }, [rows, categoryColumn]);

  // -------------------------------------
  // CORRELATION
  // -------------------------------------

  const correlationData = useMemo(() => {
    return numericColumns.map((columnA) => ({
      column: columnA,
      values: numericColumns.map((columnB) =>
        getCorrelation(rows, columnA, columnB)
      ),
    }));
  }, [rows, numericColumns]);

  // -------------------------------------
  // BOX PLOT
  // -------------------------------------

  const boxStatistics = useMemo(() => {
    return getBoxStatistics(selectedValues);
  }, [selectedValues]);

  // -------------------------------------
  // DATASET QUALITY
  // -------------------------------------

  const missingPercentage = Number(
    missingValues?.percentage || 0
  );

  const duplicatePercentage = Number(
    duplicates?.percentage || 0
  );

  // -------------------------------------
  // EMPTY DATASET
  // -------------------------------------

  if (!overview || rows.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090a0d] p-6 text-white">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111318] p-8 text-center">
          <AlertCircle
            size={38}
            className="mx-auto mb-4 text-amber-400"
          />

          <h1 className="text-xl font-semibold">
            No Dataset Found
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Upload a CSV dataset to view its visualizations.
          </p>
        </div>
      </div>
    );
  }

  // =====================================================
  // 7. DASHBOARD UI
  // =====================================================

  return (
    <main className="min-h-screen w-full bg-[#090a0d] p-4 text-white sm:p-6 lg:p-8">

      <div className="mx-auto max-w-[1800px] space-y-6">

        {/* -------------------------------------
            PAGE HEADER
        ------------------------------------- */}

        <header className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">

          <div>
            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-violet-500/20 bg-violet-500/10 p-3">
                <BarChart3
                  size={25}
                  className="text-violet-400"
                />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Data Visualization
                </h1>

                <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                  Explore patterns, distributions and relationships
                  in your dataset.
                </p>
              </div>
            </div>

            <div className="mt-4 inline-flex max-w-full items-center gap-2 rounded-lg border border-white/10 bg-[#111318] px-3 py-2">
              <Database
                size={14}
                className="shrink-0 text-violet-400"
              />

              <span className="truncate text-xs text-gray-400">
                {data?.filename || "Uploaded Dataset"}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#111318] px-5 py-4">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-500">
              Dataset Dimensions
            </p>

            <p className="mt-2 text-lg font-semibold text-white">
              {(datasetSize.total_rows ?? rows.length).toLocaleString()}
              <span className="mx-2 text-gray-600">×</span>
              {datasetSize.total_columns ?? allColumns.length}
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Rows × Columns
            </p>
          </div>
        </header>

        {/* -------------------------------------
            SUMMARY CARDS
        ------------------------------------- */}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <SummaryCard
            title="Total Rows"
            value={(
              datasetSize.total_rows ?? rows.length
            ).toLocaleString()}
            icon={Database}
            color="bg-blue-500/10 text-blue-400"
            description="Total records in dataset"
          />

          <SummaryCard
            title="Total Columns"
            value={datasetSize.total_columns ?? allColumns.length}
            icon={ChartNoAxesColumn}
            color="bg-cyan-500/10 text-cyan-400"
            description="Available dataset attributes"
          />

          <SummaryCard
            title="Missing Values"
            value={Number(missingValues?.total ?? 0).toLocaleString()}
            icon={Activity}
            color="bg-rose-500/10 text-rose-400"
            description={`${missingPercentage}% of total cells`}
          />

          <SummaryCard
            title="Duplicate Rows"
            value={Number(duplicates?.count ?? 0).toLocaleString()}
            icon={RefreshCw}
            color="bg-amber-500/10 text-amber-400"
            description={`${duplicatePercentage}% duplicate records`}
          />

        </section>

        {/* -------------------------------------
            ROW 1: MISSING + DATA TYPES
        ------------------------------------- */}

        <section className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">

          <ChartCard
            title="Missing Values Analysis"
            description="Missing values across dataset columns."
          >
            {missingChartData.some((item) => item.missing > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={missingChartData}
                  margin={{ top: 10, right: 10, left: -15, bottom: 15 }}
                >
                  <CartesianGrid {...GRID_STYLE} />

                  <XAxis
                    dataKey="column"
                    {...AXIS_STYLE}
                    angle={-25}
                    textAnchor="end"
                    interval={0}
                    height={75}
                  />

                  <YAxis
                    {...AXIS_STYLE}
                    allowDecimals={false}
                  />

                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />

                  <Bar
                    dataKey="missing"
                    name="Missing Values"
                    fill="#f43f5e"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={45}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="No missing values found." />
            )}
          </ChartCard>

          <ChartCard
            title="Column Data Type Distribution"
            description="Distribution of different column data types."
          >
            {dataTypeChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={dataTypeChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    innerRadius={55}
                    paddingAngle={3}
                  >
                    {dataTypeChartData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                        stroke="#111318"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>

                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend
                    wrapperStyle={{ fontSize: 11 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="No column type information available." />
            )}
          </ChartCard>

        </section>

        {/* -------------------------------------
            NUMERICAL STATISTICS
        ------------------------------------- */}

        <ChartCard
          title="Numerical Statistical Analysis"
          description="Compare minimum, quartiles, median and maximum values."
        >
          {numericColumns.length > 0 ? (
            <>
              <div className="mb-6">
                <SelectField
                  label="Select Numerical Column"
                  value={selectedColumn}
                  onChange={setSelectedColumn}
                  options={numericColumns}
                />
              </div>

              {selectedStats && (
                <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
                  {[
                    ["Count", selectedStats.count],
                    ["Mean", selectedStats.mean],
                    ["Minimum", selectedStats.min],
                    ["Q1 (25%)", selectedStats.q1],
                    ["Median", selectedStats.median],
                    ["Q3 (75%)", selectedStats.q3],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="min-w-0 rounded-xl border border-white/10 bg-[#191b22] p-4"
                    >
                      <p className="text-xs text-gray-500">
                        {label}
                      </p>

                      <p className="mt-2 truncate text-lg font-semibold text-white">
                        {formatNumber(value)}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {statisticalChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={statisticalChartData}>
                    <CartesianGrid {...GRID_STYLE} />

                    <XAxis
                      dataKey="statistic"
                      {...AXIS_STYLE}
                    />

                    <YAxis {...AXIS_STYLE} />

                    <Tooltip contentStyle={TOOLTIP_STYLE} />

                    <Bar
                      dataKey="value"
                      name={selectedColumn}
                      fill="#8b5cf6"
                      radius={[5, 5, 0, 0]}
                      maxBarSize={65}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart message="Could not calculate statistics." />
              )}
            </>
          ) : (
            <EmptyChart message="No numerical columns detected." />
          )}
        </ChartCard>

        {/* -------------------------------------
            ROW 2: HISTOGRAM + SCATTER
        ------------------------------------- */}

        <section className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">

          {/* HISTOGRAM */}

          <ChartCard
            title="Numerical Distribution"
            description="Understand the frequency distribution of numerical values."
          >
            {numericColumns.length > 0 ? (
              <>
                <div className="mb-5">
                  <SelectField
                    label="Select Numerical Column"
                    value={selectedColumn}
                    onChange={setSelectedColumn}
                    options={numericColumns}
                  />
                </div>

                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={histogramData}>
                    <CartesianGrid {...GRID_STYLE} />

                    <XAxis
                      dataKey="range"
                      {...AXIS_STYLE}
                      angle={-25}
                      textAnchor="end"
                      height={70}
                    />

                    <YAxis
                      {...AXIS_STYLE}
                      allowDecimals={false}
                    />

                    <Tooltip contentStyle={TOOLTIP_STYLE} />

                    <Bar
                      dataKey="count"
                      name="Frequency"
                      fill="#8b5cf6"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </>
            ) : (
              <EmptyChart message="No numerical columns available." />
            )}
          </ChartCard>

          {/* SCATTER PLOT */}

          <ChartCard
            title="Numerical Relationship Analysis"
            description="Compare two numerical columns to identify possible relationships."
          >
            {numericColumns.length > 0 ? (
              <>
                <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <SelectField
                    label="X Axis"
                    value={xColumn}
                    onChange={setXColumn}
                    options={numericColumns}
                  />

                  <SelectField
                    label="Y Axis"
                    value={yColumn}
                    onChange={setYColumn}
                    options={numericColumns}
                  />
                </div>

                {scatterData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <ScatterChart>
                      <CartesianGrid {...GRID_STYLE} />

                      <XAxis
                        type="number"
                        dataKey="x"
                        name={xColumn}
                        {...AXIS_STYLE}
                      />

                      <YAxis
                        type="number"
                        dataKey="y"
                        name={yColumn}
                        {...AXIS_STYLE}
                      />

                      <Tooltip
                        cursor={{ strokeDasharray: "3 3" }}
                        contentStyle={TOOLTIP_STYLE}
                      />

                      <Scatter
                        name={`${xColumn} vs ${yColumn}`}
                        data={scatterData}
                        fill="#06b6d4"
                      />
                    </ScatterChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyChart message="No valid numerical pairs found." />
                )}
              </>
            ) : (
              <EmptyChart message="No numerical columns detected." />
            )}
          </ChartCard>

        </section>

        {/* -------------------------------------
            CATEGORICAL FREQUENCY
        ------------------------------------- */}

        <ChartCard
          title="Categorical Frequency Analysis"
          description="Explore the ten most frequent values in a categorical column."
        >
          {categoricalColumns.length > 0 ? (
            <>
              <div className="mb-5">
                <SelectField
                  label="Select Categorical Column"
                  value={categoryColumn}
                  onChange={setCategoryColumn}
                  options={categoricalColumns}
                />
              </div>

              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={categoryData}>
                    <CartesianGrid {...GRID_STYLE} />

                    <XAxis
                      dataKey="name"
                      {...AXIS_STYLE}
                      angle={-25}
                      textAnchor="end"
                      height={75}
                      interval={0}
                    />

                    <YAxis
                      {...AXIS_STYLE}
                      allowDecimals={false}
                    />

                    <Tooltip contentStyle={TOOLTIP_STYLE} />

                    <Bar
                      dataKey="count"
                      name="Frequency"
                      fill="#10b981"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart message="No category values available." />
              )}
            </>
          ) : (
            <EmptyChart message="No categorical columns detected." />
          )}
        </ChartCard>

        {/* -------------------------------------
            CORRELATION HEATMAP
        ------------------------------------- */}

        <ChartCard
          title="Correlation Heatmap"
          description="Explore positive and negative relationships between numerical columns."
        >
          {numericColumns.length > 0 ? (
            <div className="custom-scrollbar overflow-x-auto">
              <table className="w-full min-w-max border-collapse text-center text-xs">
                <thead>
                  <tr className="bg-[#191b22]">
                    <th className="sticky left-0 z-10 border border-white/10 bg-[#191b22] p-4 text-left font-semibold text-gray-400">
                      Column
                    </th>

                    {numericColumns.map((column) => (
                      <th
                        key={column}
                        className="border border-white/10 p-4 font-semibold text-gray-400"
                      >
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {correlationData.map((row) => (
                    <tr key={row.column}>
                      <th className="sticky left-0 z-10 border border-white/10 bg-[#191b22] p-4 text-left font-medium text-gray-300">
                        {row.column}
                      </th>

                      {row.values.map((value, index) => {
                        const intensity =
                          value === null
                            ? 0
                            : Math.abs(value);

                        const background =
                          value === null
                            ? "#202127"
                            : value >= 0
                              ? `rgba(16, 185, 129, ${0.12 + intensity * 0.65})`
                              : `rgba(239, 68, 68, ${0.12 + intensity * 0.65})`;

                        return (
                          <td
                            key={`${row.column}-${numericColumns[index]}`}
                            className="border border-white/10 p-4 font-semibold text-white"
                            style={{ backgroundColor: background }}
                          >
                            {value === null
                              ? "N/A"
                              : value.toFixed(2)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyChart message="No numerical columns available for correlation analysis." />
          )}

          <div className="mt-5 flex flex-wrap gap-5 text-xs text-gray-400">
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-emerald-500" />
              Positive correlation
            </span>

            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-red-500" />
              Negative correlation
            </span>

            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-gray-600" />
              Not available
            </span>
          </div>
        </ChartCard>

        {/* -------------------------------------
            BOX PLOT & OUTLIER ANALYSIS
        ------------------------------------- */}

        <ChartCard
          title="Box Plot & Outlier Analysis"
          description="Understand the spread of numerical data, quartiles and potential outliers."
        >
          {boxStatistics ? (
            <>
              <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
                {[
                  ["Minimum", boxStatistics.min],
                  ["Q1", boxStatistics.q1],
                  ["Median", boxStatistics.median],
                  ["Q3", boxStatistics.q3],
                  ["Maximum", boxStatistics.max],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-white/10 bg-[#191b22] p-4"
                  >
                    <p className="text-xs text-gray-500">
                      {label}
                    </p>

                    <p className="mt-2 text-lg font-semibold text-white">
                      {formatNumber(value)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-white/10 bg-[#191b22] p-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs text-gray-500">
                      Selected column
                    </p>

                    <h3 className="mt-1 font-semibold text-white">
                      {selectedColumn}
                    </h3>
                  </div>

                  <p className="text-sm text-orange-400">
                    Potential outliers: {boxStatistics.outlierCount}
                  </p>
                </div>

                <div className="mt-8">
                  <div className="mb-3 flex justify-between text-xs text-gray-500">
                    <span>Min: {formatNumber(boxStatistics.min)}</span>
                    <span>Max: {formatNumber(boxStatistics.max)}</span>
                  </div>

                  <div className="relative flex h-12 items-center">
                    <div className="absolute left-0 right-0 h-0.5 bg-gray-700" />

                    <div
                      className="absolute h-7 rounded border-2 border-violet-400 bg-violet-500/20"
                      style={{
                        left: `${
                          boxStatistics.max === boxStatistics.min
                            ? 50
                            : ((boxStatistics.q1 - boxStatistics.min) /
                                (boxStatistics.max - boxStatistics.min)) *
                              100
                        }%`,
                        width: `${
                          boxStatistics.max === boxStatistics.min
                            ? 0
                            : ((boxStatistics.q3 - boxStatistics.q1) /
                                (boxStatistics.max - boxStatistics.min)) *
                              100
                        }%`,
                      }}
                    />

                    <div
                      className="absolute h-10 w-0.5 bg-cyan-400"
                      style={{
                        left: `${
                          boxStatistics.max === boxStatistics.min
                            ? 50
                            : ((boxStatistics.median - boxStatistics.min) /
                                (boxStatistics.max - boxStatistics.min)) *
                              100
                        }%`,
                      }}
                    />

                    <div className="absolute left-0 h-4 w-0.5 bg-gray-300" />
                    <div className="absolute right-0 h-4 w-0.5 bg-gray-300" />
                  </div>

                  <div className="mt-5 flex flex-wrap gap-5 text-xs text-gray-400">
                    <span className="flex items-center gap-2">
                      <span className="h-3 w-3 border border-violet-400 bg-violet-500/40" />
                      Interquartile range
                    </span>

                    <span className="flex items-center gap-2">
                      <span className="h-4 w-1 bg-cyan-400" />
                      Median
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-[#191b22] p-5">
                  <p className="text-xs text-gray-500">
                    Interquartile Range (IQR)
                  </p>

                  <p className="mt-2 text-2xl font-semibold text-violet-400">
                    {formatNumber(boxStatistics.iqr)}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#191b22] p-5">
                  <p className="text-xs text-gray-500">
                    Potential Outlier Count
                  </p>

                  <p className="mt-2 text-2xl font-semibold text-orange-400">
                    {boxStatistics.outlierCount}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs text-gray-500">
                Outliers are identified using the 1.5 × IQR
                rule. These values may be unusual, but are not
                necessarily errors.
              </p>
            </>
          ) : (
            <EmptyChart message="No numerical data available for box plot analysis." />
          )}
        </ChartCard>

        {/* -------------------------------------
            DATASET QUALITY
        ------------------------------------- */}

        <ChartCard
          title="Dataset Quality Information"
          description="Review the overall quality of your uploaded dataset."
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

            {/* MISSING VALUES */}

            <div className="rounded-xl border border-white/10 bg-[#191b22] p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-400">
                  Missing Values Percentage
                </p>

                <Activity className="text-rose-400" size={19} />
              </div>

              <h2 className="mt-4 text-3xl font-semibold text-rose-400">
                {missingPercentage}%
              </h2>

              <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#292d36]">
                <div
                  className="h-full rounded-full bg-rose-500 transition-all"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, missingPercentage)
                    )}%`,
                  }}
                />
              </div>
            </div>

            {/* DUPLICATES */}

            <div className="rounded-xl border border-white/10 bg-[#191b22] p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-400">
                  Duplicate Rows Percentage
                </p>

                <RefreshCw className="text-amber-400" size={19} />
              </div>

              <h2 className="mt-4 text-3xl font-semibold text-amber-400">
                {duplicatePercentage}%
              </h2>

              <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#292d36]">
                <div
                  className="h-full rounded-full bg-amber-500 transition-all"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, duplicatePercentage)
                    )}%`,
                  }}
                />
              </div>
            </div>

          </div>
        </ChartCard>

        {/* -------------------------------------
            FOOTER
        ------------------------------------- */}

        <footer className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row">

          <p className="text-xs text-gray-500">
            Analyxer X · Dataset Visualization Dashboard
          </p>

          <button
            onClick={downloadAllCharts}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-violet-500/30 bg-violet-500/10 px-5 py-3 text-sm font-medium text-violet-300 transition hover:bg-violet-500/20 sm:w-auto"
          >
            <Download size={17} />
            Download All Charts
          </button>

        </footer>

      </div>

      <Charts2/>
    </main>
  );
};

export default Charts;
