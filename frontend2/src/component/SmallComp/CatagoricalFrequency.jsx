
import React, { useMemo, useState } from "react";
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

import { useDataset } from "../../context/DatasetContext";

const CategoricalFrequency = () => {

  const { datasetResponse } = useDataset();

  const overview = datasetResponse?.overview;

  const completeData = overview?.complete_data || [];
  const dataTypes = overview?.data_type || {};

  const [selectedColumn, setSelectedColumn] = useState("");

  const normalizeName = (name) =>
    String(name).trim().toLowerCase().replace(/[^a-z0-9]/g, "");

  // Identify categorical columns
  const categoricalColumns = useMemo(() => {
    return Object.entries(dataTypes)
      .filter(([column, type]) => {
        const datatype = String(type).toLowerCase();

        return (
          datatype.includes("str") ||
          datatype.includes("string") ||
          datatype.includes("object") ||
          datatype.includes("category")
        );
      })
      .map(([column]) => column);
  }, [dataTypes]);

  const activeColumn =
    categoricalColumns.includes(selectedColumn)
      ? selectedColumn
      : categoricalColumns[0] || "";

  // Calculate frequency
  const data = useMemo(() => {

    if (!completeData.length || !activeColumn) return [];

    const availableKeys = Object.keys(completeData[0] || {});

    const actualColumn =
      availableKeys.find((key) => key === activeColumn) ||
      availableKeys.find(
        (key) => normalizeName(key) === normalizeName(activeColumn)
      );

    if (!actualColumn) return [];

    const frequency = {};

    completeData.forEach((row) => {
      const value = row[actualColumn];

      if (
        value !== null &&
        value !== undefined &&
        String(value).trim() !== ""
      ) {
        const category = String(value).trim();

        frequency[category] = (frequency[category] || 0) + 1;
      }
    });

    return Object.entries(frequency)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

  }, [completeData, activeColumn]);

  const totalValues = data.reduce(
    (total, item) => total + item.count,
    0
  );

  return (
    <section className="w-full min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-[#111318] p-4 sm:p-5">

      {/* Header */}
      <div className="mb-2 flex items-center justify-between gap-2">

        <h2 className="text-sm font-semibold text-white">
          Categorical Frequency
        </h2>

        <ChartBar size={18} className="shrink-0 text-sky-400" />

      </div>

      <p className="mb-4 text-xs text-gray-500">
        Frequency distribution of categorical values
      </p>

      {!datasetResponse ? (

        <p className="py-12 text-center text-sm text-gray-500">
          Please upload a dataset.
        </p>

      ) : categoricalColumns.length === 0 ? (

        <p className="py-12 text-center text-sm text-gray-500">
          No categorical columns found.
        </p>

      ) : (

        <>

          {/* Column Selection */}
          <div className="mb-4">

            <label className="mb-2 block text-xs text-gray-400">
              Select Categorical Column
            </label>

            <select
              value={activeColumn}
              onChange={(e) => setSelectedColumn(e.target.value)}
              className="w-full min-w-0 rounded-lg border border-white/10 bg-[#17191f] px-3 py-2 text-sm text-white outline-none focus:border-sky-400"
            >

              {categoricalColumns.map((column) => (
                <option key={column} value={column}>
                  {column}
                </option>
              ))}

            </select>

          </div>

          {data.length === 0 ? (

            <p className="py-12 text-center text-sm text-gray-500">
              No categorical values available for {activeColumn}.
            </p>

          ) : (

            <>

              {/* Chart Information */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">

                <span className="text-xs text-gray-400">
                  Top 10 Categories
                </span>

                <span className="text-xs text-sky-400">
                  {totalValues.toLocaleString()} valid values
                </span>

              </div>

              {/* Responsive Chart */}
              <div className="h-48 w-full min-w-0">

                <ResponsiveContainer width="100%" height="100%">

                  <BarChart
                    data={data}
                    margin={{
                      top: 5,
                      right: 5,
                      bottom: 5,
                      left: -15,
                    }}
                  >

                    <CartesianGrid
                      stroke="#252832"
                      strokeDasharray="3 3"
                    />

                    <XAxis
                      dataKey="name"
                      stroke="#888"
                      fontSize={9}
                      tickLine={false}
                      axisLine={false}
                      interval={0}
                      angle={-25}
                      textAnchor="end"
                      height={45}
                    />

                    <YAxis
                      stroke="#888"
                      fontSize={9}
                      width={35}
                      tickLine={false}
                      axisLine={false}
                    />

                    <Tooltip
                      contentStyle={{
                        background: "#17191f",
                        border: "1px solid #333",
                        borderRadius: "10px",
                        color: "#fff",
                        fontSize: "12px",
                      }}
                    />

                    <Bar
                      dataKey="count"
                      name="Frequency"
                      fill="#38bdf8"
                      radius={[5, 5, 0, 0]}
                      maxBarSize={35}
                    />

                  </BarChart>

                </ResponsiveContainer>

              </div>

            </>

          )}

        </>

      )}

    </section>
  );
};

export default CategoricalFrequency;
