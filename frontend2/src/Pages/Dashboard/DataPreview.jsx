import React from 'react'
import DatasetHeader from "../../component/SmallComp/DatasetHeader"
import DatasetProfile from '../../component/SmallComp/DatasetProfile'
import CategoricalFrequency from '../../component/SmallComp/CatagoricalFrequency'
import DataTypeChart from '../../component/SmallComp/DatatypeChart'
import MissingDataChart from '../../component/SmallComp/MissingDataChart'
import BasicInformation from '../../component/SmallComp/BasicInformation'
import StatisticalInformation from '../../component/SmallComp/StatisticalInformation'
import ColumnPreview from '../../component/SmallComp/ColumnPreview'

const DataPreview = () => {
  return (
    <div>
      <DatasetHeader/>
      <DatasetProfile/>
      <CategoricalFrequency/>
      <BasicInformation/>
      <DataTypeChart/>
      <MissingDataChart/>
      <StatisticalInformation/>
      <ColumnPreview/>
    </div>
  )
}

export default DataPreview
