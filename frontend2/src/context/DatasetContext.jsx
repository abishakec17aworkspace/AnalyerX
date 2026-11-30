
import React, {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

const DatasetContext = createContext(null);

const readSession = (key) => {
    try {
        const value = sessionStorage.getItem(key);
        return value ? JSON.parse(value) : null;
    } catch {
        return null;
    }
};

export const DatasetProvider = ({ children }) => {
    const [datasetResponse, setDatasetResponse] = useState(
        () => readSession("uploadeddata")
    );

    const [cleanedOutput, setCleanedOutput] = useState(
        () => readSession("cleanedOutput")
    );

    const [cleanedDatasetId, setCleanedDatasetId] = useState(
        () => sessionStorage.getItem("cleanedDatasetId") || null
    );

    // Save original uploaded dataset
    const saveDataset = (data) => {
        setDatasetResponse(data);
        sessionStorage.setItem("uploadeddata", JSON.stringify(data));

        // A newly uploaded dataset starts a new cleaning session
        setCleanedOutput(null);
        setCleanedDatasetId(null);
        sessionStorage.removeItem("cleanedOutput");
        sessionStorage.removeItem("cleanedDatasetId");
    };

    // Save cleaned dataset separately
    const saveCleanedDataset = (data, datasetId = null) => {
        setCleanedOutput(data);
        sessionStorage.setItem("cleanedOutput", JSON.stringify(data));

        if (datasetId) {
            setCleanedDatasetId(datasetId);
            sessionStorage.setItem("cleanedDatasetId", datasetId);
        }
    };

    // Clear only the cleaned version
    const clearCleanedDataset = () => {
        setCleanedOutput(null);
        setCleanedDatasetId(null);

        sessionStorage.removeItem("cleanedOutput");
        sessionStorage.removeItem("cleanedDatasetId");
    };

    // Clear everything when the user logs out
    const clearDataset = () => {
        setDatasetResponse(null);
        setCleanedOutput(null);
        setCleanedDatasetId(null);

        sessionStorage.removeItem("uploadeddata");
        sessionStorage.removeItem("cleanedOutput");
        sessionStorage.removeItem("cleanedDatasetId");
    };

    const value = {
        datasetResponse,
        cleanedOutput,
        cleanedDatasetId,
        saveDataset,
        saveCleanedDataset,
        clearCleanedDataset,
        clearDataset,
    };

    return (
        <DatasetContext.Provider value={value}>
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
