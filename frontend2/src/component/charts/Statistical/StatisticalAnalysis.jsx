
import React from "react";

import DescriptiveStats from "./DescriptiveStats";
import HistogramChart from "./HistogramChart";
import BoxPlotChart from "./BoxPlotChart";

const StatisticalAnalysis = ({ overview }) => {
  if (!overview) return null;

  const dataset = overview.complete_data || [];
  const statistics = overview.describe || {};

  return (
    <section className="space-y-5">

      {/* Section Header */}
      <div>
        <h2 className="text-lg font-semibold text-white">
          03 — Statistical Analysis
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Understand numerical distributions, statistical properties,
          and potential outliers in your dataset.
        </p>
      </div>

      {/* Descriptive Statistics */}
      <DescriptiveStats data={statistics} />

      {/* Histogram & Box Plot */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        <HistogramChart data={dataset} />

        <BoxPlotChart data={dataset} />

      </div>

    </section>
  );
};

export default StatisticalAnalysis;
