
import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";
import { ChartPie } from "lucide-react";

import { useDataset } from "../../context/DatasetContext";

const COLORS = [
  "#a78bfa",
  "#38bdf8",
  "#34d399",
  "#fbbf24",
  "#fb7185",
  "#c084fc",
  "#2dd4bf",
  "#f97316",
];

const DataTypeChart = () => {

  const { datasetResponse } = useDataset();

  const overview = datasetResponse?.overview;

  // Get actual datatype information
  const columnTypes = overview?.data_type || {};

  // Calculate datatype distribution
  const data = useMemo(() => {

    if (!Object.keys(columnTypes).length) return [];

    const counts = Object.values(columnTypes).reduce(
      (acc, type) => {

        const datatype = String(type || "Unknown").toLowerCase();

        acc[datatype] = (acc[datatype] || 0) + 1;

        return acc;

      },
      {}
    );

    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
    }));

  }, [columnTypes]);

  return (
    <section className="rounded-2xl border border-white/10 bg-[#111318] p-5">

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">
          Data Type Distribution
        </h2>

        <ChartPie size={18} className="text-violet-400" />
      </div>

      {data.length === 0 ? (

        <p className="py-16 text-center text-sm text-gray-500">
          No datatype information available
        </p>

      ) : (

        <div className="h-80">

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
                  color: "#fff",
                }}
              />

              <Legend
                wrapperStyle={{ fontSize: "11px" }}
              />

            </PieChart>

          </ResponsiveContainer>

        </div>

      )}

    </section>
  );
};

export default DataTypeChart;
