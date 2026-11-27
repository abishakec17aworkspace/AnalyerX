
import React from "react";
import MissingValuesChart from "./MissingValuesChart";
import DataTypeDistribution from "./DataTypeDistribution";
import DuplicateAnalysis from "./DuplicateAnalysis";

const DataQualityCharts = ({ overview }) => {
  if (!overview) return null;

  return (
    <section className="space-y-5">

      {/* Section Header */}
      <div>
        <h2 className="text-lg font-semibold text-white">
          02 — Data Quality Analysis
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Identify incomplete columns, understand data types,
          and evaluate duplicate records.
        </p>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

        <MissingValuesChart
          data={overview.missing_values}
        />

        <DataTypeDistribution
          columns={overview.column_information}
        />

        <DuplicateAnalysis
          data={overview.duplicates}
        />

      </div>

    </section>
  );
};

export default DataQualityCharts;
