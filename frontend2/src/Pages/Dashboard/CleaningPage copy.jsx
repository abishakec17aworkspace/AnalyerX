
import React, { useMemo, useState } from "react";
import {
    Database,
    Rows3,
    Columns3,
    AlertCircle,
    CheckCircle2,
    CopyX,
    WandSparkles,
    ArrowLeftRight,
    Play,
    RotateCcw,
    Download,
    Search,
    LoaderCircle,
    FileSpreadsheet,
    RefreshCw,
    Sparkles,
} from "lucide-react";

import { useDataset } from "../../context/DatasetContext";

import {
    processDataset,
    exportCleanedDataset,
} from "../../services/processingService";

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

const formatBytes = (bytes) => {
    if (!bytes) return "N/A";

    return `${(bytes / 1024).toFixed(2)} KB`;
};

// --------------------------------------------------
// SMALL REUSABLE UI COMPONENTS
// --------------------------------------------------

const SectionTitle = ({ icon: Icon, title, description }) => (
    <div className="flex items-start gap-3 mb-5">
        <div className="p-2 rounded-xl bg-violet-500/10 text-violet-400">
            <Icon size={19} />
        </div>

        <div>
            <h2 className="text-white font-semibold text-base">
                {title}
            </h2>

            <p className="text-xs text-gray-500 mt-1">
                {description}
            </p>
        </div>
    </div>
);

const StatCard = ({ icon: Icon, label, value, color = "text-white" }) => (
    <div className="bg-[#111] border border-white/10 rounded-2xl p-4">
        <div className="flex items-center justify-between">
            <p className="text-gray-500 text-xs">{label}</p>
            <Icon size={17} className="text-gray-500" />
        </div>

        <h3 className={`text-2xl font-semibold mt-3 ${color}`}>
            {value}
        </h3>
    </div>
);

const ModuleCard = ({ children, className = "" }) => (
    <div
        className={`bg-[#101010] border border-white/10 rounded-2xl p-5 ${className}`}
    >
        {children}
    </div>
);

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

const CleaningPage = () => {
    const {
        datasetResponse,
        cleanedOutput,
        cleanedDatasetId,
        saveCleanedDataset,
        clearCleanedDataset,
    } = useDataset();

    // Original dataset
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
    // CLEANING SETTINGS
    // --------------------------------------------------

    const [missingRules, setMissingRules] = useState({});

    const [customValues, setCustomValues] = useState({});

    const [removeDuplicates, setRemoveDuplicates] = useState(true);

    const [normalizeColumns, setNormalizeColumns] = useState(true);

    const [dtypeRules, setDtypeRules] = useState({});

    // --------------------------------------------------
    // UI STATE
    // --------------------------------------------------

    const [isProcessing, setIsProcessing] = useState(false);

    const [isExporting, setIsExporting] = useState(false);

    const [error, setError] = useState("");

    const [search, setSearch] = useState("");

    const [page, setPage] = useState(1);

    const pageSize = 8;

    // --------------------------------------------------
    // ACTIVE DATA
    // --------------------------------------------------

    const cleanedRows = Array.isArray(cleanedOutput?.complete_data)
        ? cleanedOutput.complete_data
        : [];

    const hasCleanedData = cleanedRows.length > 0;

    const displayRows = hasCleanedData
        ? cleanedRows
        : originalRows;

    const displayColumns = useMemo(
        () => (
            displayRows.length > 0
                ? Object.keys(displayRows[0])
                : columns
        ),
        [displayRows, columns]
    );

    const summary = cleanedOutput?.cleaning_summary || {};

    // --------------------------------------------------
    // MISSING VALUE COUNTS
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
    // CLEANING RULE HANDLERS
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

    const handleDtypeRule = (column, value) => {
        setDtypeRules((previous) => ({
            ...previous,
            [column]: value,
        }));
    };

    // --------------------------------------------------
    // BUILD API PAYLOAD
    // --------------------------------------------------

    const buildPayload = () => {
        // The backend normalizes column names before applying
        // missing-value and dtype rules. Match those names here.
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

        if (!datasetId) {
            setError("No uploaded dataset found. Please upload a CSV first.");
            return;
        }

        if (originalRows.length === 0) {
            setError(
                "No complete dataset rows were found in the upload response."
            );
            return;
        }

        // Ensure a custom value is provided where required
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

            const payload = buildPayload();

            const result = await processDataset(payload);

            if (!result?.success) {
                throw new Error(
                    result?.message || "Dataset processing failed."
                );
            }

            if (!Array.isArray(result?.cleaned_output?.complete_data)) {
                throw new Error(
                    "The API response does not contain cleaned_output.complete_data."
                );
            }

            saveCleanedDataset(
                result.cleaned_output,
                result.dataset_id || datasetId
            );

            setSearch("");
            setPage(1);

        } catch (err) {
            console.error("Cleaning error:", err);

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
    // RESET CLEANING SETTINGS
    // --------------------------------------------------

    const handleReset = () => {
        setMissingRules({});
        setCustomValues({});
        setDtypeRules({});
        setRemoveDuplicates(true);
        setNormalizeColumns(true);
        setError("");
    };

    // --------------------------------------------------
    // EXPORT CLEANED DATASET
    // --------------------------------------------------

    const handleExport = async () => {
        const exportId = cleanedDatasetId || datasetId;

        if (!exportId || !hasCleanedData) {
            setError("Please apply cleaning before exporting.");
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
            console.error("Export error:", err);

            setError(
                err.response?.data?.detail ||
                "Unable to export the cleaned dataset."
            );
        } finally {
            setIsExporting(false);
        }
    };

    // --------------------------------------------------
    // TABLE SEARCH AND PAGINATION
    // --------------------------------------------------

    const filteredRows = useMemo(() => {
        if (!search.trim()) return displayRows;

        const query = search.toLowerCase();

        return displayRows.filter((row) =>
            Object.values(row).some((value) =>
                String(value ?? "").toLowerCase().includes(query)
            )
        );
    }, [displayRows, search]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredRows.length / pageSize)
    );

    const currentRows = filteredRows.slice(
        (page - 1) * pageSize,
        page * pageSize
    );

    // --------------------------------------------------
    // NO DATA SCREEN
    // --------------------------------------------------

    if (!datasetResponse) {
        return (
            <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">
                <div className="max-w-md text-center">
                    <Database
                        size={42}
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
    // MAIN UI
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

                {/* ERROR MESSAGE */}

                {error && (
                    <div className="flex items-start gap-3 p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-300">
                        <AlertCircle size={18} className="mt-0.5 shrink-0" />

                        <p className="text-sm break-words">
                            {error}
                        </p>
                    </div>
                )}

                {/* SUCCESS MESSAGE */}

                {hasCleanedData && (
                    <div className="flex items-center gap-3 p-4 rounded-xl border border-green-500/20 bg-green-500/5 text-green-400">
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
                            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-green-500/10 text-green-400 text-xs hover:bg-green-500/20 disabled:opacity-50"
                        >
                            {isExporting ? (
                                <LoaderCircle
                                    size={14}
                                    className="animate-spin"
                                />
                            ) : (
                                <Download size={14} />
                            )}

                            Export
                        </button>
                    </div>
                )}

                {/* DATASET OVERVIEW */}

                <section>
                    <SectionTitle
                        icon={Database}
                        title="Dataset Overview"
                        description="Information about your original uploaded dataset."
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

                        <StatCard
                            icon={FileSpreadsheet}
                            label="Dataset"
                            value={datasetResponse.filename || "Uploaded CSV"}
                        />

                        <StatCard
                            icon={Rows3}
                            label="Total Rows"
                            value={originalRows.length}
                        />

                        <StatCard
                            icon={Columns3}
                            label="Total Columns"
                            value={columns.length}
                        />

                        <StatCard
                            icon={AlertCircle}
                            label="Missing Values"
                            value={totalMissing}
                            color={
                                totalMissing > 0
                                    ? "text-amber-400"
                                    : "text-green-400"
                            }
                        />

                    </div>

                    <div className="mt-3 text-xs text-gray-600">
                        File size: {formatBytes(datasetResponse.file_size)}
                    </div>
                </section>

                {/* CLEANING MODULES */}

                <section>
                    <SectionTitle
                        icon={Sparkles}
                        title="Cleaning Configuration"
                        description="Configure the operations you want to apply to your dataset."
                    />

                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

                        {/* MISSING DATA */}

                        <ModuleCard>
                            <SectionTitle
                                icon={AlertCircle}
                                title="Missing Data Handling"
                                description="Select a strategy for each column containing missing values."
                            />

                            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">

                                {missingInformation.map((item) => (
                                    <div
                                        key={item.column}
                                        className="grid grid-cols-1 sm:grid-cols-[1fr_100px] gap-3 items-center border-b border-white/5 pb-3"
                                    >
                                        <div>
                                            <p className="text-sm text-gray-200">
                                                {item.column}
                                            </p>

                                            <p className="text-xs text-gray-500 mt-1">
                                                {item.count} missing values
                                            </p>
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <select
                                                value={
                                                    missingRules[item.column] || "keep"
                                                }
                                                onChange={(e) =>
                                                    handleMissingRule(
                                                        item.column,
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full bg-[#1b1b1b] border border-white/10 rounded-lg px-2 py-2 text-xs text-white outline-none focus:border-violet-500"
                                            >
                                                <option value="keep">Keep</option>
                                                <option value="drop_rows">Drop Rows</option>
                                                <option value="fill_mean">Mean</option>
                                                <option value="fill_median">Median</option>
                                                <option value="fill_mode">Mode</option>
                                                <option value="fill_custom">Custom</option>
                                            </select>

                                            {missingRules[item.column] === "fill_custom" && (
                                                <input
                                                    type="text"
                                                    placeholder="Custom value"
                                                    value={
                                                        customValues[item.column] ?? ""
                                                    }
                                                    onChange={(e) =>
                                                        handleCustomValue(
                                                            item.column,
                                                            e.target.value
                                                        )
                                                    }
                                                    className="w-full bg-[#1b1b1b] border border-white/10 rounded-lg px-2 py-2 text-xs text-white outline-none focus:border-violet-500"
                                                />
                                            )}
                                        </div>
                                    </div>
                                ))}

                                {missingInformation.length === 0 && (
                                    <p className="text-sm text-gray-500">
                                        No columns found.
                                    </p>
                                )}

                            </div>
                        </ModuleCard>

                        {/* DUPLICATE REMOVAL */}

                        <ModuleCard>
                            <SectionTitle
                                icon={CopyX}
                                title="Duplicate Removal"
                                description="Identify and remove repeated records."
                            />

                            <div className="p-4 bg-[#171717] rounded-xl border border-white/5">

                                <div className="flex items-center justify-between gap-4">

                                    <div>
                                        <p className="text-sm font-medium">
                                            Remove Duplicate Rows
                                        </p>

                                        <p className="text-xs text-gray-500 mt-1">
                                            Keep the first occurrence of each
                                            duplicate row.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setRemoveDuplicates((value) => !value)
                                        }
                                        className={`w-12 h-6 rounded-full p-1 transition ${
                                            removeDuplicates
                                                ? "bg-violet-600"
                                                : "bg-gray-700"
                                        }`}
                                        aria-label="Toggle duplicate removal"
                                        aria-pressed={removeDuplicates}
                                    >
                                        <span
                                            className={`block w-4 h-4 bg-white rounded-full transition ${
                                                removeDuplicates
                                                    ? "translate-x-6"
                                                    : "translate-x-0"
                                            }`}
                                        />
                                    </button>

                                </div>

                                <div className="mt-5 flex items-center gap-2 text-xs text-gray-500">
                                    <CheckCircle2 size={14} />

                                    {removeDuplicates
                                        ? "Duplicate removal enabled"
                                        : "Duplicate removal disabled"}
                                </div>

                            </div>
                        </ModuleCard>

                        {/* COLUMN STANDARDIZATION */}

                        <ModuleCard>
                            <SectionTitle
                                icon={WandSparkles}
                                title="Column Standardization"
                                description="Standardize column names for consistent analysis."
                            />

                            <div className="p-4 bg-[#171717] rounded-xl border border-white/5">

                                <div className="flex items-center justify-between gap-4">

                                    <div>
                                        <p className="text-sm font-medium">
                                            Normalize Column Names
                                        </p>

                                        <p className="text-xs text-gray-500 mt-1">
                                            Convert names into lowercase
                                            underscore-separated format.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setNormalizeColumns((value) => !value)
                                        }
                                        className={`w-12 h-6 rounded-full p-1 transition ${
                                            normalizeColumns
                                                ? "bg-violet-600"
                                                : "bg-gray-700"
                                        }`}
                                        aria-label="Toggle column normalization"
                                        aria-pressed={normalizeColumns}
                                    >
                                        <span
                                            className={`block w-4 h-4 bg-white rounded-full transition ${
                                                normalizeColumns
                                                    ? "translate-x-6"
                                                    : "translate-x-0"
                                            }`}
                                        />
                                    </button>

                                </div>

                                <div className="mt-5 space-y-2">

                                    {columns.slice(0, 4).map((column) => (
                                        <div
                                            key={column}
                                            className="flex items-center gap-2 text-xs"
                                        >
                                            <span className="text-gray-400 truncate">
                                                {column}
                                            </span>

                                            <ArrowLeftRight
                                                size={12}
                                                className="text-violet-400 shrink-0"
                                            />

                                            <span className="text-violet-300 truncate">
                                                {normalizeColumns
                                                    ? normalizeColumnName(column)
                                                    : column}
                                            </span>
                                        </div>
                                    ))}

                                </div>
                            </div>
                        </ModuleCard>

                        {/* DATA TYPE CONVERSION */}

                        <ModuleCard>
                            <SectionTitle
                                icon={ArrowLeftRight}
                                title="Data Type Conversion"
                                description="Convert columns into appropriate data types."
                            />

                            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">

                                {columns.map((column) => (
                                    <div
                                        key={column}
                                        className="grid grid-cols-1 sm:grid-cols-[1fr_130px] gap-3 items-center border-b border-white/5 pb-3"
                                    >
                                        <div>
                                            <p className="text-sm text-gray-200">
                                                {column}
                                            </p>

                                            <p className="text-xs text-gray-500 mt-1">
                                                Current type:{" "}
                                                {typeof originalRows[0]?.[column]}
                                            </p>
                                        </div>

                                        <select
                                            value={
                                                dtypeRules[column] || "keep"
                                            }
                                            onChange={(e) =>
                                                handleDtypeRule(
                                                    column,
                                                    e.target.value
                                                )
                                            }
                                            className="bg-[#1b1b1b] border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-violet-500"
                                        >
                                            <option value="keep">Keep Type</option>
                                            <option value="int">Integer</option>
                                            <option value="float">Float</option>
                                            <option value="string">String</option>
                                            <option value="boolean">Boolean</option>
                                            <option value="datetime">DateTime</option>
                                        </select>
                                    </div>
                                ))}

                            </div>
                        </ModuleCard>

                    </div>
                </section>

                {/* APPLY CLEANING */}

                <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-5 bg-[#111] border border-white/10 rounded-2xl">

                    <div>
                        <h3 className="text-white font-semibold">
                            Ready to clean your dataset?
                        </h3>

                        <p className="text-xs text-gray-500 mt-1">
                            All selected cleaning operations will be sent
                            together to the FastAPI backend.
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
                    <section>
                        <SectionTitle
                            icon={CheckCircle2}
                            title="Cleaning Results"
                            description="Compare the original dataset with the cleaned output."
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

                            <StatCard
                                icon={Rows3}
                                label="Original Rows"
                                value={summary.original_rows ?? originalRows.length}
                            />

                            <StatCard
                                icon={CheckCircle2}
                                label="Cleaned Rows"
                                value={summary.cleaned_rows ?? cleanedRows.length}
                                color="text-green-400"
                            />

                            <StatCard
                                icon={CopyX}
                                label="Duplicates Removed"
                                value={summary.duplicates_removed ?? 0}
                                color="text-violet-400"
                            />

                            <StatCard
                                icon={AlertCircle}
                                label="Missing Values Handled"
                                value={summary.missing_values_handled ?? 0}
                                color="text-amber-400"
                            />

                        </div>

                        <div className="mt-4 bg-[#111] border border-white/10 rounded-2xl p-5">

                            <h3 className="text-sm font-semibold mb-4">
                                Processing Information
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">

                                <div>
                                    <p className="text-gray-500">
                                        Original Columns
                                    </p>

                                    <p className="text-white mt-1">
                                        {summary.original_columns ?? columns.length}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-gray-500">
                                        Cleaned Columns
                                    </p>

                                    <p className="text-white mt-1">
                                        {summary.cleaned_columns ?? cleanedRows[0] ? Object.keys(cleanedRows[0] || {}).length : columns.length}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-gray-500">
                                        Rows Removed
                                    </p>

                                    <p className="text-white mt-1">
                                        {summary.rows_removed ?? (
                                            originalRows.length - cleanedRows.length
                                        )}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-gray-500">
                                        Processing Status
                                    </p>

                                    <p className="text-green-400 mt-1">
                                        Completed
                                    </p>
                                </div>

                            </div>

                            {Array.isArray(cleanedOutput.cleaning_operations) &&
                                cleanedOutput.cleaning_operations.length > 0 && (
                                    <div className="mt-5 pt-4 border-t border-white/10">

                                        <p className="text-xs text-gray-400 mb-3">
                                            Applied Operations
                                        </p>

                                        <div className="flex flex-wrap gap-2">
                                            {cleanedOutput.cleaning_operations.map(
                                                (operation, index) => (
                                                    <span
                                                        key={index}
                                                        className="px-3 py-1.5 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs"
                                                    >
                                                        {typeof operation === "string"
                                                            ? operation
                                                            : JSON.stringify(operation)}
                                                    </span>
                                                )
                                            )}
                                        </div>

                                    </div>
                                )}

                        </div>
                    </section>
                )}

                {/* CLEANED DATA PREVIEW */}

                <section>

                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-5">

                        <div>
                            <h2 className="text-white font-semibold text-base">
                                {hasCleanedData
                                    ? "Cleaned Dataset Preview"
                                    : "Original Dataset Preview"}
                            </h2>

                            <p className="text-xs text-gray-500 mt-1">
                                {hasCleanedData
                                    ? "Review your processed records."
                                    : "Your uploaded dataset before cleaning."}
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">

                            <div className="relative">
                                <Search
                                    size={15}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                                />

                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setPage(1);
                                    }}
                                    placeholder="Search records..."
                                    className="w-full sm:w-64 bg-[#111] border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white outline-none focus:border-violet-500"
                                />
                            </div>

                            {hasCleanedData && (
                                <button
                                    onClick={handleExport}
                                    disabled={isExporting}
                                    className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-500 rounded-xl text-xs disabled:opacity-50"
                                >
                                    {isExporting ? (
                                        <LoaderCircle
                                            size={14}
                                            className="animate-spin"
                                        />
                                    ) : (
                                        <Download size={14} />
                                    )}

                                    Export CSV
                                </button>
                            )}

                        </div>
                    </div>

                    <div className="bg-[#101010] border border-white/10 rounded-2xl overflow-hidden">

                        {displayColumns.length > 0 ? (
                            <div className="overflow-x-auto">

                                <table className="w-full text-left border-collapse">

                                    <thead>
                                        <tr className="bg-[#181818] border-b border-white/10">

                                            {displayColumns.map((column) => (
                                                <th
                                                    key={column}
                                                    className="px-5 py-4 text-xs font-medium text-gray-400 whitespace-nowrap"
                                                >
                                                    {column}
                                                </th>
                                            ))}

                                        </tr>
                                    </thead>

                                    <tbody>

                                        {currentRows.map((row, rowIndex) => (
                                            <tr
                                                key={rowIndex}
                                                className="border-b border-white/5 hover:bg-white/[0.025]"
                                            >

                                                {displayColumns.map((column) => (
                                                    <td
                                                        key={column}
                                                        className="px-5 py-4 text-xs text-gray-300 whitespace-nowrap"
                                                    >
                                                        {row[column] === null ||
                                                        row[column] === undefined ||
                                                        row[column] === ""
                                                            ? (
                                                                <span className="text-gray-600 italic">
                                                                    Empty
                                                                </span>
                                                            )
                                                            : String(row[column])}
                                                    </td>
                                                ))}

                                            </tr>
                                        ))}

                                        {currentRows.length === 0 && (
                                            <tr>
                                                <td
                                                    colSpan={displayColumns.length}
                                                    className="text-center py-10 text-gray-500 text-sm"
                                                >
                                                    No matching records found.
                                                </td>
                                            </tr>
                                        )}

                                    </tbody>

                                </table>

                            </div>
                        ) : (
                            <div className="p-10 text-center text-gray-500 text-sm">
                                No preview data available.
                            </div>
                        )}

                        {/* PAGINATION */}

                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-4 border-t border-white/10">

                            <p className="text-xs text-gray-500">
                                Showing {filteredRows.length === 0
                                    ? 0
                                    : (page - 1) * pageSize + 1}
                                {" "}to{" "}
                                {Math.min(
                                    page * pageSize,
                                    filteredRows.length
                                )}
                                {" "}of {filteredRows.length} records
                            </p>

                            <div className="flex items-center gap-2">

                                <button
                                    onClick={() =>
                                        setPage((current) =>
                                            Math.max(1, current - 1)
                                        )
                                    }
                                    disabled={page <= 1}
                                    className="px-3 py-2 text-xs rounded-lg border border-white/10 text-gray-400 disabled:opacity-30 hover:bg-white/5"
                                >
                                    Previous
                                </button>

                                <span className="text-xs text-gray-400 px-2">
                                    {page} / {totalPages}
                                </span>

                                <button
                                    onClick={() =>
                                        setPage((current) =>
                                            Math.min(totalPages, current + 1)
                                        )
                                    }
                                    disabled={page >= totalPages}
                                    className="px-3 py-2 text-xs rounded-lg border border-white/10 text-gray-400 disabled:opacity-30 hover:bg-white/5"
                                >
                                    Next
                                </button>

                            </div>
                        </div>

                    </div>
                </section>

            </div>
        </div>
    );
};

export default CleaningPage;
