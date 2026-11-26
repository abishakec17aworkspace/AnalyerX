
import React from "react";
import { Brush, ArrowUpRight } from "lucide-react";

const ColumnPreview = ({ overview, onNavigateCleaning }) => {

  const columns = overview?.column_information || [];

  return (
    <section className="rounded-2xl border border-white/10 bg-[#111318] p-5">

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

        <div>
          <h2 className="text-sm font-semibold text-white">
            Column Preview / Clean Column
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Inspect your dataset columns
          </p>
        </div>

        <button
          onClick={onNavigateCleaning}
          className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-violet-500"
        >
          <Brush size={14} className="mr-2 inline" />
          Cleaning Studio
          <ArrowUpRight size={13} className="ml-1 inline" />
        </button>

      </div>

      <div className="overflow-x-auto">

        <table className="w-full min-w-[500px] text-left text-xs">

          <thead>
            <tr className="border-b border-white/10 text-gray-500">
              <th className="px-3 py-3">Column Name</th>
              <th className="px-3 py-3">Data Type</th>
              <th className="px-3 py-3">Missing</th>
              <th className="px-3 py-3">Normalized Name</th>
              <th className="px-3 py-3">Status</th>
            </tr>
          </thead>

          <tbody>
            {columns.map((column, index) => {

              const missing = Number(column.missing_value || 0);

              return (
                <tr
                  key={column.column_name || index}
                  className="border-b border-white/5 transition hover:bg-white/[0.03]"
                >

                  <td className="px-3 py-3 font-medium text-gray-200">
                    {column.column_name}
                  </td>

                  <td className="px-3 py-3 text-gray-400">
                    {column.datatype}
                  </td>

                  <td className="px-3 py-3 text-gray-400">
                    {missing}
                  </td>

                  <td className="px-3 py-3 text-gray-400">
                    {column.normalized_column_name || "--"}
                  </td>

                  <td className="px-3 py-3">
                    <span
                      className={`rounded-md px-2 py-1 ${
                        missing > 0
                          ? "bg-amber-400/10 text-amber-400"
                          : "bg-emerald-400/10 text-emerald-400"
                      }`}
                    >
                      {missing > 0 ? "Review" : "Clean"}
                    </span>
                  </td>

                </tr>
              );
            })}
          </tbody>

        </table>

        {columns.length === 0 && (
          <p className="py-10 text-center text-sm text-gray-500">
            No column information available
          </p>
        )}

      </div>

    </section>
  );
};

export default ColumnPreview;
