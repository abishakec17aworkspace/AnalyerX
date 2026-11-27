
import React from "react";
import { Copy, AlertTriangle, CheckCircle2 } from "lucide-react";

const DuplicateAnalysis = ({ data = {} }) => {
  const count = Number(data?.count || 0);
  const percentage = Number(data?.percentage || 0);

  return (
    <div className="rounded-2xl border border-white/10 bg-[#111318] p-5 lg:col-span-2">

      <div className="mb-5">
        <h3 className="text-sm font-semibold text-white">
          Duplicate Records Analysis
        </h3>
        <p className="mt-1 text-xs text-gray-500">
          Evaluate repeated records in the uploaded dataset.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

        <div className="rounded-xl border border-white/5 bg-[#0b0d11] p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs text-gray-400">
              Duplicate Rows
            </span>
            <Copy size={17} className="text-violet-400" />
          </div>

          <p className="text-3xl font-semibold text-white">
            {count.toLocaleString()}
          </p>

          <p className="mt-2 text-xs text-gray-500">
            Repeated records detected
          </p>
        </div>

        <div className="rounded-xl border border-white/5 bg-[#0b0d11] p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs text-gray-400">
              Duplicate Percentage
            </span>
            {count > 0 ? (
              <AlertTriangle size={17} className="text-amber-400" />
            ) : (
              <CheckCircle2 size={17} className="text-emerald-400" />
            )}
          </div>

          <p className="text-3xl font-semibold text-white">
            {percentage.toFixed(2)}%
          </p>

          <p className="mt-2 text-xs text-gray-500">
            Percentage of duplicate records
          </p>
        </div>

      </div>
    </div>
  );
};

export default DuplicateAnalysis;
