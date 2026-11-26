
import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { ChartBar } from "lucide-react";

const CategoricalFrequency = ({ overview }) => {

  const data = overview?.categorical_frequency || [];

  return (
    <section className="rounded-2xl border border-white/10 bg-[#111318] p-5">

      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">
          Categorical Frequency
        </h2>
        <ChartBar size={18} className="text-sky-400" />
      </div>

      <p className="mb-5 text-xs text-gray-500">
        Frequency distribution of categorical values
      </p>

      {data.length === 0 ? (
        <p className="py-16 text-center text-sm text-gray-500">
          No categorical frequency data available
        </p>
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid stroke="#252832" strokeDasharray="3 3" />

              <XAxis dataKey="name" stroke="#888" fontSize={10} />
              <YAxis stroke="#888" fontSize={10} />

              <Tooltip
                contentStyle={{
                  background: "#17191f",
                  border: "1px solid #333",
                  borderRadius: "10px",
                }}
              />

              <Bar
                dataKey="count"
                name="Frequency"
                fill="#38bdf8"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

    </section>
  );
};

export default CategoricalFrequency;
