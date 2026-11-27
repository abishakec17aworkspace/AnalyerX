
import React, { useMemo, useState, useEffect } from "react";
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

  // Normalize column names for matching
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

  // Select first categorical column by default
  const activeColumn =
    categoricalColumns.includes(selectedColumn)
      ? selectedColumn
      : categoricalColumns[0] || "";

  // Calculate frequency distribution
  const data = useMemo(() => {

    if (!completeData.length || !activeColumn) {
      return [];
    }

    // Find the actual matching key in complete_data
    const availableKeys = Object.keys(completeData[0] || {});

    const actualColumn = availableKeys.find(
      (key) => key === activeColumn
    ) || availableKeys.find(
      (key) => normalizeName(key) === normalizeName(activeColumn)
    );

    if (!actualColumn) {
      return [];
    }

    const frequency = {};

    completeData.forEach((row) => {

      const value = row[actualColumn];

      if (
        value !== null &&
        value !== undefined &&
        String(value).trim() !== ""
      ) {
        const category = String(value).trim();

        frequency[category] =
          (frequency[category] || 0) + 1;
      }

    });

    return Object.entries(frequency)
      .map(([name, count]) => ({
        name,
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

  }, [completeData, activeColumn]);

  // Total valid categorical records
  const totalValues = data.reduce(
    (total, item) => total + item.count,
    0
  );

  return (
    <section className="rounded-2xl border border-white/10 bg-[#111318] p-5">

      {/* Header */}
      <div className="mb-2 flex items-center justify-between">

        <h2 className="text-sm font-semibold text-white">
          Categorical Frequency
        </h2>

        <ChartBar size={18} className="text-sky-400" />

      </div>

      <p className="mb-5 text-xs text-gray-500">
        Frequency distribution of categorical values
      </p>

      {!datasetResponse ? (

        <p className="py-16 text-center text-sm text-gray-500">
          Please upload a dataset.
        </p>

      ) : categoricalColumns.length === 0 ? (

        <p className="py-16 text-center text-sm text-gray-500">
          No categorical columns found.
        </p>

      ) : (

        <>

          {/* Column Selection */}
          <div className="mb-5">

            <label className="mb-2 block text-xs text-gray-400">
              Select Categorical Column
            </label>

            <select
              value={activeColumn}
              onChange={(e) => setSelectedColumn(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#17191f] px-3 py-2 text-sm text-white outline-none focus:border-sky-400"
            >

              {categoricalColumns.map((column) => (
                <option key={column} value={column}>
                  {column}
                </option>
              ))}

            </select>

          </div>

          {/* Chart */}
          {data.length === 0 ? (

            <p className="py-16 text-center text-sm text-gray-500">
              No categorical values available for {activeColumn}.
            </p>

          ) : (

            <>

              <div className="mb-3 flex items-center justify-between">

                <span className="text-xs text-gray-400">
                  Top 10 Categories
                </span>

                <span className="text-xs text-sky-400">
                  {totalValues.toLocaleString()} valid values
                </span>

              </div>

              <div className="h-64">

                <ResponsiveContainer width="100%" height="100%">

                  <BarChart
                    data={data}
                    margin={{ top: 5, right: 10, bottom: 20, left: 0 }}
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
                        color: "#fff",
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

            </>

          )}

        </>

      )}

    </section>
  );
};

export default CategoricalFrequency;
