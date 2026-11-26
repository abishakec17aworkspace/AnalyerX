import React from "react";

const BasicInformation = ({ overview }) => {

  const size = overview.dataset_size;

  return (
    <div>
      <h2>Basic Information</h2>

      <p>Rows: {size.rows}</p>
      <p>Columns: {size.columns}</p>
      <p>Cells: {size.cells}</p>
    </div>
  );
};

export default BasicInformation;