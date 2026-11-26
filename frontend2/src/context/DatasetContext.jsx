
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const DatasetContext = createContext(null);

const STORAGE_KEY = "analyxer_dataset";

export const DatasetProvider = ({ children }) => {

  // Restore dataset response when the application loads
  const [datasetResponse, setDatasetResponse] = useState(() => {
    try {
      const savedData = sessionStorage.getItem(STORAGE_KEY);
      return savedData ? JSON.parse(savedData) : null;
    } catch (error) {
      console.error("Failed to restore dataset:", error);
      return null;
    }
  });

  const [datasetId, setDatasetId] = useState(
    () => datasetResponse?.dataset_id || null
  );

  const [loading, setLoading] = useState(false);

  // Save dataset response whenever it changes
  useEffect(() => {
    if (datasetResponse) {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(datasetResponse)
      );
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }, [datasetResponse]);

  // Save newly uploaded dataset
  const saveDataset = (response) => {
    setDatasetResponse(response);
    setDatasetId(response.dataset_id);
  };

  // Clear dataset
  const clearDataset = () => {
    setDatasetResponse(null);
    setDatasetId(null);
    sessionStorage.removeItem(STORAGE_KEY);
  };

  return (
    <DatasetContext.Provider
      value={{
        datasetResponse,
        datasetId,
        loading,
        setLoading,
        saveDataset,
        clearDataset,
      }}
    >
      {children}
    </DatasetContext.Provider>
  );
};

export const useDataset = () => {
  const context = useContext(DatasetContext);

  if (!context) {
    throw new Error(
      "useDataset must be used inside DatasetProvider"
    );
  }

  return context;
};

export default DatasetContext;
