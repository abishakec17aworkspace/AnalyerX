
import React, { useEffect, useMemo, useState } from "react";

import {
    Database,
    Plus,
    Pencil,
    ArrowUpDown,
    Download,
    Search,
    RefreshCw,
    CheckCircle2,
    AlertCircle,
    LoaderCircle,
    FileSpreadsheet,
    Columns3,
    Rows3,
    X,
    ArrowDownToLine,
} from "lucide-react";

import { useDataset } from "../../context/DatasetContext";

import {
    getProcessingData,
    addProcessingData,
    editProcessingData,
    reorderProcessingColumns,
    exportSelectedColumns,
} from "../../services/processingService";


// ==========================================
// MAIN PROCESSING PAGE
// ==========================================

export default function ProcessingPage() {

    const { datasetResponse, cleanedOutput, cleanedDatasetId } = useDataset();

    const datasetId =
        cleanedDatasetId ||
        datasetResponse?.dataset_id ||
        datasetResponse?.overview?.dataset_id;

    const [data, setData] = useState([]);
    const [columns, setColumns] = useState([]);

    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [activeTab, setActiveTab] = useState("add");

    const [selectedColumns, setSelectedColumns] = useState([]);
    const [searchColumn, setSearchColumn] = useState("");

    // --------------------------------------
    // Load fallback data from DatasetContext
    // --------------------------------------

    const getFallbackData = () => {

        const source =
            cleanedOutput ||
            datasetResponse?.overview ||
            datasetResponse;

        const rows =
            Array.isArray(source?.data) ? source.data :
            Array.isArray(source?.complete_data) ? source.complete_data :
            Array.isArray(source?.Preview) ? source.Preview :
            Array.isArray(source?.overview?.complete_data) ? source.overview.complete_data :
            [];

        return rows;
    };

    // --------------------------------------
    // Update page data
    // --------------------------------------

    const updatePageData = (result) => {

        const rows = Array.isArray(result?.data)
            ? result.data
            : [];

        const cols = Array.isArray(result?.column_names)
            ? result.column_names
            : rows.length > 0
                ? Object.keys(rows[0])
                : [];

        setData(rows);
        setColumns(cols);

        setSelectedColumns(cols);
    };

    // --------------------------------------
    // Load dataset
    // --------------------------------------

    const loadData = async () => {

        if (!datasetId) {
            setError("Please upload a dataset before using Processing Studio.");
            return;
        }

        setLoading(true);
        setError("");

        try {

            const result = await getProcessingData(datasetId);

            updatePageData(result);

        } catch (err) {

            console.error("Processing data loading error:", err);

            // Use context data if the processing endpoint
            // does not yet have a stored processed dataset.

            const fallback = getFallbackData();

            if (fallback.length > 0) {

                setData(fallback);

                const cols = Object.keys(fallback[0]);

                setColumns(cols);
                setSelectedColumns(cols);

            } else {

                setError(
                    err.response?.data?.detail ||
                    "Unable to load dataset. Check your backend API."
                );
            }

        } finally {

            setLoading(false);
        }
    };

    useEffect(() => {
        if (datasetId) {
            loadData();
        }
    }, [datasetId]);

    // --------------------------------------
    // Common API action handler
    // --------------------------------------

    const runAction = async (apiFunction, payload) => {

        setActionLoading(true);
        setError("");
        setSuccess("");

        try {

            const result = await apiFunction(payload);

            updatePageData(result);

            setSuccess(result.message || "Operation completed successfully.");

        } catch (err) {

            console.error(err);

            setError(
                err.response?.data?.detail ||
                "Something went wrong. Please try again."
            );

        } finally {

            setActionLoading(false);
        }
    };

    // --------------------------------------
    // Statistics
    // --------------------------------------

    const totalRows = data.length;
    const totalColumns = columns.length;

    const filteredColumns = useMemo(() => {

        return columns.filter((column) =>
            column.toLowerCase().includes(searchColumn.toLowerCase())
        );

    }, [columns, searchColumn]);

    // --------------------------------------
    // Export selected columns
    // --------------------------------------

    const handleExport = async (format) => {

        if (!selectedColumns.length) {
            setError("Select at least one column to export.");
            return;
        }

        setActionLoading(true);
        setError("");
        setSuccess("");

        try {

            const blob = await exportSelectedColumns({
                dataset_id: datasetId,
                selected_columns: selectedColumns,
                format,
            });

            const fileURL = URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = fileURL;
            link.download = `AnalyticStudio_Export.${format}`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            URL.revokeObjectURL(fileURL);

            setSuccess(`${format.toUpperCase()} file exported successfully.`);

        } catch (err) {

            console.error(err);

            setError(
                err.response?.data?.detail ||
                "Export failed. Please try again."
            );

        } finally {

            setActionLoading(false);
        }
    };

    // --------------------------------------
    // Column selection
    // --------------------------------------

    const toggleColumn = (column) => {

        setSelectedColumns((previous) => {

            if (previous.includes(column)) {
                return previous.filter((item) => item !== column);
            }

            return [...previous, column];
        });
    };

    const selectAllColumns = () => {
        setSelectedColumns(columns);
    };

    const clearAllColumns = () => {
        setSelectedColumns([]);
    };

    if (loading) {

        return (
            <div className="min-h-screen bg-[#080808] text-white flex items-center justify-center">

                <div className="flex flex-col items-center gap-3">

                    <LoaderCircle className="animate-spin text-violet-400" size={35} />

                    <p className="text-sm text-gray-400">
                        Loading Processing Studio...
                    </p>

                </div>

            </div>
        );
    }

    return (

        <div className="min-h-screen bg-[#080808] text-white p-5 md:p-8">

            {/* HEADER */}

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-8">

                <div>

                    <div className="flex items-center gap-3 mb-2">

                        <div className="p-2.5 bg-violet-500/10 border border-violet-500/20 rounded-xl">

                            <Database className="text-violet-400" size={23} />

                        </div>

                        <h1 className="text-2xl md:text-3xl font-semibold">
                            Processing Studio
                        </h1>

                    </div>

                    <p className="text-gray-400 text-sm">
                        Manage your dataset, modify records and export selected data.
                    </p>

                </div>

                <button
                    onClick={loadData}
                    disabled={loading || actionLoading}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm transition"
                >

                    <RefreshCw size={16} />

                    Refresh Dataset

                </button>

            </div>


            {/* NOTIFICATIONS */}

            {error && (

                <div className="flex items-center gap-3 p-4 mb-5 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400">

                    <AlertCircle size={18} />

                    <p className="text-sm">{error}</p>

                    <button
                        onClick={() => setError("")}
                        className="ml-auto"
                    >
                        <X size={17} />
                    </button>

                </div>

            )}

            {success && (

                <div className="flex items-center gap-3 p-4 mb-5 rounded-xl border border-green-500/20 bg-green-500/10 text-green-400">

                    <CheckCircle2 size={18} />

                    <p className="text-sm">{success}</p>

                    <button
                        onClick={() => setSuccess("")}
                        className="ml-auto"
                    >
                        <X size={17} />
                    </button>

                </div>

            )}


            {/* DATASET STATISTICS */}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">

                <StatCard
                    icon={<FileSpreadsheet size={19} />}
                    label="Dataset Rows"
                    value={totalRows}
                />

                <StatCard
                    icon={<Columns3 size={19} />}
                    label="Total Columns"
                    value={totalColumns}
                />

                <StatCard
                    icon={<Rows3 size={19} />}
                    label="Selected Columns"
                    value={selectedColumns.length}
                />

            </div>


            {/* TWO MAJOR BOXES */}

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">


                {/* ==================================
                    DATA MANAGEMENT
                ================================== */}

                <section className="border border-white/10 bg-[#101010] rounded-2xl p-5 md:p-6">

                    <div className="flex items-center gap-3 mb-6">

                        <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400">

                            <Database size={21} />

                        </div>

                        <div>

                            <h2 className="text-lg font-semibold">
                                Data Management
                            </h2>

                            <p className="text-xs text-gray-500 mt-1">
                                Add, edit and organize dataset records.
                            </p>

                        </div>

                    </div>


                    {/* TABS */}

                    <div className="grid grid-cols-3 gap-2 p-1 bg-black rounded-xl mb-6">

                        <TabButton
                            active={activeTab === "add"}
                            onClick={() => setActiveTab("add")}
                            icon={<Plus size={15} />}
                            label="Add Data"
                        />

                        <TabButton
                            active={activeTab === "edit"}
                            onClick={() => setActiveTab("edit")}
                            icon={<Pencil size={15} />}
                            label="Edit Data"
                        />

                        <TabButton
                            active={activeTab === "reorder"}
                            onClick={() => setActiveTab("reorder")}
                            icon={<ArrowUpDown size={15} />}
                            label="Reorder"
                        />

                    </div>


                    {activeTab === "add" && (

                        <AddDataPanel
                            columns={columns}
                            datasetId={datasetId}
                            onSubmit={(payload) =>
                                runAction(addProcessingData, payload)
                            }
                            loading={actionLoading}
                        />

                    )}


                    {activeTab === "edit" && (

                        <EditDataPanel
                            columns={columns}
                            datasetId={datasetId}
                            onSubmit={(payload) =>
                                runAction(editProcessingData, payload)
                            }
                            loading={actionLoading}
                        />

                    )}


                    {activeTab === "reorder" && (

                        <ColumnReorderingPanel
                            columns={columns}
                            datasetId={datasetId}
                            onSubmit={(payload) =>
                                runAction(reorderProcessingColumns, payload)
                            }
                            loading={actionLoading}
                        />

                    )}

                </section>


                {/* ==================================
                    FLEXIBLE DATA EXPORT
                ================================== */}

                <section className="border border-white/10 bg-[#101010] rounded-2xl p-5 md:p-6">

                    <div className="flex items-center gap-3 mb-6">

                        <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400">

                            <Download size={21} />

                        </div>

                        <div>

                            <h2 className="text-lg font-semibold">
                                Flexible Data Export
                            </h2>

                            <p className="text-xs text-gray-500 mt-1">
                                Select specific columns from your dataset.
                            </p>

                        </div>

                    </div>


                    {/* SEARCH AND SELECTION */}

                    <div className="flex flex-col sm:flex-row gap-3 mb-4">

                        <div className="flex items-center gap-2 flex-1 bg-black border border-white/10 rounded-xl px-3">

                            <Search size={16} className="text-gray-500" />

                            <input
                                type="text"
                                placeholder="Search columns..."
                                value={searchColumn}
                                onChange={(e) => setSearchColumn(e.target.value)}
                                className="w-full bg-transparent py-3 text-sm outline-none"
                            />

                        </div>

                        <button
                            onClick={selectAllColumns}
                            className="px-3 py-2 text-xs rounded-xl border border-white/10 hover:bg-white/10"
                        >
                            Select All
                        </button>

                        <button
                            onClick={clearAllColumns}
                            className="px-3 py-2 text-xs rounded-xl border border-white/10 hover:bg-white/10"
                        >
                            Clear
                        </button>

                    </div>


                    {/* COLUMN SELECTOR */}

                    <div className="border border-white/10 rounded-xl bg-black p-3 max-h-52 overflow-y-auto custom-scrollbar">

                        {filteredColumns.length === 0 ? (

                            <p className="text-sm text-gray-500 text-center py-5">
                                No columns found.
                            </p>

                        ) : (

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">

                                {filteredColumns.map((column) => (

                                    <label
                                        key={column}
                                        className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-white/5 cursor-pointer"
                                    >

                                        <input
                                            type="checkbox"
                                            checked={selectedColumns.includes(column)}
                                            onChange={() => toggleColumn(column)}
                                            className="accent-violet-500"
                                        />

                                        <span className="text-sm text-gray-300 break-all">
                                            {column}
                                        </span>

                                    </label>

                                ))}

                            </div>

                        )}

                    </div>


                    {/* SELECTED COUNT */}

                    <div className="flex justify-between items-center mt-4 mb-3">

                        <p className="text-sm text-gray-400">
                            Selected Columns
                        </p>

                        <span className="text-xs text-violet-400">
                            {selectedColumns.length} / {columns.length}
                        </span>

                    </div>


                    <div className="flex flex-wrap gap-2 mb-6">

                        {selectedColumns.map((column) => (

                            <span
                                key={column}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-violet-500/10 border border-violet-500/20 text-xs text-violet-300"
                            >

                                {column}

                                <button
                                    onClick={() => toggleColumn(column)}
                                    className="hover:text-white"
                                >
                                    <X size={13} />
                                </button>

                            </span>

                        ))}

                        {selectedColumns.length === 0 && (

                            <p className="text-xs text-gray-600">
                                No columns selected.
                            </p>

                        )}

                    </div>


                    {/* EXPORT PREVIEW */}

                    <div className="border border-white/10 rounded-xl overflow-hidden mb-6">

                        <div className="px-4 py-3 bg-white/5 border-b border-white/10">

                            <h3 className="text-sm font-medium">
                                Export Preview
                            </h3>

                            <p className="text-xs text-gray-500 mt-1">
                                Showing first 5 rows.
                            </p>

                        </div>

                        <div className="overflow-x-auto max-h-64 custom-scrollbar">

                            <table className="w-full text-left text-xs whitespace-nowrap">

                                <thead className="bg-black text-gray-400 sticky top-0">

                                    <tr>

                                        {selectedColumns.map((column) => (

                                            <th
                                                key={column}
                                                className="px-4 py-3 font-medium"
                                            >
                                                {column}
                                            </th>

                                        ))}

                                    </tr>

                                </thead>

                                <tbody>

                                    {data.slice(0, 5).map((row, index) => (

                                        <tr
                                            key={index}
                                            className="border-t border-white/5"
                                        >

                                            {selectedColumns.map((column) => (

                                                <td
                                                    key={column}
                                                    className="px-4 py-3 text-gray-300"
                                                >
                                                    {row[column] === null || row[column] === undefined
                                                        ? "—"
                                                        : String(row[column])}
                                                </td>

                                            ))}

                                        </tr>

                                    ))}

                                    {data.length === 0 && (

                                        <tr>

                                            <td
                                                colSpan={Math.max(selectedColumns.length, 1)}
                                                className="text-center text-gray-500 py-6"
                                            >
                                                No data available.
                                            </td>

                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>


                    {/* EXPORT BUTTONS */}

                    <div className="grid grid-cols-2 gap-3">

                        <button
                            disabled={actionLoading || selectedColumns.length === 0}
                            onClick={() => handleExport("csv")}
                            className="flex items-center justify-center gap-2 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-sm font-medium transition"
                        >

                            <ArrowDownToLine size={17} />

                            Export CSV

                        </button>

                        <button
                            disabled={actionLoading || selectedColumns.length === 0}
                            onClick={() => handleExport("xlsx")}
                            className="flex items-center justify-center gap-2 py-3 rounded-xl border border-white/10 hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed text-sm font-medium transition"
                        >

                            <FileSpreadsheet size={17} />

                            Export Excel

                        </button>

                    </div>

                </section>

            </div>


            {/* DATA PREVIEW */}

            <section className="mt-8 border border-white/10 bg-[#101010] rounded-2xl p-5">

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">

                    <div>

                        <h2 className="font-semibold text-lg">
                            Dataset Preview
                        </h2>

                        <p className="text-xs text-gray-500 mt-1">
                            Current processed dataset records.
                        </p>

                    </div>

                    <span className="text-xs text-gray-400">
                        {totalRows} rows · {totalColumns} columns
                    </span>

                </div>

                <div className="overflow-x-auto custom-scrollbar">

                    <table className="w-full text-left text-sm whitespace-nowrap">

                        <thead>

                            <tr className="bg-black text-gray-400">

                                <th className="px-4 py-3">#</th>

                                {columns.map((column) => (

                                    <th
                                        key={column}
                                        className="px-4 py-3 font-medium"
                                    >
                                        {column}
                                    </th>

                                ))}

                            </tr>

                        </thead>

                        <tbody>

                            {data.slice(0, 10).map((row, index) => (

                                <tr
                                    key={index}
                                    className="border-b border-white/5 hover:bg-white/[0.03]"
                                >

                                    <td className="px-4 py-3 text-gray-500">
                                        {index + 1}
                                    </td>

                                    {columns.map((column) => (

                                        <td
                                            key={column}
                                            className="px-4 py-3 text-gray-300"
                                        >
                                            {row[column] === null || row[column] === undefined
                                                ? "—"
                                                : String(row[column])}
                                        </td>

                                    ))}

                                </tr>

                            ))}

                            {data.length === 0 && (

                                <tr>

                                    <td
                                        colSpan={columns.length + 1}
                                        className="text-center text-gray-500 py-8"
                                    >
                                        No dataset records available.
                                    </td>

                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

                {data.length > 10 && (

                    <p className="text-xs text-gray-500 mt-4">
                        Showing 10 of {data.length} records.
                    </p>

                )}

            </section>

        </div>

    );
}


// ==========================================
// STAT CARD
// ==========================================

function StatCard({ icon, label, value }) {

    return (

        <div className="bg-[#101010] border border-white/10 rounded-xl p-4">

            <div className="flex items-center gap-3">

                <div className="p-2.5 rounded-lg bg-violet-500/10 text-violet-400">
                    {icon}
                </div>

                <div>

                    <p className="text-xs text-gray-500">
                        {label}
                    </p>

                    <h3 className="text-xl font-semibold mt-1">
                        {value}
                    </h3>

                </div>

            </div>

        </div>

    );
}


// ==========================================
// TAB BUTTON
// ==========================================

function TabButton({ active, onClick, icon, label }) {

    return (

        <button
            onClick={onClick}
            className={`flex items-center justify-center gap-2 py-3 rounded-lg text-xs font-medium transition ${
                active
                    ? "bg-violet-600 text-white"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
            }`}
        >

            {icon}

            {label}

        </button>

    );

}


// ==========================================
// ADD DATA PANEL
// ==========================================

function AddDataPanel({ columns, datasetId, onSubmit, loading }) {

    const [operation, setOperation] = useState("add_row");
    const [rowValues, setRowValues] = useState({});
    const [columnName, setColumnName] = useState("");
    const [defaultValue, setDefaultValue] = useState("");

    const handleAddRow = (e) => {

        e.preventDefault();

        const row = {};

        columns.forEach((column) => {
            row[column] = rowValues[column] ?? "";
        });

        onSubmit({
            dataset_id: datasetId,
            operation: "add_row",
            data: row,
        });

        setRowValues({});
    };

    const handleAddColumn = (e) => {

        e.preventDefault();

        onSubmit({
            dataset_id: datasetId,
            operation: "add_column",
            column_name: columnName,
            default_value: defaultValue,
        });

        setColumnName("");
        setDefaultValue("");
    };

    return (

        <div>

            <h3 className="font-medium mb-2">
                Add New Data
            </h3>

            <p className="text-xs text-gray-500 mb-5">
                Add a new record or create an additional dataset column.
            </p>

            <div className="flex gap-2 mb-5">

                <button
                    onClick={() => setOperation("add_row")}
                    className={`flex-1 py-2.5 rounded-lg text-sm border ${
                        operation === "add_row"
                            ? "border-violet-500 bg-violet-500/10 text-violet-300"
                            : "border-white/10 text-gray-400"
                    }`}
                >
                    Add Row
                </button>

                <button
                    onClick={() => setOperation("add_column")}
                    className={`flex-1 py-2.5 rounded-lg text-sm border ${
                        operation === "add_column"
                            ? "border-violet-500 bg-violet-500/10 text-violet-300"
                            : "border-white/10 text-gray-400"
                    }`}
                >
                    Add Column
                </button>

            </div>


            {operation === "add_row" && (

                <form onSubmit={handleAddRow}>

                    <div className="space-y-3 max-h-80 overflow-y-auto pr-2 custom-scrollbar">

                        {columns.map((column) => (

                            <div key={column}>

                                <label className="text-xs text-gray-400 block mb-2">
                                    {column}
                                </label>

                                <input
                                    value={rowValues[column] ?? ""}
                                    onChange={(e) =>
                                        setRowValues((previous) => ({
                                            ...previous,
                                            [column]: e.target.value,
                                        }))
                                    }
                                    placeholder={`Enter ${column}`}
                                    className="w-full bg-black border border-white/10 rounded-lg px-3 py-3 text-sm outline-none focus:border-violet-500"
                                />

                            </div>

                        ))}

                    </div>

                    <button
                        type="submit"
                        disabled={loading || columns.length === 0}
                        className="w-full mt-5 py-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 rounded-xl text-sm font-medium flex items-center justify-center gap-2"
                    >

                        {loading
                            ? <LoaderCircle className="animate-spin" size={17} />
                            : <Plus size={17} />
                        }

                        Add New Row

                    </button>

                </form>

            )}


            {operation === "add_column" && (

                <form onSubmit={handleAddColumn} className="space-y-4">

                    <div>

                        <label className="text-xs text-gray-400 block mb-2">
                            New Column Name
                        </label>

                        <input
                            required
                            value={columnName}
                            onChange={(e) => setColumnName(e.target.value)}
                            placeholder="Enter column name"
                            className="w-full bg-black border border-white/10 rounded-lg px-3 py-3 text-sm outline-none focus:border-violet-500"
                        />

                    </div>

                    <div>

                        <label className="text-xs text-gray-400 block mb-2">
                            Default Value
                        </label>

                        <input
                            value={defaultValue}
                            onChange={(e) => setDefaultValue(e.target.value)}
                            placeholder="Enter default value"
                            className="w-full bg-black border border-white/10 rounded-lg px-3 py-3 text-sm outline-none focus:border-violet-500"
                        />

                    </div>

                    <button
                        type="submit"
                        disabled={loading || !columnName.trim()}
                        className="w-full py-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 rounded-xl text-sm font-medium flex items-center justify-center gap-2"
                    >

                        {loading
                            ? <LoaderCircle className="animate-spin" size={17} />
                            : <Plus size={17} />
                        }

                        Create Column

                    </button>

                </form>

            )}

        </div>

    );

}


// ==========================================
// EDIT DATA PANEL
// ==========================================

function EditDataPanel({ columns, datasetId, onSubmit, loading }) {

    const [operation, setOperation] = useState("edit_cell");

    const [rowIndex, setRowIndex] = useState("");
    const [columnName, setColumnName] = useState("");
    const [newValue, setNewValue] = useState("");

    const [oldName, setOldName] = useState("");
    const [newName, setNewName] = useState("");

    const handleEditCell = (e) => {

        e.preventDefault();

        onSubmit({
            dataset_id: datasetId,
            operation: "edit_cell",
            row_index: Number(rowIndex),
            column_name: columnName,
            new_value: newValue,
        });

        setNewValue("");
    };

    const handleRename = (e) => {

        e.preventDefault();

        onSubmit({
            dataset_id: datasetId,
            operation: "rename_column",
            old_name: oldName,
            new_name: newName,
        });

        setOldName("");
        setNewName("");
    };

    return (

        <div>

            <h3 className="font-medium mb-2">
                Edit Dataset
            </h3>

            <p className="text-xs text-gray-500 mb-5">
                Modify existing cell values or rename columns.
            </p>

            <div className="flex gap-2 mb-5">

                <button
                    onClick={() => setOperation("edit_cell")}
                    className={`flex-1 py-2.5 rounded-lg text-sm border ${
                        operation === "edit_cell"
                            ? "border-violet-500 bg-violet-500/10 text-violet-300"
                            : "border-white/10 text-gray-400"
                    }`}
                >
                    Edit Cell
                </button>

                <button
                    onClick={() => setOperation("rename_column")}
                    className={`flex-1 py-2.5 rounded-lg text-sm border ${
                        operation === "rename_column"
                            ? "border-violet-500 bg-violet-500/10 text-violet-300"
                            : "border-white/10 text-gray-400"
                    }`}
                >
                    Rename Column
                </button>

            </div>


            {operation === "edit_cell" && (

                <form onSubmit={handleEditCell} className="space-y-4">

                    <div>

                        <label className="text-xs text-gray-400 block mb-2">
                            Row Index (starts from 0)
                        </label>

                        <input
                            required
                            type="number"
                            min="0"
                            value={rowIndex}
                            onChange={(e) => setRowIndex(e.target.value)}
                            placeholder="Example: 0"
                            className="w-full bg-black border border-white/10 rounded-lg px-3 py-3 text-sm outline-none focus:border-violet-500"
                        />

                    </div>

                    <div>

                        <label className="text-xs text-gray-400 block mb-2">
                            Select Column
                        </label>

                        <select
                            required
                            value={columnName}
                            onChange={(e) => setColumnName(e.target.value)}
                            className="w-full bg-black border border-white/10 rounded-lg px-3 py-3 text-sm outline-none focus:border-violet-500"
                        >

                            <option value="">Choose column</option>

                            {columns.map((column) => (

                                <option key={column} value={column}>
                                    {column}
                                </option>

                            ))}

                        </select>

                    </div>

                    <div>

                        <label className="text-xs text-gray-400 block mb-2">
                            New Value
                        </label>

                        <input
                            required
                            value={newValue}
                            onChange={(e) => setNewValue(e.target.value)}
                            placeholder="Enter new value"
                            className="w-full bg-black border border-white/10 rounded-lg px-3 py-3 text-sm outline-none focus:border-violet-500"
                        />

                    </div>

                    <button
                        type="submit"
                        disabled={loading || !columnName || rowIndex === ""}
                        className="w-full py-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 rounded-xl text-sm font-medium flex items-center justify-center gap-2"
                    >

                        {loading
                            ? <LoaderCircle className="animate-spin" size={17} />
                            : <Pencil size={17} />
                        }

                        Update Cell

                    </button>

                </form>

            )}


            {operation === "rename_column" && (

                <form onSubmit={handleRename} className="space-y-4">

                    <div>

                        <label className="text-xs text-gray-400 block mb-2">
                            Existing Column
                        </label>

                        <select
                            required
                            value={oldName}
                            onChange={(e) => setOldName(e.target.value)}
                            className="w-full bg-black border border-white/10 rounded-lg px-3 py-3 text-sm outline-none focus:border-violet-500"
                        >

                            <option value="">Choose existing column</option>

                            {columns.map((column) => (

                                <option key={column} value={column}>
                                    {column}
                                </option>

                            ))}

                        </select>

                    </div>

                    <div>

                        <label className="text-xs text-gray-400 block mb-2">
                            New Column Name
                        </label>

                        <input
                            required
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            placeholder="Enter new column name"
                            className="w-full bg-black border border-white/10 rounded-lg px-3 py-3 text-sm outline-none focus:border-violet-500"
                        />

                    </div>

                    <button
                        type="submit"
                        disabled={loading || !oldName || !newName.trim()}
                        className="w-full py-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 rounded-xl text-sm font-medium flex items-center justify-center gap-2"
                    >

                        {loading
                            ? <LoaderCircle className="animate-spin" size={17} />
                            : <Pencil size={17} />
                        }

                        Rename Column

                    </button>

                </form>

            )}

        </div>

    );

}


// ==========================================
// COLUMN REORDERING PANEL
// ==========================================

function ColumnReorderingPanel({ columns, datasetId, onSubmit, loading }) {

    const [orderedColumns, setOrderedColumns] = useState([]);

    useEffect(() => {
        setOrderedColumns(columns);
    }, [columns]);

    const moveColumn = (index, direction) => {

        const nextIndex = index + direction;

        if (nextIndex < 0 || nextIndex >= orderedColumns.length) {
            return;
        }

        const updated = [...orderedColumns];

        [updated[index], updated[nextIndex]] =
            [updated[nextIndex], updated[index]];

        setOrderedColumns(updated);
    };

    const handleReorder = () => {

        onSubmit({
            dataset_id: datasetId,
            columns: orderedColumns,
        });

    };

    return (

        <div>

            <h3 className="font-medium mb-2">
                Column Reordering
            </h3>

            <p className="text-xs text-gray-500 mb-5">
                Change the order of columns in your dataset.
            </p>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-2 custom-scrollbar">

                {orderedColumns.map((column, index) => (

                    <div
                        key={column}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-black border border-white/10"
                    >

                        <div className="flex items-center gap-3 min-w-0">

                            <span className="text-xs text-gray-600">
                                {index + 1}
                            </span>

                            <span className="text-sm text-gray-300 truncate">
                                {column}
                            </span>

                        </div>

                        <div className="flex gap-1 shrink-0">

                            <button
                                type="button"
                                disabled={index === 0}
                                onClick={() => moveColumn(index, -1)}
                                className="p-2 rounded-lg hover:bg-white/10 disabled:opacity-20"
                                title="Move up"
                            >
                                ↑
                            </button>

                            <button
                                type="button"
                                disabled={index === orderedColumns.length - 1}
                                onClick={() => moveColumn(index, 1)}
                                className="p-2 rounded-lg hover:bg-white/10 disabled:opacity-20"
                                title="Move down"
                            >
                                ↓
                            </button>

                        </div>

                    </div>

                ))}

                {orderedColumns.length === 0 && (

                    <p className="text-sm text-gray-500 text-center py-6">
                        No columns available.
                    </p>

                )}

            </div>

            <button
                onClick={handleReorder}
                disabled={loading || orderedColumns.length === 0}
                className="w-full mt-5 py-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 rounded-xl text-sm font-medium flex items-center justify-center gap-2"
            >

                {loading
                    ? <LoaderCircle className="animate-spin" size={17} />
                    : <ArrowUpDown size={17} />
                }

                Apply Column Order

            </button>

        </div>

    );

}
