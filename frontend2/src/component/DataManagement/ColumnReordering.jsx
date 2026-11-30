
import React, { useEffect, useState } from "react";

import {
    ArrowUp,
    ArrowDown,
    ArrowUpDown,
    GripVertical,
    LoaderCircle,
    CheckCircle2,
    AlertCircle,
    RotateCcw,
    Columns3,
    Move,
} from "lucide-react";

import { reorderProcessingColumns } from "../../services/processingService";


const ColumnReordering = ({
    datasetId,
    columns = [],
    onDataUpdated,
}) => {

    // =====================================
    // STATE
    // =====================================

    const [orderedColumns, setOrderedColumns] = useState([]);

    const [loading, setLoading] = useState(false);

    const [draggedIndex, setDraggedIndex] = useState(null);
    const [dragOverIndex, setDragOverIndex] = useState(null);

    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");


    // =====================================
    // SYNC PARENT COLUMNS
    // =====================================

    useEffect(() => {
        setOrderedColumns([...columns]);
        setDraggedIndex(null);
        setDragOverIndex(null);
    }, [columns]);


    // =====================================
    // MOVE COLUMN USING ARROWS
    // =====================================

    const moveColumn = (index, direction) => {

        const newIndex = index + direction;

        if (
            newIndex < 0 ||
            newIndex >= orderedColumns.length
        ) {
            return;
        }

        const updatedColumns = [...orderedColumns];

        const [movedColumn] = updatedColumns.splice(index, 1);

        updatedColumns.splice(newIndex, 0, movedColumn);

        setOrderedColumns(updatedColumns);

        setSuccess("");
        setError("");
    };


    // =====================================
    // DRAG START
    // =====================================

    const handleDragStart = (event, index) => {

        setDraggedIndex(index);
        setDragOverIndex(index);

        event.dataTransfer.effectAllowed = "move";

        event.dataTransfer.setData(
            "text/plain",
            String(index)
        );
    };


    // =====================================
    // DRAG OVER
    // =====================================

    const handleDragOver = (event, index) => {

        event.preventDefault();

        event.dataTransfer.dropEffect = "move";

        if (dragOverIndex !== index) {
            setDragOverIndex(index);
        }
    };


    // =====================================
    // DROP COLUMN
    // =====================================

    const handleDrop = (event, targetIndex) => {

        event.preventDefault();

        if (
            draggedIndex === null ||
            draggedIndex === targetIndex
        ) {
            setDraggedIndex(null);
            setDragOverIndex(null);
            return;
        }

        const updatedColumns = [...orderedColumns];

        const [movedColumn] = updatedColumns.splice(
            draggedIndex,
            1
        );

        updatedColumns.splice(
            targetIndex,
            0,
            movedColumn
        );

        setOrderedColumns(updatedColumns);

        setDraggedIndex(null);
        setDragOverIndex(null);

        setSuccess("");
        setError("");
    };


    // =====================================
    // DRAG END
    // =====================================

    const handleDragEnd = () => {

        setDraggedIndex(null);
        setDragOverIndex(null);

    };


    // =====================================
    // RESET UI ORDER
    // =====================================

    const resetOrder = () => {

        // Restore the latest original parent order.
        // This does not call the backend.

        setOrderedColumns([...columns]);

        setDraggedIndex(null);
        setDragOverIndex(null);

        setSuccess("");
        setError("");

    };


    // =====================================
    // APPLY COLUMN ORDER
    // =====================================

    const handleApplyOrder = async () => {

        setSuccess("");
        setError("");

        if (!datasetId) {
            setError("Please upload a dataset first.");
            return;
        }

        if (orderedColumns.length === 0) {
            setError("No columns available to reorder.");
            return;
        }

        try {

            setLoading(true);

            const result = await reorderProcessingColumns({
                dataset_id: datasetId,
                columns: orderedColumns,
            });

            setSuccess(
                result.message ||
                "Column order updated successfully."
            );

            if (onDataUpdated) {
                onDataUpdated(result);
            }

        } catch (err) {

            console.error("Column Reordering Error:", err);

            setError(
                err.response?.data?.detail ||
                "Unable to reorder columns. Please try again."
            );

        } finally {

            setLoading(false);

        }
    };


    // =====================================
    // CHECK CHANGES
    // =====================================

    const hasChanges =
        orderedColumns.length !== columns.length ||
        orderedColumns.some(
            (column, index) => column !== columns[index]
        );


    // =====================================
    // UI
    // =====================================

    return (

        <div className="w-full space-y-5">

            {/* HEADER */}

            <div className="flex items-start justify-between gap-3">

                <div>

                    <h3 className="text-base font-semibold text-white">
                        Column Reordering
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                        Drag and drop columns to customize their arrangement.
                    </p>

                </div>

                <div className="rounded-xl bg-violet-500/10 p-2.5 text-violet-400">
                    <Columns3 size={19} />
                </div>

            </div>


            {/* SUCCESS MESSAGE */}

            {success && (

                <div className="flex items-center gap-2 rounded-lg border border-green-500/20 bg-green-500/10 p-3 text-green-400">

                    <CheckCircle2 size={17} />

                    <p className="text-xs">
                        {success}
                    </p>

                </div>

            )}


            {/* ERROR MESSAGE */}

            {error && (

                <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-red-400">

                    <AlertCircle size={17} />

                    <p className="text-xs">
                        {error}
                    </p>

                </div>

            )}


            {/* COLUMN COUNT */}

            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black p-3">

                <div className="flex items-center gap-2">

                    <Columns3 size={17} className="text-violet-400" />

                    <span className="text-sm text-gray-300">
                        Dataset Columns
                    </span>

                </div>

                <span className="text-sm font-semibold text-violet-300">
                    {orderedColumns.length}
                </span>

            </div>


            {/* INSTRUCTIONS */}

            <div className="flex items-center gap-2 rounded-lg border border-violet-500/10 bg-violet-500/5 p-3">

                <Move size={16} className="shrink-0 text-violet-400" />

                <p className="text-xs text-gray-400">
                    Grab the handle and drag a column to its new position.
                </p>

            </div>


            {/* COLUMN LIST */}

            <div className="max-h-[420px] space-y-2 overflow-y-auto pr-2 custom-scrollbar">

                {orderedColumns.length > 0 ? (

                    orderedColumns.map((column, index) => {

                        const isDragging = draggedIndex === index;

                        const isDropTarget =
                            dragOverIndex === index &&
                            draggedIndex !== null &&
                            draggedIndex !== index;

                        return (

                            <div
                                key={column}
                                draggable={!loading}
                                onDragStart={(event) =>
                                    handleDragStart(event, index)
                                }
                                onDragOver={(event) =>
                                    handleDragOver(event, index)
                                }
                                onDrop={(event) =>
                                    handleDrop(event, index)
                                }
                                onDragEnd={handleDragEnd}
                                className={`
                                    group relative flex items-center justify-between gap-3
                                    rounded-xl border p-3
                                    cursor-grab active:cursor-grabbing
                                    transition-all duration-200
                                    ${
                                        isDragging
                                            ? "scale-[0.98] border-violet-400/50 bg-violet-500/10 opacity-40"
                                            : isDropTarget
                                                ? "border-violet-400 bg-violet-500/10 shadow-[0_0_15px_rgba(139,92,246,0.12)]"
                                                : "border-white/10 bg-black hover:border-violet-500/40 hover:bg-white/[0.03]"
                                    }
                                `}
                            >

                                {/* COLUMN INFORMATION */}

                                <div className="flex min-w-0 items-center gap-3">

                                    <GripVertical
                                        size={19}
                                        className="shrink-0 text-gray-600 transition group-hover:text-violet-400"
                                    />

                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/5 text-xs font-medium text-gray-400">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>

                                    <div className="min-w-0">

                                        <p className="truncate text-sm font-medium text-gray-200">
                                            {column}
                                        </p>

                                        <p className="text-[10px] text-gray-600">
                                            Column {index + 1}
                                        </p>

                                    </div>

                                </div>


                                {/* ARROW CONTROLS */}

                                <div
                                    className="flex shrink-0 items-center gap-1"
                                    onDragStart={(event) =>
                                        event.preventDefault()
                                    }
                                >

                                    <button
                                        type="button"
                                        disabled={index === 0 || loading}
                                        onClick={() =>
                                            moveColumn(index, -1)
                                        }
                                        title="Move up"
                                        className="rounded-lg p-2 text-gray-500 transition hover:bg-violet-500/15 hover:text-violet-300 disabled:cursor-not-allowed disabled:opacity-20"
                                    >

                                        <ArrowUp size={15} />

                                    </button>


                                    <button
                                        type="button"
                                        disabled={
                                            index === orderedColumns.length - 1 ||
                                            loading
                                        }
                                        onClick={() =>
                                            moveColumn(index, 1)
                                        }
                                        title="Move down"
                                        className="rounded-lg p-2 text-gray-500 transition hover:bg-violet-500/15 hover:text-violet-300 disabled:cursor-not-allowed disabled:opacity-20"
                                    >

                                        <ArrowDown size={15} />

                                    </button>

                                </div>

                            </div>

                        );
                    })

                ) : (

                    <div className="rounded-xl border border-dashed border-white/10 py-10 text-center">

                        <Columns3
                            size={26}
                            className="mx-auto mb-3 text-gray-600"
                        />

                        <p className="text-sm text-gray-400">
                            No columns available.
                        </p>

                        <p className="mt-1 text-xs text-gray-600">
                            Upload a dataset to organize its columns.
                        </p>

                    </div>

                )}

            </div>


            {/* ARRANGEMENT STATUS */}

            <div className="flex items-center justify-between text-xs">

                <span className="text-gray-500">
                    Arrangement Status
                </span>

                {hasChanges ? (

                    <span className="text-amber-400">
                        Unsaved changes
                    </span>

                ) : (

                    <span className="text-green-400">
                        Original order
                    </span>

                )}

            </div>


            {/* ACTION BUTTONS */}

            <div className="grid grid-cols-2 gap-3">

                {/* RESET UI */}

                <button
                    type="button"
                    onClick={resetOrder}
                    disabled={!hasChanges || loading}
                    className="flex items-center justify-center gap-2 rounded-xl border border-white/10 py-3 text-sm text-gray-300 transition hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-violet-300 disabled:cursor-not-allowed disabled:opacity-40"
                >

                    <RotateCcw size={16} />

                    Reset Order

                </button>


                {/* APPLY ORDER */}

                <button
                    type="button"
                    onClick={handleApplyOrder}
                    disabled={
                        !hasChanges ||
                        loading ||
                        orderedColumns.length === 0
                    }
                    className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 py-3 text-sm font-medium text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
                >

                    {loading ? (

                        <>
                            <LoaderCircle
                                size={16}
                                className="animate-spin"
                            />

                            Applying...
                        </>

                    ) : (

                        <>
                            <ArrowUpDown size={16} />

                            Apply Order
                        </>

                    )}

                </button>

            </div>

        </div>

    );

};

export default ColumnReordering;
