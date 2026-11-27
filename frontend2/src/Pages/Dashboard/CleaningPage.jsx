
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
    BrushCleaning,
    Database,
    Rows3,
    Columns3,
    AlertCircle,
    CheckCircle2,
    ChevronDown,
    Play,
    RotateCcw,
    Settings2,
    Download,
    LoaderCircle,
    BarChart3,
    Check
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

const CLEANING_OPTIONS = [
    { value: "keep", label: "Keep Missing Values" },
    { value: "drop_rows", label: "Remove Rows" },
    { value: "fill_mean", label: "Fill with Mean" },
    { value: "fill_median", label: "Fill with Median" },
    { value: "fill_mode", label: "Fill with Mode" },
    { value: "fill_custom", label: "Fill with Custom Value" }
];

const CleaningPage = () => {
    const navigate = useNavigate();

    // GET UPLOADED DATASET
    const uploadedData = useMemo(() => {
        try {
            const storedData = sessionStorage.getItem("uploadeddata");
            return storedData ? JSON.parse(storedData) : null;
        } catch (error) {
            console.error("Dataset retrieval error:", error);
            return null;
        }
    }, []);

    const overview = uploadedData?.overview;
    const columns = overview?.column_information || [];
    const datasetId = uploadedData?.dataset_id;

    // STATES
    const [missingRules, setMissingRules] = useState({});
    const [removeDuplicates, setRemoveDuplicates] = useState(true);
    const [normalizeColumns, setNormalizeColumns] = useState(true);
    const [customValues, setCustomValues] = useState({});
    const [loading, setLoading] = useState(false);
    const [downloading, setDownloading] = useState(false);
    const [error, setError] = useState("");
    const [cleanedOutput, setCleanedOutput] = useState(null);

    // DATASET INFORMATION
    const totalRows =
        overview?.dataset_size?.total_rows ??
        overview?.dataset_size?.rows ??
        0;

    const totalColumns =
        overview?.dataset_size?.total_columns ??
        overview?.dataset_size?.columns ??
        0;

    const totalMissing = overview?.missing_values?.total ?? 0;
    const totalDuplicates = overview?.duplicates?.count ?? 0;

    // COLUMN HELPERS
    const getColumnName = (column) => (
        column.normalized_column_name ||
        column.normalized_name ||
        column.column_name ||
        column.name
    );

    const getOriginalColumnName = (column) => (
        column.column_name ||
        column.name ||
        getColumnName(column)
    );

    const getMissingCount = (column) => Number(
        column.missing_value ??
        column.missing_values ??
        column.missing_count ??
        0
    );

    // ONLY COLUMNS WITH MISSING VALUES
    const missingColumns = columns.filter(
        (column) => getMissingCount(column) > 0
    );

    // STRATEGY CHANGE
    const handleStrategyChange = (column, strategy) => {
        setMissingRules((previous) => ({
            ...previous,
            [column]: strategy
        }));

        setCleanedOutput(null);
        setError("");
    };

    // CUSTOM VALUE CHANGE
    const handleCustomValueChange = (column, value) => {
        setCustomValues((previous) => ({
            ...previous,
            [column]: value
        }));

        setCleanedOutput(null);
        setError("");
    };

    // RESET CONFIGURATION
    const handleReset = () => {
        setMissingRules({});
        setCustomValues({});
        setRemoveDuplicates(true);
        setNormalizeColumns(true);
        setCleanedOutput(null);
        setError("");
    };

    // APPLY CLEANING
    const handleApplyCleaning = async () => {
        if (loading) return;

        if (!datasetId) {
            setError("Dataset ID is missing. Please upload your dataset again.");
            return;
        }

        for (const [column, strategy] of Object.entries(missingRules)) {
            if (
                strategy === "fill_custom" &&
                (
                    customValues[column] === undefined ||
                    String(customValues[column]).trim() === ""
                )
            ) {
                setError(`Enter a custom replacement value for ${column}.`);
                return;
            }
        }

        setLoading(true);
        setError("");
        setCleanedOutput(null);

        try {
            const customValuesPayload = {};

            Object.entries(missingRules).forEach(([column, strategy]) => {
                if (strategy === "fill_custom") {
                    customValuesPayload[column] = customValues[column];
                }
            });

            const payload = {
                dataset_id: datasetId,
                missing_rules: missingRules,
                custom_values: customValuesPayload,
                remove_duplicates: removeDuplicates,
                normalize_columns: normalizeColumns
            };

            const response = await axios.post(
                `${API_URL}/Processing/`,
                payload,
                {
                    headers: {
                        "Content-Type": "application/json"
                    },
                    timeout: 120000
                }
            );

            const output =
                response.data?.cleaned_output ||
                response.data?.data ||
                response.data;

            if (!output?.cleaning_summary) {
                throw new Error(
                    "The backend response does not contain cleaning summary."
                );
            }

            if (!Array.isArray(output.complete_data)) {
                throw new Error(
                    "The backend did not return complete_data."
                );
            }

            setCleanedOutput(output);

        } catch (err) {
            console.error("Cleaning request failed:", err);

            setError(
                err.response?.data?.detail ||
                err.message ||
                "Unable to process the dataset."
            );

        } finally {
            setLoading(false);
        }
    };

    // DOWNLOAD CLEANED DATASET
    const handleDownload = async () => {
        if (!datasetId || downloading) return;

        if (!cleanedOutput) {
            setError("Please clean the dataset before downloading.");
            return;
        }

        setDownloading(true);
        setError("");

        try {
            const response = await axios.get(
                `${API_URL}/Export/${datasetId}`,
                {
                    responseType: "blob",
                    timeout: 120000
                }
            );

            const blob = new Blob(
                [response.data],
                { type: "text/csv;charset=utf-8;" }
            );

            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = "cleaned_dataset.csv";

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.setTimeout(() => {
                window.URL.revokeObjectURL(url);
            }, 1000);

        } catch (err) {
            console.error("Download error:", err);

            setError(
                err.response?.data?.detail ||
                "Unable to download the cleaned dataset."
            );

        } finally {
            setDownloading(false);
        }
    };

    // VIEW REPORT
    const handleViewReport = () => {
        if (!cleanedOutput?.complete_data) {
            setError("Cleaned dataset is not available for reporting.");
            return;
        }

        navigate("/Report", {
            state: {
                datasetId,
                cleanedOutput
            }
        });
    };

    // EMPTY DATASET
    if (!overview) {
        return (
            <div className="min-h-screen bg-[#090a0d] flex items-center justify-center p-6 text-white">
                <div className="rounded-2xl border border-white/10 bg-[#111318] p-8 text-center">
                    <AlertCircle
                        size={40}
                        className="mx-auto mb-4 text-orange-400"
                    />

                    <h2 className="text-xl font-semibold">
                        No Dataset Found
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        Please upload a dataset before starting cleaning.
                    </p>

                    <button
                        onClick={() => navigate("/Dashboard")}
                        className="mt-5 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium hover:bg-blue-500"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    // DARK UI STYLES
    const cardStyle =
        "rounded-2xl border border-white/[0.08] bg-[#111318]";

    const inputStyle =
        "w-full appearance-none rounded-lg border border-white/10 bg-[#0b0d11] px-3 py-3 pr-9 text-sm text-gray-200 outline-none transition focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/20";

    const stats = [
        {
            title: "Total Rows",
            value: totalRows,
            icon: Rows3,
            color: "text-blue-400",
            bg: "bg-blue-500/10"
        },
        {
            title: "Total Columns",
            value: totalColumns,
            icon: Columns3,
            color: "text-purple-400",
            bg: "bg-purple-500/10"
        },
        {
            title: "Missing Values",
            value: totalMissing,
            icon: AlertCircle,
            color: "text-red-400",
            bg: "bg-red-500/10"
        },
        {
            title: "Duplicate Rows",
            value: totalDuplicates,
            icon: Database,
            color: "text-orange-400",
            bg: "bg-orange-500/10"
        }
    ];

    return (
        <div className="min-h-screen w-full bg-[#090a0d] p-5 text-white md:p-8">

            <div className="mx-auto max-w-[1600px] space-y-7">

                {/* HEADER */}
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">

                    <div className="flex items-center gap-4">
                        <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-3">
                            <BrushCleaning
                                size={27}
                                className="text-blue-400"
                            />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                                Data Cleaning Studio
                            </h1>

                            <p className="mt-1 text-sm text-gray-500">
                                Configure and manage your dataset cleaning operations.
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={handleReset}
                        className="flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#15171d] px-4 py-3 text-sm text-gray-400 transition hover:border-white/20 hover:text-white"
                    >
                        <RotateCcw size={16} />
                        Reset Configuration
                    </button>
                </div>

                {/* DATASET SUMMARY */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                    {stats.map((item) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={item.title}
                                className={`${cardStyle} p-5 transition hover:border-white/15`}
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-sm text-gray-500">
                                        {item.title}
                                    </p>

                                    <div className={`rounded-lg p-2 ${item.bg}`}>
                                        <Icon size={19} className={item.color} />
                                    </div>
                                </div>

                                <h2 className={`mt-4 text-3xl font-semibold ${item.color}`}>
                                    {Number(item.value).toLocaleString()}
                                </h2>
                            </div>
                        );
                    })}
                </div>

                {/* MISSING VALUE CONFIGURATION */}
                <div className={`${cardStyle} overflow-hidden`}>

                    <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] p-5 md:flex-row md:items-center md:p-6">

                        <div>
                            <div className="flex items-center gap-2">
                                <Settings2
                                    size={20}
                                    className="text-blue-400"
                                />

                                <h2 className="text-lg font-semibold">
                                    Missing Value Configuration
                                </h2>
                            </div>

                            <p className="mt-2 text-sm text-gray-500">
                                Configure cleaning strategies only for columns containing missing values.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 self-start rounded-lg border border-blue-500/20 bg-blue-500/[0.07] px-4 py-2">
                            <Database size={15} className="text-blue-400" />

                            <span className="text-xs font-medium text-blue-300">
                                {missingColumns.length} Columns Require Cleaning
                            </span>
                        </div>
                    </div>

                    {/* TABLE */}
                    {missingColumns.length > 0 ? (
                        <div className="overflow-x-auto">

                            <table className="w-full min-w-[800px] text-left">

                                <thead className="bg-[#0c0e13]">
                                    <tr>
                                        <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                                            Column
                                        </th>

                                        <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                                            Data Type
                                        </th>

                                        <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                                            Missing Values
                                        </th>

                                        <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                                            Cleaning Strategy
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {missingColumns.map((column, index) => {
                                        const columnName = getColumnName(column);
                                        const missingCount = getMissingCount(column);
                                        const strategy = missingRules[columnName] || "keep";

                                        const dtype = String(
                                            column.datatype || column.dtype || "Unknown"
                                        ).toLowerCase();

                                        const isNumeric =
                                            dtype.includes("int") ||
                                            dtype.includes("float") ||
                                            dtype.includes("number");

                                        return (
                                            <tr
                                                key={`${columnName}-${index}`}
                                                className="border-t border-white/[0.06] transition hover:bg-white/[0.02]"
                                            >

                                                {/* COLUMN NAME */}
                                                <td className="px-6 py-5">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-blue-500/10 bg-blue-500/[0.07]">
                                                            <Columns3
                                                                size={16}
                                                                className="text-blue-400"
                                                            />
                                                        </div>

                                                        <div>
                                                            <p className="text-sm font-medium text-gray-200">
                                                                {getOriginalColumnName(column)}
                                                            </p>

                                                            <p className="mt-1 text-xs text-gray-600">
                                                                {columnName}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* DATA TYPE */}
                                                <td className="px-6 py-5">
                                                    <span className="rounded-md border border-purple-500/15 bg-purple-500/[0.07] px-3 py-1.5 text-xs text-purple-300">
                                                        {column.datatype || column.dtype || "Unknown"}
                                                    </span>
                                                </td>

                                                {/* MISSING VALUES */}
                                                <td className="px-6 py-5">
                                                    <span className="inline-flex items-center gap-2 rounded-md border border-red-500/15 bg-red-500/[0.07] px-3 py-1.5 text-xs font-medium text-red-400">
                                                        <AlertCircle size={13} />
                                                        {missingCount.toLocaleString()}
                                                    </span>
                                                </td>

                                                {/* CLEANING STRATEGY */}
                                                <td className="px-6 py-5">
                                                    <div className="relative max-w-[260px]">
                                                        <select
                                                            value={strategy}
                                                            onChange={(event) =>
                                                                handleStrategyChange(
                                                                    columnName,
                                                                    event.target.value
                                                                )
                                                            }
                                                            className={inputStyle}
                                                        >
                                                            {CLEANING_OPTIONS.map((option) => (
                                                                <option
                                                                    key={option.value}
                                                                    value={option.value}
                                                                    disabled={
                                                                        !isNumeric &&
                                                                        ["fill_mean", "fill_median"].includes(option.value)
                                                                    }
                                                                >
                                                                    {option.label}
                                                                </option>
                                                            ))}
                                                        </select>

                                                        <ChevronDown
                                                            size={15}
                                                            className="pointer-events-none absolute right-3 top-3.5 text-gray-500"
                                                        />
                                                    </div>

                                                    {strategy === "fill_custom" && (
                                                        <input
                                                            type="text"
                                                            placeholder="Enter custom value"
                                                            value={customValues[columnName] ?? ""}
                                                            onChange={(event) =>
                                                                handleCustomValueChange(
                                                                    columnName,
                                                                    event.target.value
                                                                )
                                                            }
                                                            className={`${inputStyle} mt-2 max-w-[260px]`}
                                                        />
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                            <div className="mb-4 rounded-full border border-green-500/20 bg-green-500/10 p-4">
                                <Check size={27} className="text-green-400" />
                            </div>

                            <h3 className="text-base font-semibold text-gray-200">
                                No Missing Values Found
                            </h3>

                            <p className="mt-2 max-w-md text-sm text-gray-500">
                                All columns in your dataset are complete. You can continue with duplicate removal or column normalization.
                            </p>
                        </div>
                    )}

                    <div className="flex items-start gap-2 border-t border-white/[0.06] bg-[#0c0e13] px-5 py-4 md:px-6">
                        <AlertCircle
                            size={15}
                            className="mt-0.5 shrink-0 text-blue-400"
                        />

                        <p className="text-xs leading-relaxed text-gray-500">
                            Remove Rows deletes records where the selected column contains missing values. Keep Missing Values leaves those values unchanged.
                        </p>
                    </div>
                </div>

                {/* GLOBAL CLEANING OPERATIONS */}
                <div className={`${cardStyle} p-5 md:p-6`}>

                    <div className="mb-6">
                        <h2 className="text-lg font-semibold">
                            Global Cleaning Operations
                        </h2>

                        <p className="mt-2 text-sm text-gray-500">
                            Apply these operations across the complete dataset.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                        {/* REMOVE DUPLICATES */}
                        <label className="flex cursor-pointer items-start gap-4 rounded-xl border border-white/[0.07] bg-[#0c0e13] p-5 transition hover:border-orange-500/30">

                            <input
                                type="checkbox"
                                checked={removeDuplicates}
                                onChange={(event) => {
                                    setRemoveDuplicates(event.target.checked);
                                    setCleanedOutput(null);
                                }}
                                className="mt-1 h-4 w-4 accent-orange-500"
                            />

                            <div className="flex-1">
                                <div className="flex items-center gap-2">
                                    <Database
                                        size={19}
                                        className="text-orange-400"
                                    />

                                    <h3 className="text-sm font-medium text-gray-200">
                                        Remove Duplicate Rows
                                    </h3>
                                </div>

                                <p className="mt-2 text-sm leading-relaxed text-gray-500">
                                    Remove repeated records from the complete dataset.
                                </p>

                                <p className="mt-3 text-xs text-orange-400">
                                    {totalDuplicates} duplicate rows detected
                                </p>
                            </div>
                        </label>

                        {/* NORMALIZE COLUMNS */}
                        <label className="flex cursor-pointer items-start gap-4 rounded-xl border border-white/[0.07] bg-[#0c0e13] p-5 transition hover:border-purple-500/30">

                            <input
                                type="checkbox"
                                checked={normalizeColumns}
                                onChange={(event) => {
                                    setNormalizeColumns(event.target.checked);
                                    setCleanedOutput(null);
                                }}
                                className="mt-1 h-4 w-4 accent-purple-500"
                            />

                            <div className="flex-1">
                                <div className="flex items-center gap-2">
                                    <Columns3
                                        size={19}
                                        className="text-purple-400"
                                    />

                                    <h3 className="text-sm font-medium text-gray-200">
                                        Normalize Column Names
                                    </h3>
                                </div>

                                <p className="mt-2 text-sm leading-relaxed text-gray-500">
                                    Convert column names into lowercase, underscore-separated names.
                                </p>

                                <p className="mt-3 text-xs text-purple-400">
                                    Customer Name → customer_name
                                </p>
                            </div>
                        </label>
                    </div>
                </div>

                {/* APPLY CLEANING */}
                <div className={`${cardStyle} p-5 md:p-6`}>

                    <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">

                        <div>
                            <h2 className="text-lg font-semibold">
                                Ready to Clean Your Dataset?
                            </h2>

                            <p className="mt-2 text-sm text-gray-500">
                                Your selected configurations will be applied together.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleApplyCleaning}
                            disabled={loading || !datasetId}
                            className="flex items-center justify-center gap-3 rounded-xl bg-blue-600 px-7 py-4 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading ? (
                                <>
                                    <LoaderCircle size={19} className="animate-spin" />
                                    Processing Dataset...
                                </>
                            ) : (
                                <>
                                    <Play size={18} />
                                    Apply Cleaning
                                </>
                            )}
                        </button>
                    </div>

                    {error && (
                        <div className="mt-5 flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/[0.07] p-4 text-sm text-red-400">
                            <AlertCircle size={18} className="shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}
                </div>

                {/* CLEANING RESULT */}
                {cleanedOutput && (
                    <div className={`${cardStyle} space-y-6 p-5 md:p-7`}>

                        <div className="flex items-center gap-3">
                            <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-3">
                                <CheckCircle2
                                    size={26}
                                    className="text-green-400"
                                />
                            </div>

                            <div>
                                <h2 className="text-lg font-semibold">
                                    Dataset Cleaning Completed
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Your dataset has been successfully processed.
                                </p>
                            </div>
                        </div>

                        {/* CLEANING SUMMARY */}
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                            {[
                                {
                                    label: "Original Rows",
                                    value: cleanedOutput.cleaning_summary.original_rows
                                },
                                {
                                    label: "Cleaned Rows",
                                    value: cleanedOutput.cleaning_summary.cleaned_rows
                                },
                                {
                                    label: "Duplicates Removed",
                                    value: cleanedOutput.cleaning_summary.duplicates_removed
                                },
                                {
                                    label: "Missing Values Handled",
                                    value: cleanedOutput.cleaning_summary.missing_values_handled
                                }
                            ].map((item) => (
                                <div
                                    key={item.label}
                                    className="rounded-xl border border-white/[0.07] bg-[#0c0e13] p-4"
                                >
                                    <p className="text-xs text-gray-500">
                                        {item.label}
                                    </p>

                                    <h3 className="mt-3 text-2xl font-semibold text-green-400">
                                        {Number(item.value ?? 0).toLocaleString()}
                                    </h3>
                                </div>
                            ))}
                        </div>

                        {/* ACTION BUTTONS */}
                        <div className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-2">

                            <button
                                type="button"
                                onClick={handleDownload}
                                disabled={downloading}
                                className="flex items-center justify-center gap-3 rounded-xl border border-green-500/20 bg-green-500/[0.07] px-6 py-5 text-sm font-semibold text-green-400 transition hover:bg-green-500/[0.12] disabled:opacity-50"
                            >
                                {downloading ? (
                                    <LoaderCircle
                                        size={21}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <Download size={21} />
                                )}

                                {downloading
                                    ? "Downloading CSV..."
                                    : "Download Cleaned CSV"}
                            </button>

                            <button
                                type="button"
                                onClick={handleViewReport}
                                className="flex items-center justify-center gap-3 rounded-xl bg-blue-600 px-6 py-5 text-sm font-semibold text-white transition hover:bg-blue-500"
                            >
                                <BarChart3 size={21} />
                                View Report & Charts
                            </button>
                        </div>

                        <p className="text-center text-xs text-gray-600">
                            Download your cleaned dataset or continue to the Report Page for updated charts and analytical insights.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CleaningPage;
