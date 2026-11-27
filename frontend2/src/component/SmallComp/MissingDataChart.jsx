
import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { ChartColumn } from "lucide-react";

import { useDataset } from "../../context/DatasetContext";

const MissingDataChart = () => {

  // Retrieve dataset from Context
  const { datasetResponse } = useDataset();

  // Extract overview
  const overview = datasetResponse?.overview;

  // Extract missing values
  const missing = overview?.missing_values?.column_wise || {};

  // Prepare chart data
  const data = useMemo(() => {

    if (Array.isArray(missing)) {
      return missing.map((item) => ({
        name: item.column_name || item.column,
        missing: Number(
          item.missing_value ?? item.count ?? 0
        ),
      }));
    }

    return Object.entries(missing).map(([name, value]) => ({
      name,
      missing: Number(
        typeof value === "number"
          ? value
          : value?.count ?? value?.missing_value ?? value ?? 0
      ),
    }));

  }, [missing]);

  // Display only columns with missing values
  const filteredData = data.filter(
    (item) => item.missing > 0
  );

  return (
    <section className="rounded-2xl border border-white/10 bg-[#111318] p-5">

      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">
          Missing Data Chart
        </h2>

        <ChartColumn size={18} className="text-amber-400" />
      </div>

      <p className="mb-5 text-xs text-gray-500">
        Missing values across dataset columns
      </p>

      {!datasetResponse ? (

        <p className="py-16 text-center text-sm text-gray-500">
          Please upload a dataset
        </p>

      ) : filteredData.length === 0 ? (

        <p className="py-16 text-center text-sm text-gray-500">
          No missing values found
        </p>

      ) : (

        <div className="h-64">

          <ResponsiveContainer width="100%" height="100%">

            <BarChart
              data={filteredData}
              margin={{ bottom: 25 }}
            >

              <CartesianGrid
                stroke="#252832"
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="name"
                stroke="#888"
                fontSize={10}
                angle={-20}
                textAnchor="end"
                interval={0}
              />

              <YAxis
                stroke="#888"
                fontSize={10}
              />

              <Tooltip
                contentStyle={{
                  background: "#17191f",
                  border: "1px solid #333",
                  borderRadius: "10px",
                }}
              />

              <Bar
                dataKey="missing"
                name="Missing Values"
                fill="#f59e0b"
                radius={[5, 5, 0, 0]}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>

      )}

    </section>
  );
};

export default MissingDataChart;
