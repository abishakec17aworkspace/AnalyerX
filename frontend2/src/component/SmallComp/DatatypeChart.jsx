
import React from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";
import { ChartPie } from "lucide-react";

const COLORS = ["#a78bfa", "#38bdf8", "#34d399", "#fbbf24"];

const DataTypeChart = ({ overview }) => {

  const columns = overview?.column_information || [];

  const counts = columns.reduce((acc, column) => {

    const type = String(column.datatype || "").toLowerCase();

    let category = "Categorical";

    if (/int|float|double|decimal|number/.test(type)) {
      category = "Numerical";
    } else if (/date|time/.test(type)) {
      category = "DateTime";
    } else if (/bool/.test(type)) {
      category = "Boolean";
    }

    acc[category] = (acc[category] || 0) + 1;

    return acc;

  }, {});

  const data = Object.entries(counts).map(([name, value]) => ({
    name,
    value,
  }));

  return (
    <section className="rounded-2xl border border-white/10 bg-[#111318] p-5">

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">
          Data Type Chart
        </h2>
        <ChartPie size={18} className="text-violet-400" />
      </div>

      {data.length === 0 ? (
        <p className="py-16 text-center text-sm text-gray-500">
          No column information available
        </p>
      ) : (
        <div className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={4}
              >
                {data.map((item, index) => (
                  <Cell
                    key={item.name}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>

              <Tooltip
                contentStyle={{
                  background: "#17191f",
                  border: "1px solid #333",
                  borderRadius: "10px",
                }}
              />

              <Legend wrapperStyle={{ fontSize: "11px" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

    </section>
  );
};

export default DataTypeChart;
