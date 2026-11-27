
import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const COLORS = ["#a78bfa", "#22d3ee", "#34d399", "#fbbf24"];

const DataTypeDistribution = ({ columns = [] }) => {
  const counts = columns.reduce((acc, column) => {
    const type = String(column.datatype || "").toLowerCase();

    let category = "Other";

    if (
      type.includes("int") ||
      type.includes("float") ||
      type.includes("double") ||
      type.includes("decimal")
    ) {
      category = "Numerical";
    } else if (
      type.includes("str") ||
      type.includes("object") ||
      type.includes("category")
    ) {
      category = "Categorical";
    } else if (
      type.includes("datetime") ||
      type.includes("date")
    ) {
      category = "Date / Time";
    }

    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {});

  const chartData = Object.entries(counts).map(
    ([name, value]) => ({ name, value })
  );

  return (
    <div className="rounded-2xl border border-white/10 bg-[#111318] p-5 min-w-0">

      <div className="mb-3">
        <h3 className="text-sm font-semibold text-white">
          Column Data Type Distribution
        </h3>
        <p className="mt-1 text-xs text-gray-500">
          Distribution of numerical, categorical, and other column types.
        </p>
      </div>

      {chartData.length === 0 ? (
        <div className="flex h-[280px] items-center justify-center text-sm text-gray-500">
          No column information available.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="45%"
              innerRadius={65}
              outerRadius={95}
              paddingAngle={4}
              stroke="none"
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={entry.name}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>

            <Tooltip
              contentStyle={{
                backgroundColor: "#181a20",
                border: "1px solid #ffffff15",
                borderRadius: "10px",
                color: "#fff",
                fontSize: "12px",
              }}
            />

            <Legend
              verticalAlign="bottom"
              iconType="circle"
              formatter={(value) => (
                <span className="text-xs text-gray-400">
                  {value}
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      )}

    </div>
  );
};

export default DataTypeDistribution;
