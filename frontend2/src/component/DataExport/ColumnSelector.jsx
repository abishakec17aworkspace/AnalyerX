
import React, { useMemo, useState } from "react";

import {
    Search,
    Columns3,
    Check,
    X,
    CheckSquare,
    Square,
    Filter,
} from "lucide-react";


const ColumnSelector = ({
    columns = [],
    selectedColumns = [],
    onSelectionChange,
}) => {

    const [searchTerm, setSearchTerm] = useState("");


    // =====================================
    // FILTER COLUMNS
    // =====================================

    const filteredColumns = useMemo(() => {

        return columns.filter((column) =>
            column.toLowerCase().includes(searchTerm.toLowerCase())
        );

    }, [columns, searchTerm]);


    // =====================================
    // TOGGLE COLUMN
    // =====================================

    const toggleColumn = (column) => {

        if (selectedColumns.includes(column)) {

            onSelectionChange(
                selectedColumns.filter((item) => item !== column)
            );

        } else {

            onSelectionChange([
                ...selectedColumns,
                column,
            ]);

        }

    };


    // =====================================
    // SELECT ALL
    // =====================================

    const selectAll = () => {

        onSelectionChange([...columns]);

    };


    // =====================================
    // CLEAR SELECTION
    // =====================================

    const clearSelection = () => {

        onSelectionChange([]);

    };


    // =====================================
    // REMOVE SELECTED COLUMN
    // =====================================

    const removeColumn = (column) => {

        onSelectionChange(
            selectedColumns.filter((item) => item !== column)
        );

    };


    // =====================================
    // DRAG AND DROP REORDER
    // =====================================

    const handleDragStart = (e, index) => {

        e.dataTransfer.setData("text/plain", String(index));
        e.dataTransfer.effectAllowed = "move";

    };


    const handleDragOver = (e) => {

        e.preventDefault();
        e.dataTransfer.dropEffect = "move";

    };


    const handleDrop = (e, targetIndex) => {

        e.preventDefault();

        const fromIndex = Number(
            e.dataTransfer.getData("text/plain")
        );

        if (
            Number.isNaN(fromIndex) ||
            fromIndex < 0 ||
            fromIndex >= selectedColumns.length ||
            fromIndex === targetIndex
        ) {
            return;
        }

        const reorderedColumns = [...selectedColumns];

        const [movedColumn] = reorderedColumns.splice(
            fromIndex,
            1
        );

        reorderedColumns.splice(
            targetIndex,
            0,
            movedColumn
        );

        onSelectionChange(reorderedColumns);

    };


    return (

        <div className="w-full space-y-5">

            {/* HEADER */}

            <div className="flex items-start justify-between gap-3">

                <div>

                    <h3 className="text-sm font-semibold text-white">
                        Select Dataset Columns
                    </h3>

                    <p className="text-xs text-gray-500 mt-1">
                        Choose which columns you want to include in your export.
                    </p>

                </div>

                <div className="p-2.5 rounded-xl bg-violet-500/10 text-violet-400">
                    <Columns3 size={19} />
                </div>

            </div>


            {/* SELECTION SUMMARY */}

            <div className="grid grid-cols-2 gap-3">

                <div className="bg-black border border-white/10 rounded-xl p-3">

                    <p className="text-xs text-gray-500">
                        Total Columns
                    </p>

                    <h3 className="text-xl font-semibold text-white mt-1">
                        {columns.length}
                    </h3>

                </div>


                <div className="bg-black border border-violet-500/20 rounded-xl p-3">

                    <p className="text-xs text-gray-500">
                        Selected Columns
                    </p>

                    <h3 className="text-xl font-semibold text-violet-400 mt-1">
                        {selectedColumns.length}
                    </h3>

                </div>

            </div>


            {/* SEARCH */}

            <div className="relative">

                <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search columns..."
                    className="w-full bg-black border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-violet-500 transition"
                />

            </div>


            {/* SELECTION ACTIONS */}

            <div className="flex items-center justify-between gap-3">

                <div className="flex items-center gap-2 text-xs text-gray-400">

                    <Filter size={14} className="text-violet-400" />

                    {filteredColumns.length} columns found

                </div>


                <div className="flex items-center gap-2">

                    <button
                        type="button"
                        onClick={selectAll}
                        disabled={columns.length === 0}
                        className="flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 disabled:opacity-40"
                    >

                        <CheckSquare size={14} />

                        Select All

                    </button>


                    <span className="text-gray-700">|</span>


                    <button
                        type="button"
                        onClick={clearSelection}
                        disabled={selectedColumns.length === 0}
                        className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white disabled:opacity-40"
                    >

                        <Square size={14} />

                        Clear

                    </button>

                </div>

            </div>


            {/* COLUMN LIST */}

            <div className="border border-white/10 rounded-xl bg-black p-3 max-h-[300px] overflow-y-auto custom-scrollbar">

                {filteredColumns.length > 0 ? (

                    <div className="flex flex-wrap sm:grid-cols-2 gap-2">

                        {filteredColumns.map((column) => {

                            const isSelected = selectedColumns.includes(column);

                            return (

                                <button
                                    type="button"
                                    key={column}
                                    onClick={() => toggleColumn(column)}
                                    className={`flex items-center justify-between gap-3 p-3 rounded-lg border text-left transition ${
                                        isSelected
                                            ? "bg-violet-500/10 border-violet-500/30"
                                            : "bg-[#101010] border-white/5 hover:border-white/20"
                                    }`}
                                >

                                    <span className={`text-xs break-all ${
                                        isSelected
                                            ? "text-violet-300"
                                            : "text-gray-400"
                                    }`}>
                                        {column}
                                    </span>


                                    <span className={`flex items-center justify-center w-5 h-5 rounded-md shrink-0 ${
                                        isSelected
                                            ? "bg-violet-500 text-white"
                                            : "border border-white/20 text-transparent"
                                    }`}>

                                        {isSelected && (
                                            <Check size={13} />
                                        )}

                                    </span>

                                </button>

                            );

                        })}

                    </div>

                ) : (

                    <div className="text-center py-8">

                        <Search
                            size={24}
                            className="mx-auto text-gray-600 mb-3"
                        />

                        <p className="text-sm text-gray-400">
                            No matching columns found.
                        </p>

                    </div>

                )}

            </div>


            {/* SELECTED COLUMN TAGS */}

            <div>

                <div className="flex items-center justify-between mb-3">

                    <h4 className="text-xs font-medium text-gray-300">
                        Selected Columns | Also you can Re-oreder by Draging it. 
                    </h4>

                    <span className="text-xs text-gray-500">
                        {selectedColumns.length} selected
                    </span>

                </div>


                <div className="flex flex-wrap gap-2">

                    {selectedColumns.length > 0 ? (

                        selectedColumns.map((column, index) => (

                            <span
                                key={column}
                                draggable
                                onDragStart={(e) => handleDragStart(e, index)}
                                onDragOver={handleDragOver}
                                onDrop={(e) => handleDrop(e, index)}
                                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-violet-500/10 border border-violet-500/20 text-xs text-violet-300 cursor-grab active:cursor-grabbing hover:border-violet-400/50 transition"
                                title="Drag to reorder"
                            >

                                {column}

                                <button
                                    type="button"
                                    draggable={false}
                                    onClick={() => removeColumn(column)}
                                    className="hover:text-white transition"
                                    title={`Remove ${column}`}
                                >

                                    <X size={13} />

                                </button>

                            </span>

                        ))

                    ) : (

                        <p className="text-xs text-gray-600">
                            No columns selected. Select columns above to continue.
                        </p>

                    )}

                </div>

            </div>


            {/* SELECTION PROGRESS */}

            <div className="pt-2">

                <div className="flex items-center justify-between text-xs mb-2">

                    <span className="text-gray-500">
                        Selection Progress
                    </span>

                    <span className="text-violet-400">
                        {columns.length > 0
                            ? Math.round(
                                (selectedColumns.length / columns.length) * 100
                            )
                            : 0
                        }%
                    </span>

                </div>

                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">

                    <div
                        className="h-full bg-violet-500 rounded-full transition-all"
                        style={{
                            width: `${
                                columns.length > 0
                                    ? (selectedColumns.length / columns.length) * 100
                                    : 0
                            }%`,
                        }}
                    />

                </div>

            </div>

        </div>

    );

};

export default ColumnSelector;
