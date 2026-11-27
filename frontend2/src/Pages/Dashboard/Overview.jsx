
import React from "react";

import DatasetHeader from "../../component/SmallComp/DatasetHeader";
import DatasetProfile from "../../component/SmallComp/DatasetProfile";
import CategoricalFrequency from "../../component/SmallComp/CatagoricalFrequency";
import DataTypeChart from "../../component/SmallComp/DatatypeChart";
import MissingDataChart from "../../component/SmallComp/MissingDataChart";
import BasicInformation from "../../component/SmallComp/BasicInformation";
import StatisticalInformation from "../../component/SmallComp/StatisticalInformation";
import ColumnPreview from "../../component/SmallComp/ColumnPreview";

const Overview = () => {
  return (
    <div className="min-h-screen bg-[#090a0d] p-4 text-white sm:p-6 lg:p-8">

      {/* Header */}
      <div className="mb-7">
        <DatasetHeader />
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        {/* LEFT SECTION */}
        <div className="space-y-5">

          {/* Dataset Profile */}
          <section>
            <DatasetProfile />
          </section>

          {/* Categorical Frequency + Data Type */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

            <section className="min-w-0 ">
              <CategoricalFrequency />
            </section>

            <section className="min-w-0 ">
              <DataTypeChart />
            </section>

          </div>

          {/* Column Preview */}
          <section>
            <ColumnPreview />
          </section>

        </div>

        {/* RIGHT SECTION */}
        <div className="space-y-5">

          {/* Basic Information */}
          <section>
            <BasicInformation />
          </section>

          {/* Missing Data Chart */}
          <section>
            <MissingDataChart />
          </section>

          {/* Statistical Information */}
          <section>
            <StatisticalInformation />
          </section>

        </div>

      </div>

    </div>
  );
};

export default Overview;
