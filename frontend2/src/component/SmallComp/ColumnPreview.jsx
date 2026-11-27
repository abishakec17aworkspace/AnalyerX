import React from "react";
import { Brush, ArrowUpRight } from "lucide-react";
import { useDataset } from "../../context/DatasetContext";

const ColumnPreview = ({ onNavigateCleaning }) => {
  // Get dataset response from Context
  const { datasetResponse } = useDataset();

  // Get overview data
  const overview = datasetResponse?.overview;

  // Get column information
  const columns = overview?.column_information || [];

  // Check whether dataset is available
  const hasData = Array.isArray(columns) && columns.length > 0;

  return (
    <section className="rounded-2xl border border-white/10 bg-[#111318] p-5">

      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

        <div>
          <h2 className="text-sm font-semibold text-white">
            Column Preview
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Inspect your dataset columns
          </p>
        </div>

        <button
          onClick={onNavigateCleaning}
          className="flex items-center gap-2 rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-xs font-medium text-violet-400 transition hover:bg-violet-500/20"
        >
          <Brush size={14} />
          Clean Column
          <ArrowUpRight size={14} />
        </button>

      </div>

      {/* Column Table */}
      {hasData ? (

        <div className="overflow-x-auto">

          <table className="w-full min-w-[650px] text-left text-xs">

            <thead>
              <tr className="border-b border-white/10 text-gray-400">

                <th className="px-3 py-3 font-medium">
                  Column Name
                </th>

                <th className="px-3 py-3 font-medium">
                  Data Type
                </th>

                <th className="px-3 py-3 font-medium">
                  Missing
                </th>

                <th className="px-3 py-3 font-medium">
                  Normalized Name
                </th>

                <th className="px-3 py-3 font-medium">
                  Status
                </th>

              </tr>
            </thead>

            <tbody>

              {columns.map((column, index) => {

                // Safely retrieve column values
                const columnName =
                  column?.column_name ??
                  column?.Column_Name ??
                  column?.name ??
                  "Unknown";

                const dataType =
                  column?.datatype ??
                  column?.data_type ??
                  column?.dtype ??
                  "Unknown";

                const missingValue =
                  column?.missing_value ??
                  column?.missing_values ??
                  column?.missing ??
                  0;

                const normalizedName =
                  column?.normalized_column_name ??
                  column?.normalized_name ??
                  columnName;

                const missingCount = Number(missingValue) || 0;

                return (
                  <tr
                    key={`${columnName}-${index}`}
                    className="border-b border-white/5 transition hover:bg-white/[0.02]"
                  >

                    <td className="px-3 py-3 font-medium text-gray-200">
                      {columnName}
                    </td>

                    <td className="px-3 py-3 text-gray-400">
                      {dataType}
                    </td>

                    <td className="px-3 py-3">

                      <span
                        className={
                          missingCount > 0
                            ? "rounded-md bg-amber-500/10 px-2 py-1 text-amber-400"
                            : "rounded-md bg-emerald-500/10 px-2 py-1 text-emerald-400"
                        }
                      >
                        {missingCount}
                      </span>

                    </td>

                    <td className="px-3 py-3 text-gray-400">
                      {normalizedName}
                    </td>

                    <td className="px-3 py-3">

                      {missingCount > 0 ? (
                        <span className="text-amber-400">
                          Review
                        </span>
                      ) : (
                        <span className="text-emerald-400">
                          Clean
                        </span>
                      )}

                    </td>

                  </tr>
                );
              })}

            </tbody>

          </table>

        </div>

      ) : (

        <div className="py-10 text-center">

          <p className="text-sm text-gray-400">
            No column information available
          </p>

          <p className="mt-1 text-xs text-gray-600">
            Upload a CSV dataset to view its columns.
          </p>

        </div>

      )}

    </section>
  );
};

export default ColumnPreview;