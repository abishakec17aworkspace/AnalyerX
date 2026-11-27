
import React, { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const HistogramChart = ({ data = [] }) => {
  const [selectedColumn, setSelectedColumn] = useState("");

  // Detect numerical columns from dataset rows
  const numericColumns = useMemo(() => {
    if (!Array.isArray(data) || !data.length) return [];

    return Object.keys(data[0]).filter((column) => {
      const values = data
        .map((row) => row[column])
        .filter((value) => value !== null && value !== undefined && value !== "");

      return (
        values.length > 0 &&
        values.filter((value) => Number.isFinite(Number(value))).length /
          values.length >= 0.8
      );
    });
  }, [data]);

  // Set initial column when available
  React.useEffect(() => {
    if (numericColumns.length && !numericColumns.includes(selectedColumn)) {
      setSelectedColumn(numericColumns[0]);
    }
  }, [numericColumns, selectedColumn]);

  // Prepare histogram bins
  const chartData = useMemo(() => {
    if (!selectedColumn || !data.length) return [];

    const values = data
      .map((row) => Number(row[selectedColumn]))
      .filter((value) => Number.isFinite(value));

    if (!values.length) return [];

    const min = Math.min(...values);
    const max = Math.max(...values);

    const binCount = 10;

    // Handle columns where all values are identical
    if (min === max) {
      return [{
        range: min.toLocaleString(),
        count: values.length,
      }];
    }

    const binSize = (max - min) / binCount;

    const bins = Array.from({ length: binCount }, (_, index) => {
      const start = min + index * binSize;
      const end = index === binCount - 1
        ? max
        : min + (index + 1) * binSize;

      return {
        range: `${start.toFixed(1)} - ${end.toFixed(1)}`,
        count: 0,
      };
    });

    values.forEach((value) => {
      let index = Math.floor((value - min) / binSize);

      // Include maximum value in the last bin
      index = Math.min(index, binCount - 1);

      bins[index].count += 1;
    });

    return bins;
  }, [data, selectedColumn]);

  const totalValues = chartData.reduce(
    (sum, item) => sum + item.count,
    0
  );

  return (
    <section className="min-w-0 rounded-2xl border border-white/10 bg-[#111318] p-5">

      {/* Header */}
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">

        <div>
          <h3 className="text-sm font-semibold text-white">
            Histogram Distribution
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            Explore the frequency distribution of numerical values.
          </p>
        </div>

        <select
          value={selectedColumn}
          onChange={(e) => setSelectedColumn(e.target.value)}
          className="rounded-lg border border-white/10 bg-[#0b0d11] px-3 py-2 text-xs text-gray-300 outline-none focus:border-violet-400/50"
        >
          {numericColumns.length === 0 && (
            <option value="">No numerical columns</option>
          )}

          {numericColumns.map((column) => (
            <option key={column} value={column}>
              {column}
            </option>
          ))}
        </select>

      </div>

      {/* Chart */}
      {chartData.length === 0 ? (
        <div className="flex h-[280px] items-center justify-center text-sm text-gray-500">
          No numerical data available for histogram analysis.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 15, left: -15, bottom: 5 }}
          >

            <CartesianGrid
              stroke="#ffffff10"
              vertical={false}
            />

            <XAxis
              dataKey="range"
              stroke="#737373"
              tick={{ fill: "#a1a1aa", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
              angle={-15}
              textAnchor="end"
              height={55}
            />

            <YAxis
              allowDecimals={false}
              stroke="#737373"
              tick={{ fill: "#a1a1aa", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              cursor={{ fill: "#ffffff08" }}
              contentStyle={{
                backgroundColor: "#181a20",
                border: "1px solid #ffffff15",
                borderRadius: "10px",
                color: "#fff",
                fontSize: "12px",
              }}
              formatter={(value) => [value, "Frequency"]}
              labelFormatter={(label) => `Range: ${label}`}
            />

            <Bar
              dataKey="count"
              name="Frequency"
              fill="#a78bfa"
              radius={[4, 4, 0, 0]}
              maxBarSize={55}
            />

          </BarChart>
        </ResponsiveContainer>
      )}

      {/* Footer */}
      <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-white/5 pt-4">
        <span className="text-xs text-gray-500">
          Selected: <span className="text-violet-300">{selectedColumn || "—"}</span>
        </span>

        <span className="text-xs text-gray-500">
          {totalValues.toLocaleString()} valid values · {chartData.length} bins
        </span>
      </div>

    </section>
  );
};

export default HistogramChart;
