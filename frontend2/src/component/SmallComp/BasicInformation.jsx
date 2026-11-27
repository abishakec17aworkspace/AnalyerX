
import React from "react";
import {
  Database,
  Rows3,
  Columns3,
  Grid2X2,
  AlertCircle,
  Copy,
  CircleHelp,
} from "lucide-react";

import { useDataset } from "../../context/DatasetContext";

const BasicInformation = () => {

  const { datasetResponse } = useDataset();

  // Extract overview information
  const overview = datasetResponse?.overview;

  const size = overview?.dataset_size || {};
  const missing = overview?.missing_values || {};
  const duplicates = overview?.duplicates || {};

  // Calculate null count from complete data
  const completeData = overview?.complete_data || [];

  const nullCount = completeData.reduce((total, row) => {
    return total + Object.values(row).filter(
      (value) => value === null || value === undefined
    ).length;
  }, 0);

  // Metrics
  const information = [
    {
      label: "Total Rows",
      value: size.total_rows ?? 0,
      icon: Rows3,
      color: "text-violet-400",
    },
    {
      label: "Total Columns",
      value: size.total_columns ?? 0,
      icon: Columns3,
      color: "text-sky-400",
    },
    {
      label: "Total Cells",
      value: size.total_cells ?? 0,
      icon: Grid2X2,
      color: "text-emerald-400",
    },
    {
      label: "Missing Values",
      value: missing.total ?? 0,
      icon: AlertCircle,
      color: "text-amber-400",
    },
    {
      label: "Duplicate Rows",
      value: duplicates.count ?? 0,
      icon: Copy,
      color: "text-rose-400",
    },
    {
      label: "Null Values",
      value: nullCount,
      icon: CircleHelp,
      color: "text-orange-400",
    },
  ];

  if (!datasetResponse) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#111318] p-5">
        <p className="py-6 text-center text-sm text-gray-500">
          Please upload a dataset to view its information.
        </p>
      </div>
    );
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-[#111318] p-5">

      <div className="mb-5 flex items-center gap-2">
        <Database size={18} className="text-violet-400" />

        <h2 className="text-sm font-semibold text-white">
          Basic Information
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">

        {information.map((item) => {

          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-4 transition hover:bg-white/[0.06]"
            >

              <div className="mb-3 flex items-center justify-between">

                <span className="text-xs text-gray-400">
                  {item.label}
                </span>

                <Icon size={17} className={item.color} />

              </div>

              <h3 className="text-2xl font-semibold text-white">
                {Number(item.value).toLocaleString()}
              </h3>

            </div>
          );
        })}

      </div>

    </section>
  );
};

export default BasicInformation;
