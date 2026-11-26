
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

const DatasetProfile = ({ overview }) => {

  const size = overview?.dataset_size || {};

  const data = [
    { name: "Rows", value: size.rows ?? size[0] ?? 0 },
    { name: "Columns", value: size.columns ?? size[1] ?? 0 },
    { name: "Cells", value: size.cells ?? 0 },
  ];

  return (
    <section className="rounded-2xl border border-white/10 bg-[#111318] p-5">

      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">
          Dataset Profile
        </h2>
        <Database size={18} className="text-violet-400" />
      </div>

      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="profileFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#a78bfa" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid stroke="#252832" strokeDasharray="3 3" />
            <XAxis dataKey="name" stroke="#888" fontSize={11} />
            <YAxis stroke="#888" fontSize={11} />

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

    </section>
  );
};

export default DatasetProfile;
