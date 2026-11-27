
import React from "react";
import { Table2 } from "lucide-react";
import Overview2 from "../../Pages/SecondChoice/Overview2"
import { useDataset } from "../../context/DatasetContext";

const StatisticalInformation = () => {

  const { datasetResponse } = useDataset();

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
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">
            Statistical Information
          </h2>
          <Table2 size={18} className="text-violet-400" />
        </div>

        <p className="py-10 text-center text-sm text-gray-500">
          No statistical information available
        </p>
      </section>
    );
  }

  return (
    <section className="w-full min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-[#111318] p-5">

      {/* Header */}
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-white">
            Statistical Information
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            Statistical summary of numerical columns
          </p>
        </div>

        <Table2 size={18} className="shrink-0 text-violet-400" />
      </div>

      {/* Table Container */}
      <div className="flex w-full min-w-0 overflow-hidden rounded-lg border border-white/5">

        {/* Fixed Metric Column */}
        <div className="z-10 w-24 shrink-0 border-r border-white/10 bg-[#17191f] sm:w-28">

          {/* Header */}
          <div className="flex h-11 items-center border-b border-white/10 px-3">
            <span className="text-xs font-semibold text-gray-400">
              Metric
            </span>
          </div>

          {/* Metrics */}
          {metrics.map((metric) => (
            <div
              key={metric}
              className="flex h-11 items-center border-b border-white/5 px-3 last:border-0"
            >
              <span className="text-xs capitalize text-gray-400">
                {metric}
              </span>
            </div>
          ))}

        </div>

        {/* Scrollable Column Information */}
        <div className="min-w-0 flex-1 overflow-x-auto custom-scrollbar">

          <table className="w-full min-w-max border-collapse text-left text-xs">

            <thead>
              <tr className="h-11 border-b border-white/10 bg-[#17191f]">

                {columns.map((column) => (
                  <th
                    key={column}
                    className="min-w-[120px] px-4 font-semibold text-gray-400"
                  >
                    {column}
                  </th>
                ))}

              </tr>
            </thead>

            <tbody>
              {metrics.map((metric) => (
                <tr
                  key={metric}
                  className="h-11 border-b border-white/5 transition hover:bg-white/[0.03] last:border-0"
                >

                  {columns.map((column) => {

                    const value = statistics[column]?.[metric];

                    return (
                      <td
                        key={column}
                        className="min-w-[120px] whitespace-nowrap px-4 text-gray-200"
                      >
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

      </div>

      {/* Footer */}
      <div className="mt-3 flex items-center justify-between">
        <span className="text-[11px] text-gray-500">
          {columns.length} numerical columns
        </span>

        <span className="text-[11px] text-gray-500">
          <span className="text-violet-400">← →</span> Scroll to explore
        </span>
      </div>

      {/* <Overview2/> */}

    </section>

  );
};

export default StatisticalInformation;
