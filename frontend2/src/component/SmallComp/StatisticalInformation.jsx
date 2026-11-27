
import React from "react";
import { Table2 } from "lucide-react";
import { useDataset } from "../../context/DatasetContext";

const StatisticalInformation = () => {

  // Fetch backend response from Context
  const { datasetResponse } = useDataset();

  // Extract describe from backend overview
  const statistics = datasetResponse?.overview?.describe || {};

  const columns = Object.keys(statistics);

  const metrics = [
    "count",
    "mean",
    "std",
    "min",
    "25%",
    "50%",
    "75%",
    "max",
  ];

  if (columns.length === 0) {
    return (
      <section className="rounded-2xl border border-white/10 bg-[#111318] p-5">
        <h2 className="mb-4 text-sm font-semibold text-white">
          Statistical Information
        </h2>
        <p className="py-10 text-center text-sm text-gray-500">
          No statistical information available
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-[#111318] p-5">

      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">
          Statistical Information
        </h2>
        <Table2 size={18} className="text-violet-400" />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[450px] text-left text-xs">

          <thead>
            <tr className="border-b border-white/10 text-gray-400">
              <th className="px-3 py-3">Metric</th>

              {columns.map((column) => (
                <th key={column} className="px-3 py-3">
                  {column}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {metrics.map((metric) => (
              <tr key={metric} className="border-b border-white/5">

                <td className="px-3 py-3 capitalize text-gray-400">
                  {metric}
                </td>

                {columns.map((column) => {
                  const value = statistics[column]?.[metric];

                  return (
                    <td key={column} className="px-3 py-3 text-gray-200">
                      {value !== undefined && value !== null
                        ? typeof value === "number"
                          ? Number(value.toFixed(2)).toLocaleString()
                          : value
                        : "--"}
                    </td>
                  );
                })}

              </tr>
            ))}
          </tbody>

        </table>
      </div>

    </section>
  );
};

export default StatisticalInformation;
