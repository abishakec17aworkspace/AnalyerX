import React from 'react'
import DataModule from '../../component/SmallComp/DataModule'

const CleaningPage = () => {
  return (
    <div>
      <h1 className="text-3xl font-bold">Cleaning Studio</h1>

      <p className="text-gray-400 mt-2">
        Clean and manage your dataset here.
      </p>

      <DataModule/>
    </div>
  )
}

export default CleaningPage