
import React, { useMemo, useState } from "react";

import {
    Play,
    RotateCcw,
    LoaderCircle,
    CheckCircle2,
    AlertCircle,
    Download,
    WandSparkles,
} from "lucide-react";

import { useDataset } from "../../context/DatasetContext";

import {
    processDataset,
    exportCleanedDataset,
} from "../../services/processingService";

// Cleaning Studio components
import DatasetOverview from "../../component/CleaningStudio/DatasetOverview";
import MissingDataModule from "../../component/CleaningStudio/MissingDataModule";
import DuplicateRemovalModule from "../../component/CleaningStudio/DuplicateRemovalModule";
import ColumnStandardizationModule from "../../component/CleaningStudio/ColumnStandardizationModule";
import DataTypeConversionModule from "../../component/CleaningStudio/DataTypeConversionModule";
import CleaningSummary from "../../component/CleaningStudio/CleaningSumaryPage";


// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const getDatasetRows = (response) => {

    const overview = response?.overview;

    if (Array.isArray(overview?.complete_data)) {
        return overview.complete_data;
    }

    if (Array.isArray(overview?.normalized_data)) {
        return overview.normalized_data;
    }

    if (Array.isArray(overview?.initial_data)) {
        return overview.initial_data;
    }

    if (Array.isArray(overview?.Preview)) {
        return overview.Preview;
    }

    if (Array.isArray(overview?.preview)) {
        return overview.preview;
    }

    return [];
};


const normalizeColumnName = (name) => {

    return String(name)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "");
};


const getMissingCount = (rows, column) => {

    return rows.filter((row) => {

        const value = row[column];

        return (
            value === null ||
            value === undefined ||
            (typeof value === "number" && Number.isNaN(value)) ||
            (typeof value === "string" && value.trim() === "")
        );

    }).length;
};


// --------------------------------------------------
// MAIN PAGE
// --------------------------------------------------

const CleaningPage = () => {

    const {
        datasetResponse,
        cleanedOutput,
        cleanedDatasetId,
        activeDatasetVersion,
        saveCleanedDataset,
        refreshAvailableVersions,
        loadDatasetVersion,
    } = useDataset();


    // --------------------------------------------------
    // CURRENT SELECTED DATASET VERSION
    // --------------------------------------------------

    const originalRows = useMemo(
        () => getDatasetRows(datasetResponse),
        [datasetResponse]
    );


    const columns = useMemo(
        () => (
            originalRows.length > 0
                ? Object.keys(originalRows[0])
                : []
        ),
        [originalRows]
    );


    const datasetId = datasetResponse?.dataset_id;


    // --------------------------------------------------
    // CLEANING RULE STATES
    // --------------------------------------------------

    const [missingRules, setMissingRules] = useState({});
    const [customValues, setCustomValues] = useState({});
    const [dtypeRules, setDtypeRules] = useState({});

    const [removeDuplicates, setRemoveDuplicates] = useState(true);
    const [normalizeColumns, setNormalizeColumns] = useState(true);


    // --------------------------------------------------
    // PAGE STATES
    // --------------------------------------------------

    const [isProcessing, setIsProcessing] = useState(false);
    const [isExporting, setIsExporting] = useState(false);

    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const [page, setPage] = useState(1);


    // --------------------------------------------------
    // DATASET INFORMATION
    // --------------------------------------------------

    const missingInformation = useMemo(() => {

        return columns.map((column) => ({
            column,
            count: getMissingCount(originalRows, column),
        }));

    }, [columns, originalRows]);


    const totalMissing = missingInformation.reduce(
        (total, item) => total + item.count,
        0
    );


    // --------------------------------------------------
    // CLEANED DATA
    // --------------------------------------------------

    const hasCleanedData =
        Boolean(cleanedOutput) &&
        Array.isArray(cleanedOutput?.complete_data);

    const summary = cleanedOutput?.cleaning_summary || {};


    // --------------------------------------------------
    // MISSING RULE HANDLERS
    // --------------------------------------------------

    const handleMissingRule = (column, value) => {

        setMissingRules((previous) => ({
            ...previous,
            [column]: value,
        }));

    };


    const handleCustomValue = (column, value) => {

        setCustomValues((previous) => ({
            ...previous,
            [column]: value,
        }));

    };


    // --------------------------------------------------
    // DATA TYPE HANDLER
    // --------------------------------------------------

    const handleDtypeRule = (column, value) => {

        setDtypeRules((previous) => ({
            ...previous,
            [column]: value,
        }));

    };


    // --------------------------------------------------
    // BUILD BACKEND PAYLOAD
    // --------------------------------------------------

    const buildPayload = () => {

        const mapColumn = (column) => (
            normalizeColumns
                ? normalizeColumnName(column)
                : column
        );


        const mappedMissingRules = {};

        Object.entries(missingRules).forEach(([column, rule]) => {

            if (rule && rule !== "keep") {

                mappedMissingRules[mapColumn(column)] = rule;

            }

        });


        const mappedCustomValues = {};

        Object.entries(customValues).forEach(([column, value]) => {

            if (
                missingRules[column] === "fill_custom" &&
                value !== ""
            ) {

                mappedCustomValues[mapColumn(column)] = value;

            }

        });


        const mappedDtypeRules = {};

        Object.entries(dtypeRules).forEach(([column, type]) => {

            if (type && type !== "keep") {

                mappedDtypeRules[mapColumn(column)] = type;

            }

        });


        return {

            dataset_id: datasetId,

            // IMPORTANT: Use the currently selected version
            base_version: activeDatasetVersion,

            missing_rules: mappedMissingRules,

            custom_values: mappedCustomValues,

            remove_duplicates: removeDuplicates,

            normalize_columns: normalizeColumns,

            dtype_rules: mappedDtypeRules,

        };

    };


    // --------------------------------------------------
    // APPLY CLEANING
    // --------------------------------------------------

    const handleApplyCleaning = async () => {

        setError("");
        setSuccessMessage("");


        // 1. VALIDATE DATASET

        if (!datasetId) {

            setError(
                "No dataset ID found. Please upload a CSV first."
            );

            return;
        }


        if (originalRows.length === 0) {

            setError(
                "No complete dataset rows found. Check your upload API response."
            );

            return;
        }


        // 2. VALIDATE SOURCE VERSION

        if (activeDatasetVersion === "processed") {

            setError(
                "Cleaning cannot start from the processed dataset. Select Original or a cleaned version."
            );

            return;
        }


        // 3. VALIDATE CUSTOM VALUES

        const missingCustomValue = Object.keys(missingRules).find(
            (column) =>
                missingRules[column] === "fill_custom" &&
                (
                    customValues[column] === undefined ||
                    customValues[column] === ""
                )
        );


        if (missingCustomValue) {

            setError(
                `Please enter a custom value for ${missingCustomValue}.`
            );

            return;
        }


        try {

            setIsProcessing(true);


            // 4. BUILD REQUEST

            const payload = buildPayload();


            console.log(
                "Cleaning request:",
                payload
            );


            // 5. SEND REQUEST TO FASTAPI

            const result = await processDataset(payload);


            if (!result?.success) {

                throw new Error(
                    result?.message || "Dataset processing failed."
                );

            }


            // 6. VALIDATE BACKEND RESPONSE

            if (!Array.isArray(result?.cleaned_output?.complete_data)) {

                throw new Error(
                    "The API response does not contain cleaned_output.complete_data."
                );

            }


            if (!result?.version) {

                throw new Error(
                    "Cleaning succeeded but the backend did not return a dataset version."
                );

            }


            // 7. SAVE CLEANING OUTPUT

            saveCleanedDataset(
                result.cleaned_output,
                result.dataset_id || datasetId
            );


            // 8. REFRESH VERSION HISTORY

            const versions = await refreshAvailableVersions();


            // 9. LOAD THE NEWLY CREATED VERSION

            if (versions?.includes(result.version)) {

                await loadDatasetVersion(result.version);

            } else {

                setSuccessMessage(
                    `Cleaning completed successfully. Created ${result.version}, but the version list could not be refreshed.`
                );

            }


            // 10. SUCCESS MESSAGE

            if (versions?.includes(result.version)) {

                setSuccessMessage(
                    `Cleaning completed successfully! Created ${result.version.toUpperCase()} from ${result.source_version}.`
                );

            }


            setPage(1);


            console.log(
                "Cleaning successful:",
                result
            );


        } catch (err) {

            console.error(
                "Cleaning error:",
                err
            );


            const message =
                err.response?.data?.detail ||
                err.response?.data?.message ||
                err.message ||
                "Something went wrong while cleaning the dataset.";


            setError(
                typeof message === "string"
                    ? message
                    : JSON.stringify(message)
            );


        } finally {

            setIsProcessing(false);

        }

    };


    // --------------------------------------------------
    // RESET SETTINGS
    // --------------------------------------------------

    const handleReset = () => {

        setMissingRules({});
        setCustomValues({});
        setDtypeRules({});

        setRemoveDuplicates(true);
        setNormalizeColumns(true);

        setError("");
        setSuccessMessage("");

    };


    // --------------------------------------------------
    // EXPORT CLEANED DATASET
    // --------------------------------------------------

    const handleExport = async () => {

        const exportId = cleanedDatasetId || datasetId;


        if (!exportId || !hasCleanedData) {

            setError(
                "Please clean the dataset before exporting."
            );

            return;
        }


        try {

            setIsExporting(true);
            setError("");


            const blob = await exportCleanedDataset(exportId);


            const url = window.URL.createObjectURL(blob);

            const link = document.createElement("a");


            link.href = url;

            link.download = "AnalyticStudio_Cleaned_Dataset.csv";


            document.body.appendChild(link);

            link.click();

            link.remove();


            window.URL.revokeObjectURL(url);


        } catch (err) {

            console.error(
                "Export error:",
                err
            );


            setError(
                err.response?.data?.detail ||
                "Unable to export the cleaned dataset."
            );


        } finally {

            setIsExporting(false);

        }

    };


    // --------------------------------------------------
    // NO DATA SCREEN
    // --------------------------------------------------

    if (!datasetResponse) {

        return (

            <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">

                <div className="text-center max-w-md">

                    <AlertCircle
                        size={40}
                        className="mx-auto text-violet-400 mb-5"
                    />

                    <h2 className="text-xl font-semibold">
                        No Dataset Available
                    </h2>

                    <p className="text-gray-500 text-sm mt-3">
                        Upload a CSV dataset before opening Cleaning Studio.
                    </p>

                </div>

            </div>

        );

    }


    // --------------------------------------------------
    // PAGE UI
    // --------------------------------------------------

    return (

        <div className="min-h-screen bg-black text-white p-4 md:p-7">

            <div className="max-w-[1500px] mx-auto space-y-7">


                {/* HEADER */}

                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">

                    <div>

                        <div className="flex items-center gap-2 text-violet-400 text-xs mb-2">

                            <WandSparkles size={15} />

                            DATA PREPARATION

                        </div>


                        <h1 className="text-2xl md:text-3xl font-semibold">
                            Cleaning Studio
                        </h1>


                        <p className="text-gray-500 text-sm mt-2">
                            Clean, standardize and prepare your dataset
                            for analytical processing.
                        </p>


                        {/* CURRENT SOURCE VERSION */}

                        <p className="text-xs text-violet-400 mt-3">
                            Source Version: {activeDatasetVersion.toUpperCase()}
                        </p>

                    </div>


                    <div className="flex flex-wrap gap-2">

                        <button
                            onClick={handleReset}
                            disabled={isProcessing}
                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 text-sm text-gray-300 hover:bg-white/5 disabled:opacity-50"
                        >

                            <RotateCcw size={15} />

                            Reset Rules

                        </button>


                        <button
                            onClick={handleApplyCleaning}
                            disabled={isProcessing}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-sm font-medium disabled:opacity-50"
                        >

                            {isProcessing ? (

                                <>
                                    <LoaderCircle
                                        size={16}
                                        className="animate-spin"
                                    />

                                    Processing...
                                </>

                            ) : (

                                <>
                                    <Play size={15} />

                                    Apply Cleaning
                                </>

                            )}

                        </button>

                    </div>

                </div>


                {/* ERROR */}

                {error && (

                    <div className="flex items-start gap-3 p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-300">

                        <AlertCircle
                            size={18}
                            className="mt-0.5 shrink-0"
                        />

                        <p className="text-sm break-words">
                            {error}
                        </p>

                    </div>

                )}


                {/* SUCCESS */}

                {successMessage && (

                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl border border-green-500/20 bg-green-500/5 text-green-400">

                        <CheckCircle2 size={19} />

                        <p className="text-sm font-medium flex-1">
                            {successMessage}
                        </p>

                    </div>

                )}


                {/* CLEANED DATA INFORMATION */}

                {hasCleanedData && (

                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl border border-green-500/20 bg-green-500/5 text-green-400">

                        <CheckCircle2 size={19} />

                        <div className="flex-1">

                            <p className="text-sm font-medium">
                                Dataset cleaning completed
                            </p>

                            <p className="text-xs text-gray-500 mt-1">
                                Your cleaned dataset is saved separately
                                from the original dataset.
                            </p>

                        </div>


                        <button
                            onClick={handleExport}
                            disabled={isExporting}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500/10 text-green-400 text-xs hover:bg-green-500/20 disabled:opacity-50"
                        >

                            {isExporting ? (

                                <LoaderCircle
                                    size={14}
                                    className="animate-spin"
                                />

                            ) : (

                                <Download size={14} />

                            )}

                            Export Dataset

                        </button>

                    </div>

                )}


                {/* DATASET OVERVIEW */}

                <DatasetOverview
                    dataset={datasetResponse}
                    totalRows={originalRows.length}
                    totalColumns={columns.length}
                    totalMissing={totalMissing}
                />


                {/* CLEANING MODULES */}

                <section>

                    <div className="mb-5">

                        <h2 className="text-white text-lg font-semibold">
                            Cleaning Configuration
                        </h2>

                        <p className="text-gray-500 text-xs mt-1">
                            Configure the operations you want to apply.
                        </p>

                    </div>


                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">


                        {/* MISSING DATA */}

                        <MissingDataModule
                            missingInformation={missingInformation}
                            missingRules={missingRules}
                            customValues={customValues}
                            onRuleChange={handleMissingRule}
                            onCustomValueChange={handleCustomValue}
                        />


                        {/* DUPLICATE REMOVAL */}

                        <DuplicateRemovalModule
                            enabled={removeDuplicates}
                            onChange={setRemoveDuplicates}
                        />


                        {/* COLUMN STANDARDIZATION */}

                        <ColumnStandardizationModule
                            columns={columns}
                            enabled={normalizeColumns}
                            onChange={setNormalizeColumns}
                            normalizeColumnName={normalizeColumnName}
                        />


                        {/* DATA TYPE CONVERSION */}

                        <DataTypeConversionModule
                            columns={columns}
                            rows={originalRows}
                            dtypeRules={dtypeRules}
                            onTypeChange={handleDtypeRule}
                        />

                    </div>

                </section>


                {/* APPLY BUTTON */}

                <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-5 bg-[#111] border border-white/10 rounded-2xl">

                    <div>

                        <h3 className="text-white font-semibold">
                            Ready to clean your dataset?
                        </h3>

                        <p className="text-xs text-gray-500 mt-1">
                            All selected operations will be sent together
                            to the FastAPI backend.
                        </p>

                    </div>


                    <button
                        onClick={handleApplyCleaning}
                        disabled={isProcessing}
                        className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium disabled:opacity-50"
                    >

                        {isProcessing ? (

                            <>
                                <LoaderCircle
                                    size={17}
                                    className="animate-spin"
                                />

                                Applying Operations...
                            </>

                        ) : (

                            <>
                                <Play size={16} />

                                Apply Cleaning
                            </>

                        )}

                    </button>

                </div>


                {/* CLEANING SUMMARY */}

                {hasCleanedData && (

                    <CleaningSummary
                        summary={summary}
                        cleanedOutput={cleanedOutput}
                    />

                )}

            </div>

        </div>

    );

};


export default CleaningPage;
