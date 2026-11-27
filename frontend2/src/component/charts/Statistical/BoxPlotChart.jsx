
import React, { useMemo, useState, useEffect } from "react";

const percentile = (sorted, p) => {
  if (!sorted.length) return 0;

  const index = (sorted.length - 1) * p;
  const lower = Math.floor(index);
  const upper = Math.ceil(index);

  if (lower === upper) return sorted[lower];

  return (
    sorted[lower] +
    (sorted[upper] - sorted[lower]) * (index - lower)
  );
};

const format = (value) =>
  Number(value).toLocaleString("en-US", {
    maximumFractionDigits: 2,
  });

const BoxPlotChart = ({ data = [] }) => {
  const [selectedColumn, setSelectedColumn] = useState("");

  // Detect numerical columns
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

  useEffect(() => {
    if (
      numericColumns.length &&
      !numericColumns.includes(selectedColumn)
    ) {
      setSelectedColumn(numericColumns[0]);
    }
  }, [numericColumns, selectedColumn]);

  // Calculate box plot statistics
  const stats = useMemo(() => {
    if (!selectedColumn || !data.length) return null;

    const values = data
      .map((row) => row[selectedColumn])
      .filter(
        (value) =>
          value !== null &&
          value !== undefined &&
          value !== "" &&
          Number.isFinite(Number(value))
      )
      .map(Number)
      .sort((a, b) => a - b);

    if (!values.length) return null;

    const min = values[0];
    const max = values[values.length - 1];

    const q1 = percentile(values, 0.25);
    const median = percentile(values, 0.5);
    const q3 = percentile(values, 0.75);

    const iqr = q3 - q1;
    const lowerBoundary = q1 - 1.5 * iqr;
    const upperBoundary = q3 + 1.5 * iqr;

    const outliers = values.filter(
      (value) => value < lowerBoundary || value > upperBoundary
    );

    // Actual whiskers end at the most extreme non-outlier values.
    const nonOutliers = values.filter(
      (value) => value >= lowerBoundary && value <= upperBoundary
    );

    return {
      min,
      max,
      q1,
      median,
      q3,
      iqr,
      lowerBoundary,
      upperBoundary,
      lowerWhisker: nonOutliers[0],
      upperWhisker: nonOutliers[nonOutliers.length - 1],
      outliers,
      count: values.length,
    };
  }, [data, selectedColumn]);

  return (
    <section className="min-w-0 rounded-2xl border border-white/10 bg-[#111318] p-5">

      {/* Header */}
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">

        <div>
          <h3 className="text-sm font-semibold text-white">
            Box Plot & Outlier Analysis
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            Explore data spread, quartiles, and potential outliers.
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

      {!stats ? (
        <div className="flex h-[180px] items-center justify-center text-sm text-gray-500">
          No numerical data available.
        </div>
      ) : (
        <>
          {/* Box Plot Visual */}
          <div className="mb-6 rounded-xl border border-white/5 bg-[#0b0d11] p-4">

            <div className="mb-4 flex justify-between text-xs text-gray-500">
              <span>Distribution range</span>
              <span>{stats.count.toLocaleString()} values</span>
            </div>

            <div className="relative h-24">

              {/* Whisker */}
              <div
                className="absolute top-9 h-[2px] bg-gray-400"
                style={{
                  left: "8%",
                  right: "8%",
                }}
              />

              {/* Lower whisker cap */}
              <div className="absolute left-[8%] top-6 h-7 w-[2px] bg-gray-400" />

              {/* Upper whisker cap */}
              <div className="absolute right-[8%] top-6 h-7 w-[2px] bg-gray-400" />

              {/* Box */}
              <div className="absolute left-[30%] right-[30%] top-5 h-9 rounded border border-violet-400 bg-violet-400/20">

                {/* Median */}
                <div className="absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2 bg-cyan-400" />

              </div>

              {/* Outlier indicators */}
              {stats.outliers.length > 0 && (
                <>
                  <div className="absolute left-[3%] top-8 h-2 w-2 rounded-full bg-rose-400" />
                  <div className="absolute right-[3%] top-8 h-2 w-2 rounded-full bg-rose-400" />
                </>
              )}

            </div>

            <div className="flex flex-wrap justify-between gap-2 text-[10px] text-gray-500">
              <span>Min: {format(stats.min)}</span>
              <span>Q1: {format(stats.q1)}</span>
              <span>Median: {format(stats.median)}</span>
              <span>Q3: {format(stats.q3)}</span>
              <span>Max: {format(stats.max)}</span>
            </div>

            <p className="mt-3 text-[10px] text-gray-600">
              Schematic box plot — actual whisker and quartile positions are shown in the statistics below.
            </p>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

            {[
              { label: "Minimum", value: stats.min },
              { label: "Q1", value: stats.q1 },
              { label: "Median", value: stats.median },
              { label: "Q3", value: stats.q3 },
              { label: "Maximum", value: stats.max },
              { label: "IQR", value: stats.iqr },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-white/5 bg-[#0b0d11] p-3"
              >
                <p className="text-xs text-gray-500">
                  {item.label}
                </p>

                <p className="mt-2 text-lg font-semibold text-white">
                  {format(item.value)}
                </p>
              </div>
            ))}

          </div>

          {/* Outlier Summary */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/10 bg-rose-400/5 p-4">

            <div>
              <p className="text-xs text-gray-400">
                Detected Outliers
              </p>

              <p className="mt-1 text-2xl font-semibold text-rose-400">
                {stats.outliers.length}
              </p>
            </div>

            <div className="text-right">
              <p className="text-xs text-gray-500">
                Outlier Percentage
              </p>

              <p className="mt-1 text-sm font-medium text-white">
                {((stats.outliers.length / stats.count) * 100).toFixed(2)}%
              </p>
            </div>

          </div>

          {/* Boundaries */}
          <div className="mt-4 text-xs text-gray-500">
            <p>
              Lower boundary:{" "}
              <span className="text-gray-300">
                {format(stats.lowerBoundary)}
              </span>
            </p>

            <p className="mt-1">
              Upper boundary:{" "}
              <span className="text-gray-300">
                {format(stats.upperBoundary)}
              </span>
            </p>

            <p className="mt-2 text-[10px]">
              Outliers are identified using the 1.5 × IQR rule.
            </p>
          </div>
        </>
      )}

    </section>
  );
};

export default BoxPlotChart;
