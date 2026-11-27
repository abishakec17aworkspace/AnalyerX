
import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Database } from "lucide-react";

import { useDataset } from "../../context/DatasetContext";

const DatasetProfile = () => {

  // Retrieve uploaded dataset from Context
  const { datasetResponse } = useDataset();

  

  // Extract overview information
  const overview = datasetResponse?.overview;

  // Extract dataset size
  const size = overview?.dataset_size || {};

  const data = [
    {
      name: "Rows",
      value: size.total_rows ?? size[0] ?? 0,
    },
    {
      name: "Columns",
      value: size.total_columns ?? size[1] ?? 0,
    },
    {
      name: "Cells",
      value: size.total_cells ?? 0,
    },
  ];

  return (
    <section className="rounded-2xl border border-white/10 bg-[#111318] p-5">

      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">
          Dataset Profile
        </h2>

        <Database size={18} className="text-violet-400" />
      </div>

      {!datasetResponse ? (
        <div className="flex h-56 items-center justify-center text-sm text-gray-500">
          No dataset available. Please upload a CSV file.
        </div>
      ) : (
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>

              <defs>
                <linearGradient
                  id="profileFill"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#a78bfa"
                    stopOpacity={0.4}
                  />
                  <stop
                    offset="100%"
                    stopColor="#a78bfa"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                stroke="#252832"
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="name"
                stroke="#888"
                fontSize={11}
              />

              <YAxis
                stroke="#888"
                fontSize={11}
              />

              <Tooltip
                contentStyle={{
                  background: "#17191f",
                  border: "1px solid #333",
                  borderRadius: "10px",
                }}
              />

              <Area
                type="monotone"
                dataKey="value"
                stroke="#a78bfa"
                fill="url(#profileFill)"
                strokeWidth={2}
              />

            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

    </section>
  );
};

export default DatasetProfile;
