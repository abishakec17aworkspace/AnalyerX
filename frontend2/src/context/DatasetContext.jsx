
import React, {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
} from "react";

import {
    getAvailableDatasetVersions,
    getDatasetOverview,
} from "../services/processingService";

const DatasetContext = createContext(null);


// =====================================================
// SESSION STORAGE HELPERS
// =====================================================

const readSession = (key) => {
    try {
        const value = sessionStorage.getItem(key);
        return value ? JSON.parse(value) : null;
    } catch {
        return null;
    }
};


// =====================================================
// BUILD A SAFE OVERVIEW FROM VERSION DATA
// =====================================================

const buildVersionOverview = (response, previousOverview) => {

    // Preferred: backend returned the complete overview
    if (
        response?.overview &&
        typeof response.overview === "object"
    ) {
        return response.overview;
    }

    // Fallback: backend returned data as an array
    if (Array.isArray(response?.data)) {

        const rows = response.data;

        const columns = response.columns ||
            (rows.length > 0 ? Object.keys(rows[0]) : []);

        const previous = previousOverview || {};

        return {
            ...previous,

            complete_data: rows,

            Preview: rows.slice(0, 4),

            dataset_size: {
                ...(previous.dataset_size || {}),
                total_rows: rows.length,
                total_columns: columns.length,
                total_cells: rows.length * columns.length,
                shape: [rows.length, columns.length],
            },

            initial_data: {
                ...(previous.initial_data || {}),
                initial_row: rows.length,
                initial_col: columns.length,
                org_col_name: columns,
            },

            normalized_data: {
                ...(previous.normalized_data || {}),
                column_name: columns,
            },
        };
    }

    throw new Error(
        "Backend did not return a valid dataset overview or data array."
    );
};


// =====================================================
// DATASET PROVIDER
// =====================================================

export const DatasetProvider = ({ children }) => {

    // Current selected dataset version
    const [datasetResponse, setDatasetResponse] = useState(
        () => readSession("uploadeddata")
    );

    // Preserve the original upload response independently
    const [originalDatasetResponse, setOriginalDatasetResponse] = useState(
        () => readSession("originalUploadeddata") ||
            readSession("uploadeddata")
    );

    const [cleanedOutput, setCleanedOutput] = useState(
        () => readSession("cleanedOutput")
    );

    const [cleanedDatasetId, setCleanedDatasetId] = useState(
        () => sessionStorage.getItem("cleanedDatasetId") || null
    );

    const [activeDatasetVersion, setActiveDatasetVersion] = useState(
        () => sessionStorage.getItem("activeDatasetVersion") || "original"
    );

    const [availableVersions, setAvailableVersions] = useState([
        "original",
    ]);

    const [isVersionLoading, setIsVersionLoading] = useState(false);
    const [versionError, setVersionError] = useState(null);


    // =================================================
    // SAVE ORIGINAL UPLOAD
    // =================================================

    const saveDataset = (data) => {

        setDatasetResponse(data);
        setOriginalDatasetResponse(data);

        sessionStorage.setItem(
            "uploadeddata",
            JSON.stringify(data)
        );

        sessionStorage.setItem(
            "originalUploadeddata",
            JSON.stringify(data)
        );

        setActiveDatasetVersion("original");

        sessionStorage.setItem(
            "activeDatasetVersion",
            "original"
        );

        setAvailableVersions(["original"]);
        setVersionError(null);

        // Clear previous cleaning session
        setCleanedOutput(null);
        setCleanedDatasetId(null);

        sessionStorage.removeItem("cleanedOutput");
        sessionStorage.removeItem("cleanedDatasetId");
    };


    // =================================================
    // SAVE CLEANED OUTPUT
    // =================================================

    const saveCleanedDataset = (data, datasetId = null) => {

        setCleanedOutput(data);

        sessionStorage.setItem(
            "cleanedOutput",
            JSON.stringify(data)
        );

        if (datasetId) {

            setCleanedDatasetId(datasetId);

            sessionStorage.setItem(
                "cleanedDatasetId",
                datasetId
            );
        }
    };


    // =================================================
    // REFRESH AVAILABLE VERSIONS
    // =================================================

    const refreshAvailableVersions = useCallback(async () => {

        const datasetId = originalDatasetResponse?.dataset_id;

        if (!datasetId) {
            setAvailableVersions(["original"]);
            return ["original"];
        }

        try {

            const response = await getAvailableDatasetVersions(datasetId);

            const versions = response.available_versions || ["original"];

            setAvailableVersions(versions);
            setVersionError(null);

            return versions;

        } catch (error) {

            console.error(
                "Unable to fetch dataset versions:",
                error
            );

            setVersionError(
                error.response?.data?.detail ||
                "Unable to retrieve available dataset versions."
            );

            return null;
        }

    }, [originalDatasetResponse?.dataset_id]);


    useEffect(() => {

        refreshAvailableVersions();

    }, [refreshAvailableVersions]);


    // =================================================
    // LOAD SELECTED VERSION
    // =================================================

    const loadDatasetVersion = async (version) => {

        const datasetId = originalDatasetResponse?.dataset_id;

        if (!datasetId) {

            setVersionError("No dataset has been uploaded.");

            return;
        }

        // Avoid loading a version that is not available
        if (!availableVersions.includes(version)) {

            setVersionError(
                `${version} dataset is not available yet.`
            );

            return;
        }

        setIsVersionLoading(true);
        setVersionError(null);

        try {

            const response = await getDatasetOverview(
                datasetId,
                version
            );

            if (!response?.success) {

                throw new Error(
                    "Unable to retrieve the selected dataset version."
                );
            }

            const baseResponse =
                originalDatasetResponse;

            const newOverview = buildVersionOverview(
                response,
                baseResponse?.overview
            );

            // Always start with original upload metadata.
            // Never overwrite the saved original response.

            const updatedResponse = {
                ...baseResponse,
                overview: newOverview,
                version: response.version || version,
            };

            setDatasetResponse(updatedResponse);

            sessionStorage.setItem(
                "uploadeddata",
                JSON.stringify(updatedResponse)
            );

            setActiveDatasetVersion(version);

            sessionStorage.setItem(
                "activeDatasetVersion",
                version
            );

        } catch (error) {

            console.error(
                "Dataset version loading failed:",
                error
            );

            setVersionError(
                error.response?.data?.detail ||
                error.message ||
                "Failed to load the selected dataset version."
            );

        } finally {

            setIsVersionLoading(false);

        }
    };


    // =================================================
    // CLEAR CLEANED DATASET
    // =================================================

    const clearCleanedDataset = () => {

        setCleanedOutput(null);
        setCleanedDatasetId(null);

        sessionStorage.removeItem("cleanedOutput");
        sessionStorage.removeItem("cleanedDatasetId");
    };


    // =================================================
    // CLEAR ALL DATA
    // =================================================

    const clearDataset = () => {

        setDatasetResponse(null);
        setOriginalDatasetResponse(null);

        setCleanedOutput(null);
        setCleanedDatasetId(null);

        setActiveDatasetVersion("original");
        setAvailableVersions(["original"]);

        setIsVersionLoading(false);
        setVersionError(null);

        sessionStorage.removeItem("uploadeddata");
        sessionStorage.removeItem("originalUploadeddata");
        sessionStorage.removeItem("cleanedOutput");
        sessionStorage.removeItem("cleanedDatasetId");
        sessionStorage.removeItem("activeDatasetVersion");
    };


    // =================================================
    // CONTEXT VALUE
    // =================================================

    const value = {

        datasetResponse,
        originalDatasetResponse,

        cleanedOutput,
        cleanedDatasetId,

        activeDatasetVersion,
        availableVersions,

        isVersionLoading,
        versionError,

        saveDataset,
        saveCleanedDataset,

        loadDatasetVersion,
        refreshAvailableVersions,

        clearCleanedDataset,
        clearDataset,
    };


    return (
        <DatasetContext.Provider value={value}>
            {children}
        </DatasetContext.Provider>
    );
};


// =====================================================
// CUSTOM HOOK
// =====================================================

export const useDataset = () => {

    const context = useContext(DatasetContext);

    if (!context) {

        throw new Error(
            "useDataset must be used inside DatasetProvider"
        );
    }

    return context;
};
