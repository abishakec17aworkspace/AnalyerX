
import axios from "axios";

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000",
    timeout: 120000,
});

// ==========================================
// DATASET VERSION APIs
// ==========================================

// Get available dataset versions
export const getAvailableDatasetVersions = async (datasetId) => {
    const response = await API.get(
        `/Dataset/${datasetId}/versions`
    );

    return response.data;
};

// Get overview for a selected dataset version
export const getDatasetOverview = async (
    datasetId,
    version = "original"
) => {
    const response = await API.get(
        `/Dataset/${datasetId}/overview`,
        {
            params: { version },
        }
    );

    return response.data;
};




// ==========================================
// EXISTING CLEANING STUDIO APIs
// ==========================================

// Apply dataset cleaning
export const processDataset = async (payload) => {
    const response = await API.post("/Processing/", payload);
    return response.data;
};

// Export cleaned dataset
export const exportCleanedDataset = async (datasetId) => {
    const response = await API.get(`/Export/${datasetId}`, {
        responseType: "blob",
    });

    return response.data;
};


// ==========================================
// PROCESSING STUDIO APIs
// ==========================================

// Get latest processing dataset
export const getProcessingData = async (datasetId) => {
    const response = await API.get(`/Processing/${datasetId}`);
    return response.data;
};



// Add row or column
export const addProcessingData = async (payload) => {
    const response = await API.post("/Processing/Add", payload);
    return response.data;
};

// Edit cell or rename column
export const editProcessingData = async (payload) => {
    const response = await API.put("/Processing/Edit", payload);
    return response.data;
};

// Reorder columns
export const reorderProcessingColumns = async (payload) => {
    const response = await API.put("/Processing/Reorder", payload);
    return response.data;
};

// Export selected columns
export const exportSelectedColumns = async (payload) => {
    const response = await API.post(
        "/Export/SelectedColumns",
        payload,
        {
            responseType: "blob",
        }
    );

    return response.data;
};
