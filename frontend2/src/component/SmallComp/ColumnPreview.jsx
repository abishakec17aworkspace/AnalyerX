
import React from "react";
import { Brush, ArrowUpRight } from "lucide-react";
import { useDataset } from "../../context/DatasetContext";

const ColumnPreview = ({ onNavigateCleaning }) => {

  const { datasetResponse } = useDataset();

  const overview = datasetResponse?.overview;
  const columns = overview?.column_information || [];

  const hasData = Array.isArray(columns) && columns.length > 0;

  const gridLayout =
    "grid grid-cols-[minmax(0,1.75fr)_minmax(0,1.25fr)_minmax(70px,1fr)_minmax(75px,1fr)]";

  return (
    <section className="w-full min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-[#111318] p-5">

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
          className="flex shrink-0 items-center gap-2 rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-xs font-medium text-violet-400 transition hover:bg-violet-500/20"
        >
          <Brush size={14} />
          Clean Column
          <ArrowUpRight size={14} />
        </button>

      </div>

      {/* Dataset Columns */}
      {hasData ? (

        <div className="w-full overflow-x-auto">

          <div className="min-w-[450px]">

            {/* Static Header */}
            <div
              className={`${gridLayout} sticky top-0 z-10 border-b border-white/10 bg-[#191b22] pr-[5px]`}
            >

              <div className="px-3 py-3 text-xs font-medium text-gray-400">
                Column Name
              </div>

              <div className="px-3 py-3 text-xs font-medium text-gray-400">
                Data Type
              </div>

              <div className="px-3 py-3 text-xs font-medium text-gray-400">
                Missing
              </div>

              <div className="px-3 py-3 text-xs font-medium text-gray-400">
                Status
              </div>

            </div>

            {/* Scrollable Body */}
            <div className="max-h-[416px] overflow-y-auto custom-scrollbar">

              {columns.map((column, index) => {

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

                const missingCount = Number(missingValue) || 0;

                return (
                  <div
                    key={`${columnName}-${index}`}
                    className={`${gridLayout} min-h-[52px] items-center border-b border-white/5 transition hover:bg-white/[0.02]`}
                  >

                    {/* Column Name */}
                    <div
                      title={columnName}
                      className="truncate px-3 py-3 text-xs font-medium text-gray-200"
                    >
                      {columnName}
                    </div>

                    {/* Data Type */}
                    <div
                      title={dataType}
                      className="truncate px-3 py-3 text-xs text-gray-400"
                    >
                      {dataType}
                    </div>

                    {/* Missing Values */}
                    <div className="px-3 py-3">

                      <span
                        className={
                          missingCount > 0
                            ? "rounded-md bg-amber-500/10 px-2 py-1 text-amber-400"
                            : "rounded-md bg-emerald-500/10 px-2 py-1 text-emerald-400"
                        }
                      >
                        {missingCount}
                      </span>

                    </div>

                    {/* Status */}
                    <div className="px-3 py-3">

                      {missingCount > 0 ? (
                        <span className="text-xs text-amber-400">
                          Review
                        </span>
                      ) : (
                        <span className="text-xs text-emerald-400">
                          Clean
                        </span>
                      )}

                    </div>

                  </div>
                );
              })}

            </div>

          </div>

        </div>

      ) : (

        /* Empty State */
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
