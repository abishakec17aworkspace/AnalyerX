
import React, { useState } from "react";

import {
    Pencil,
    FileEdit,
    Columns3,
    LoaderCircle,
    CheckCircle2,
    AlertCircle,
    ArrowRight,
} from "lucide-react";

import { editProcessingData } from "../../services/processingService";


const EditData = ({ datasetId, columns = [], onDataUpdated }) => {

    const [activeMode, setActiveMode] = useState("cell");

    // Edit cell states
    const [rowIndex, setRowIndex] = useState("");
    const [columnName, setColumnName] = useState("");
    const [newValue, setNewValue] = useState("");

    // Rename column states
    const [oldName, setOldName] = useState("");
    const [newName, setNewName] = useState("");

    // Common states
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");


    // =====================================
    // SWITCH MODE
    // =====================================

    const switchMode = (mode) => {

        setActiveMode(mode);
        setSuccess("");
        setError("");

    };


    // =====================================
    // EDIT CELL
    // =====================================

    const handleEditCell = async (e) => {

        e.preventDefault();

        setSuccess("");
        setError("");

        if (!datasetId) {
            setError("Please upload a dataset first.");
            return;
        }

        if (rowIndex === "" || Number(rowIndex) < 0) {
            setError("Enter a valid row index starting from 0.");
            return;
        }

        if (!columnName) {
            setError("Please select a column.");
            return;
        }

        if (newValue.trim() === "") {
            setError("Please enter the new value.");
            return;
        }

        try {

            setLoading(true);

            const result = await editProcessingData({
                dataset_id: datasetId,
                operation: "edit_cell",
                row_index: Number(rowIndex),
                column_name: columnName,
                new_value: newValue,
            });

            setSuccess(result.message || "Cell updated successfully.");

            setNewValue("");

            if (onDataUpdated) {
                onDataUpdated(result);
            }

        } catch (err) {

            console.error("Edit Cell Error:", err);

            setError(
                err.response?.data?.detail ||
                "Unable to update cell. Please try again."
            );

        } finally {

            setLoading(false);

        }

    };


    // =====================================
    // RENAME COLUMN
    // =====================================

    const handleRenameColumn = async (e) => {

        e.preventDefault();

        setSuccess("");
        setError("");

        if (!datasetId) {
            setError("Please upload a dataset first.");
            return;
        }

        if (!oldName) {
            setError("Please select an existing column.");
            return;
        }

        if (!newName.trim()) {
            setError("Enter a new column name.");
            return;
        }

        if (columns.includes(newName.trim())) {
            setError("A column with this name already exists.");
            return;
        }

        if (oldName === newName.trim()) {
            setError("The new name must be different.");
            return;
        }

        try {

            setLoading(true);

            const result = await editProcessingData({
                dataset_id: datasetId,
                operation: "rename_column",
                old_name: oldName,
                new_name: newName.trim(),
            });

            setSuccess(result.message || "Column renamed successfully.");

            setOldName("");
            setNewName("");

            if (onDataUpdated) {
                onDataUpdated(result);
            }

        } catch (err) {

            console.error("Rename Column Error:", err);

            setError(
                err.response?.data?.detail ||
                "Unable to rename column. Please try again."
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
                    Edit Dataset
                </h3>

                <p className="text-xs text-gray-500 mt-1">
                    Modify existing values or update your column names.
                </p>

            </div>


            {/* MODE SELECTOR */}

            <div className="grid grid-cols-2 gap-3">

                <button
                    type="button"
                    onClick={() => switchMode("cell")}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border transition ${
                        activeMode === "cell"
                            ? "bg-violet-500/10 border-violet-500 text-violet-300"
                            : "bg-black border-white/10 text-gray-400 hover:bg-white/5"
                    }`}
                >

                    <FileEdit size={17} />

                    <span className="text-sm font-medium">
                        Edit Cell
                    </span>

                </button>


                <button
                    type="button"
                    onClick={() => switchMode("rename")}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border transition ${
                        activeMode === "rename"
                            ? "bg-violet-500/10 border-violet-500 text-violet-300"
                            : "bg-black border-white/10 text-gray-400 hover:bg-white/5"
                    }`}
                >

                    <Columns3 size={17} />

                    <span className="text-sm font-medium">
                        Rename Column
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
                EDIT CELL FORM
            ===================================== */}

            {activeMode === "cell" && (

                <form onSubmit={handleEditCell} className="space-y-5">

                    <div>

                        <h4 className="text-sm font-medium text-gray-200">
                            Update Existing Cell
                        </h4>

                        <p className="text-xs text-gray-500 mt-1">
                            Specify the row and column you want to modify.
                        </p>

                    </div>


                    {/* ROW INDEX */}

                    <div>

                        <label className="block text-xs text-gray-400 mb-2">
                            Row Index
                        </label>

                        <input
                            type="number"
                            min="0"
                            required
                            value={rowIndex}
                            onChange={(e) => setRowIndex(e.target.value)}
                            placeholder="Example: 0"
                            className="w-full bg-black border border-white/10 rounded-lg px-3 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-violet-500 transition"
                        />

                        <p className="text-[11px] text-gray-600 mt-2">
                            Row indexing starts from 0. The first row is index 0.
                        </p>

                    </div>


                    {/* COLUMN */}

                    <div>

                        <label className="block text-xs text-gray-400 mb-2">
                            Select Column
                        </label>

                        <select
                            required
                            value={columnName}
                            onChange={(e) => setColumnName(e.target.value)}
                            className="w-full bg-black border border-white/10 rounded-lg px-3 py-3 text-sm text-white outline-none focus:border-violet-500 transition"
                        >

                            <option value="" className="bg-black">
                                Choose a column
                            </option>

                            {columns.map((column) => (

                                <option
                                    key={column}
                                    value={column}
                                    className="bg-black"
                                >
                                    {column}
                                </option>

                            ))}

                        </select>

                    </div>


                    {/* NEW VALUE */}

                    <div>

                        <label className="block text-xs text-gray-400 mb-2">
                            New Value
                        </label>

                        <input
                            type="text"
                            required
                            value={newValue}
                            onChange={(e) => setNewValue(e.target.value)}
                            placeholder="Enter updated value"
                            className="w-full bg-black border border-white/10 rounded-lg px-3 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-violet-500 transition"
                        />

                    </div>


                    {/* UPDATE PREVIEW */}

                    <div className="p-4 rounded-xl bg-black border border-white/10">

                        <div className="flex items-center gap-2 mb-3">

                            <Pencil size={16} className="text-violet-400" />

                            <span className="text-xs font-medium text-gray-300">
                                Update Summary
                            </span>

                        </div>

                        <div className="flex justify-between text-xs">

                            <span className="text-gray-500">
                                Row Index
                            </span>

                            <span className="text-gray-300">
                                {rowIndex || "Not selected"}
                            </span>

                        </div>

                        <div className="flex justify-between text-xs mt-3">

                            <span className="text-gray-500">
                                Column
                            </span>

                            <span className="text-gray-300">
                                {columnName || "Not selected"}
                            </span>

                        </div>

                        <div className="flex items-center gap-2 mt-3 text-xs">

                            <span className="text-gray-500">
                                New Value
                            </span>

                            <ArrowRight size={13} className="text-violet-400" />

                            <span className="text-violet-300 break-all">
                                {newValue || "Not entered"}
                            </span>

                        </div>

                    </div>


                    {/* SUBMIT */}

                    <button
                        type="submit"
                        disabled={
                            loading ||
                            !datasetId ||
                            !columnName ||
                            rowIndex === "" ||
                            !newValue.trim()
                        }
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition"
                    >

                        {loading ? (
                            <>
                                <LoaderCircle size={17} className="animate-spin" />
                                Updating Cell...
                            </>
                        ) : (
                            <>
                                <Pencil size={17} />
                                Update Cell
                            </>
                        )}

                    </button>

                </form>

            )}


            {/* =====================================
                RENAME COLUMN FORM
            ===================================== */}

            {activeMode === "rename" && (

                <form onSubmit={handleRenameColumn} className="space-y-5">

                    <div>

                        <h4 className="text-sm font-medium text-gray-200">
                            Rename Existing Column
                        </h4>

                        <p className="text-xs text-gray-500 mt-1">
                            Update a column name while retaining its values.
                        </p>

                    </div>


                    {/* EXISTING COLUMN */}

                    <div>

                        <label className="block text-xs text-gray-400 mb-2">
                            Existing Column
                        </label>

                        <select
                            required
                            value={oldName}
                            onChange={(e) => setOldName(e.target.value)}
                            className="w-full bg-black border border-white/10 rounded-lg px-3 py-3 text-sm text-white outline-none focus:border-violet-500 transition"
                        >

                            <option value="" className="bg-black">
                                Choose existing column
                            </option>

                            {columns.map((column) => (

                                <option
                                    key={column}
                                    value={column}
                                    className="bg-black"
                                >
                                    {column}
                                </option>

                            ))}

                        </select>

                    </div>


                    {/* NEW COLUMN NAME */}

                    <div>

                        <label className="block text-xs text-gray-400 mb-2">
                            New Column Name
                        </label>

                        <input
                            type="text"
                            required
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            placeholder="Enter new column name"
                            className="w-full bg-black border border-white/10 rounded-lg px-3 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-violet-500 transition"
                        />

                    </div>


                    {/* RENAME PREVIEW */}

                    <div className="p-4 rounded-xl bg-black border border-white/10">

                        <div className="flex items-center gap-2 mb-3">

                            <Columns3 size={16} className="text-violet-400" />

                            <span className="text-xs font-medium text-gray-300">
                                Rename Preview
                            </span>

                        </div>

                        <div className="flex items-center flex-wrap gap-2 text-xs">

                            <span className="px-3 py-2 rounded-lg bg-white/5 text-gray-300">
                                {oldName || "Old Name"}
                            </span>

                            <ArrowRight size={15} className="text-violet-400" />

                            <span className="px-3 py-2 rounded-lg bg-violet-500/10 text-violet-300">
                                {newName || "New Name"}
                            </span>

                        </div>

                    </div>


                    {/* SUBMIT */}

                    <button
                        type="submit"
                        disabled={
                            loading ||
                            !datasetId ||
                            !oldName ||
                            !newName.trim() ||
                            columns.includes(newName.trim()) ||
                            oldName === newName.trim()
                        }
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition"
                    >

                        {loading ? (
                            <>
                                <LoaderCircle size={17} className="animate-spin" />
                                Renaming Column...
                            </>
                        ) : (
                            <>
                                <Pencil size={17} />
                                Rename Column
                            </>
                        )}

                    </button>

                </form>

            )}

        </div>

    );

};

export default EditData;
