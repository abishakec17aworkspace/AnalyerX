
import React, { useState } from "react";

import {
    Plus,
    Rows3,
    Columns3,
    LoaderCircle,
    CheckCircle2,
    AlertCircle,
} from "lucide-react";

import { addProcessingData } from "../../services/processingService";


const AddData = ({ datasetId, columns = [], onDataUpdated }) => {

    const [activeMode, setActiveMode] = useState("row");

    const [rowValues, setRowValues] = useState({});

    const [columnName, setColumnName] = useState("");
    const [defaultValue, setDefaultValue] = useState("");

    const [loading, setLoading] = useState(false);

    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");


    // =====================================
    // HANDLE ROW INPUT
    // =====================================

    const handleRowChange = (column, value) => {

        setRowValues((previous) => ({
            ...previous,
            [column]: value,
        }));

    };


    // =====================================
    // ADD NEW ROW
    // =====================================

    const handleAddRow = async (e) => {

        e.preventDefault();

        setSuccess("");
        setError("");

        if (!datasetId) {
            setError("No dataset found. Please upload a CSV first.");
            return;
        }

        if (columns.length === 0) {
            setError("No columns available in the dataset.");
            return;
        }

        try {

            setLoading(true);

            const newRow = {};

            columns.forEach((column) => {
                newRow[column] = rowValues[column] ?? "";
            });

            const result = await addProcessingData({
                dataset_id: datasetId,
                operation: "add_row",
                data: newRow,
            });

            setSuccess(result.message || "New row added successfully.");

            setRowValues({});

            if (onDataUpdated) {
                onDataUpdated(result);
            }

        } catch (err) {

            console.error("Add Row Error:", err);

            setError(
                err.response?.data?.detail ||
                "Unable to add new row. Please try again."
            );

        } finally {

            setLoading(false);

        }

    };


    // =====================================
    // ADD NEW COLUMN
    // =====================================

    const handleAddColumn = async (e) => {

        e.preventDefault();

        setSuccess("");
        setError("");

        if (!datasetId) {
            setError("No dataset found. Please upload a CSV first.");
            return;
        }

        if (!columnName.trim()) {
            setError("Please enter a column name.");
            return;
        }

        if (columns.includes(columnName.trim())) {
            setError("This column already exists.");
            return;
        }

        try {

            setLoading(true);

            const result = await addProcessingData({
                dataset_id: datasetId,
                operation: "add_column",
                column_name: columnName.trim(),
                default_value: defaultValue,
            });

            setSuccess(result.message || "New column added successfully.");

            setColumnName("");
            setDefaultValue("");

            if (onDataUpdated) {
                onDataUpdated(result);
            }

        } catch (err) {

            console.error("Add Column Error:", err);

            setError(
                err.response?.data?.detail ||
                "Unable to add new column. Please try again."
            );

        } finally {

            setLoading(false);

        }

    };


    return (

        <div className="w-full space-y-5">

            {/* HEADER */}

            <div>

                <h3 className="text-base font-semibold text-white">
                    Add Dataset Data
                </h3>

                <p className="text-xs text-gray-500 mt-1">
                    Add new records or extend your dataset with additional columns.
                </p>

            </div>


            {/* MODE SELECTION */}

            <div className="grid grid-cols-2 gap-3">

                <button
                    type="button"
                    onClick={() => {
                        setActiveMode("row");
                        setSuccess("");
                        setError("");
                    }}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border transition ${
                        activeMode === "row"
                            ? "bg-violet-500/10 border-violet-500 text-violet-300"
                            : "bg-black border-white/10 text-gray-400 hover:bg-white/5"
                    }`}
                >

                    <Rows3 size={17} />

                    <span className="text-sm font-medium">
                        Add Row
                    </span>

                </button>


                <button
                    type="button"
                    onClick={() => {
                        setActiveMode("column");
                        setSuccess("");
                        setError("");
                    }}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border transition ${
                        activeMode === "column"
                            ? "bg-violet-500/10 border-violet-500 text-violet-300"
                            : "bg-black border-white/10 text-gray-400 hover:bg-white/5"
                    }`}
                >

                    <Columns3 size={17} />

                    <span className="text-sm font-medium">
                        Add Column
                    </span>

                </button>

            </div>


            {/* SUCCESS MESSAGE */}

            {success && (

                <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400">

                    <CheckCircle2 size={17} />

                    <p className="text-xs">
                        {success}
                    </p>

                </div>

            )}


            {/* ERROR MESSAGE */}

            {error && (

                <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">

                    <AlertCircle size={17} />

                    <p className="text-xs">
                        {error}
                    </p>

                </div>

            )}


            {/* =====================================
                ADD ROW FORM
            ===================================== */}

            {activeMode === "row" && (

                <form onSubmit={handleAddRow} className="space-y-4">

                    <div className="flex items-center justify-between">

                        <div>

                            <h4 className="text-sm font-medium text-gray-200">
                                New Row Details
                            </h4>

                            <p className="text-xs text-gray-500 mt-1">
                                Enter values for the existing columns.
                            </p>

                        </div>

                        <span className="text-xs text-violet-400">
                            {columns.length} Fields
                        </span>

                    </div>


                    <div className="space-y-3 max-h-[340px] overflow-y-auto pr-2 custom-scrollbar">

                        {columns.length > 0 ? (

                            columns.map((column) => (

                                <div key={column}>

                                    <label className="block text-xs text-gray-400 mb-2">
                                        {column}
                                    </label>

                                    <input
                                        type="text"
                                        value={rowValues[column] ?? ""}
                                        onChange={(e) =>
                                            handleRowChange(column, e.target.value)
                                        }
                                        placeholder={`Enter ${column}`}
                                        className="w-full bg-black border border-white/10 rounded-lg px-3 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-violet-500 transition"
                                    />

                                </div>

                            ))

                        ) : (

                            <p className="text-sm text-gray-500 text-center py-8">
                                Upload a dataset to see its columns.
                            </p>

                        )}

                    </div>


                    <button
                        type="submit"
                        disabled={loading || columns.length === 0}
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition"
                    >

                        {loading ? (
                            <>
                                <LoaderCircle size={17} className="animate-spin" />
                                Adding Row...
                            </>
                        ) : (
                            <>
                                <Plus size={17} />
                                Add New Row
                            </>
                        )}

                    </button>

                </form>

            )}


            {/* =====================================
                ADD COLUMN FORM
            ===================================== */}

            {activeMode === "column" && (

                <form onSubmit={handleAddColumn} className="space-y-5">

                    <div>

                        <h4 className="text-sm font-medium text-gray-200">
                            New Column Details
                        </h4>

                        <p className="text-xs text-gray-500 mt-1">
                            Create a new field across all existing records.
                        </p>

                    </div>


                    {/* COLUMN NAME */}

                    <div>

                        <label className="block text-xs text-gray-400 mb-2">
                            Column Name
                        </label>

                        <input
                            type="text"
                            required
                            value={columnName}
                            onChange={(e) => setColumnName(e.target.value)}
                            placeholder="Example: Department"
                            className="w-full bg-black border border-white/10 rounded-lg px-3 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-violet-500 transition"
                        />

                    </div>


                    {/* DEFAULT VALUE */}

                    <div>

                        <label className="block text-xs text-gray-400 mb-2">
                            Default Value
                        </label>

                        <input
                            type="text"
                            value={defaultValue}
                            onChange={(e) => setDefaultValue(e.target.value)}
                            placeholder="Example: Unknown"
                            className="w-full bg-black border border-white/10 rounded-lg px-3 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-violet-500 transition"
                        />

                        <p className="text-[11px] text-gray-600 mt-2">
                            This value will be assigned to every existing row.
                        </p>

                    </div>


                    {/* COLUMN PREVIEW */}

                    <div className="p-4 rounded-xl bg-black border border-white/10">

                        <div className="flex items-center gap-2 mb-3">

                            <Columns3 size={16} className="text-violet-400" />

                            <span className="text-xs font-medium text-gray-300">
                                Column Preview
                            </span>

                        </div>

                        <div className="flex justify-between text-xs">

                            <span className="text-gray-500">
                                Column Name
                            </span>

                            <span className="text-gray-300">
                                {columnName || "New Column"}
                            </span>

                        </div>

                        <div className="flex justify-between text-xs mt-3">

                            <span className="text-gray-500">
                                Default Value
                            </span>

                            <span className="text-gray-300">
                                {defaultValue || "Empty"}
                            </span>

                        </div>

                    </div>


                    {/* SUBMIT */}

                    <button
                        type="submit"
                        disabled={loading || !columnName.trim()}
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition"
                    >

                        {loading ? (
                            <>
                                <LoaderCircle size={17} className="animate-spin" />
                                Creating Column...
                            </>
                        ) : (
                            <>
                                <Plus size={17} />
                                Create New Column
                            </>
                        )}

                    </button>

                </form>

            )}

        </div>

    );

};

export default AddData;
