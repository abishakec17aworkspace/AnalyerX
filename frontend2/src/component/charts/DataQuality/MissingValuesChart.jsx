
import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const MissingValuesChart = ({ data }) => {
  const columnWise = data?.column_wise || {};

  const chartData = (
    Array.isArray(columnWise)
      ? columnWise.map((item) => ({
          name: item.column_name,
          missing: Number(item.missing_value ?? item.missing ?? 0),
        }))
      : Object.entries(columnWise).map(([name, value]) => ({
          name,
          missing: Number(
            typeof value === "object"
              ? value.missing_value ?? value.missing ?? 0
              : value
          ),
        }))
  )
    .filter((item) => item.missing > 0)
    .sort((a, b) => b.missing - a.missing);

  return (
    <div className="rounded-2xl border border-white/10 bg-[#111318] p-5 min-w-0">

      <div className="mb-5">
        <h3 className="text-sm font-semibold text-white">
          Missing Values by Column
        </h3>
        <p className="mt-1 text-xs text-gray-500">
          Columns ranked by the number of missing values.
        </p>
      </div>

      {chartData.length === 0 ? (
        <div className="flex h-[280px] items-center justify-center text-sm text-gray-500">
          No missing values detected.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 5, right: 15, left: 15, bottom: 5 }}
          >
            <CartesianGrid
              stroke="#ffffff10"
              horizontal={false}
            />

            <XAxis
              type="number"
              stroke="#737373"
              tick={{ fill: "#737373", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              type="category"
              dataKey="name"
              width={110}
              stroke="#737373"
              tick={{ fill: "#a1a1aa", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              cursor={{ fill: "#ffffff08" }}
              contentStyle={{
                backgroundColor: "#181a20",
                border: "1px solid #ffffff15",
                borderRadius: "10px",
                color: "#fff",
                fontSize: "12px",
              }}
            />

            <Bar
              dataKey="missing"
              name="Missing Values"
              fill="#a78bfa"
              radius={[0, 5, 5, 0]}
              barSize={18}
            />
          </BarChart>
        </ResponsiveContainer>
      )}

    </div>
  );
};

export default MissingValuesChart;
