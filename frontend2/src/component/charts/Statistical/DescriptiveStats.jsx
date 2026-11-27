
import React, { useMemo } from "react";

const STATISTICS = [
  { key: "count", label: "Count" },
  { key: "mean", label: "Mean" },
  { key: "std", label: "Std. Deviation" },
  { key: "min", label: "Minimum" },
  { key: "25%", label: "25%" },
  { key: "50%", label: "Median (50%)" },
  { key: "75%", label: "75%" },
  { key: "max", label: "Maximum" },
];

const formatValue = (value) => {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  const number = Number(value);

  if (!Number.isFinite(number)) {
    return String(value);
  }

  return number.toLocaleString("en-US", {
    maximumFractionDigits: 2,
  });
};

const DescriptiveStats = ({ data }) => {
  const rows = useMemo(() => {
    if (!data) return [];

    // Supports Pandas describe().to_dict() format:
    // { column_name: { count, mean, std, min, ... } }
    if (!Array.isArray(data) && typeof data === "object") {
      return Object.entries(data).map(([column, values]) => ({
        column,
        ...values,
      }));
    }

    // Supports an array of column statistics.
    if (Array.isArray(data)) {
      return data.map((item) => ({
        ...item,
        column:
          item.column ??
          item.column_name ??
          item.feature ??
          "Unknown",
      }));
    }

    return [];
  }, [data]);

  const validRows = rows.filter((row) =>
    STATISTICS.some(
      (stat) => row[stat.key] !== undefined && row[stat.key] !== null
    )
  );

  return (
    <section className="rounded-2xl border border-white/10 bg-[#111318] p-5 min-w-0">

      {/* Header */}
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-white">
          Descriptive Statistics
        </h3>

        <p className="mt-1 text-xs text-gray-500">
          Statistical summary of numerical columns in your dataset.
        </p>
      </div>

      {/* Statistics Table */}
      {validRows.length === 0 ? (
        <div className="flex min-h-[220px] items-center justify-center text-sm text-gray-500">
          No descriptive statistics available.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/5">
          <table className="w-full min-w-[850px] text-left text-xs">

            <thead className="bg-[#0b0d11]">
              <tr>
                <th className="sticky left-0 z-10 bg-[#0b0d11] px-4 py-3 font-medium text-gray-400">
                  Column
                </th>

                {STATISTICS.map((stat) => (
                  <th
                    key={stat.key}
                    className="whitespace-nowrap px-4 py-3 text-right font-medium text-gray-400"
                  >
                    {stat.label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {validRows.map((row, index) => (
                <tr
                  key={`${row.column}-${index}`}
                  className="border-t border-white/5 transition-colors hover:bg-white/[0.03]"
                >
                  <td className="sticky left-0 z-10 max-w-[180px] truncate bg-[#111318] px-4 py-3 font-medium text-violet-300">
                    {row.column}
                  </td>

                  {STATISTICS.map((stat) => (
                    <td
                      key={stat.key}
                      className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-gray-300"
                    >
                      {formatValue(row[stat.key])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>

          </table>
        </div>
      )}

      {/* Footer */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-gray-500">
          {validRows.length} numerical columns analyzed
        </p>

        <span className="rounded-lg border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-[10px] text-violet-300">
          Statistical Summary
        </span>
      </div>

    </section>
  );
};

export default DescriptiveStats;
