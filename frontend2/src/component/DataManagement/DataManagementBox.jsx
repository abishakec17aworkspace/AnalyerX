
import React from "react";

import {
    Database,
    Plus,
    Pencil,
    ArrowUpDown,
    Rows3,
    Columns3,
} from "lucide-react";

import AddData from "./AddData";
import EditData from "./EditData";
import ColumnReordering from "./ColumnReordering";


const DataManagementBox = ({
    datasetId,
    columns = [],
    onDataUpdated,
}) => {

    // =====================================
    // HANDLE UPDATED DATA
    // =====================================

    const handleDataUpdated = (result) => {

        if (onDataUpdated) {
            onDataUpdated(result);
        }

    };


    // =====================================
    // MODULE CONFIGURATION
    // =====================================

    const modules = [
        {
            id: "add",
            title: "Add Data",
            description: "Insert new rows and columns into your dataset.",
            icon: <Plus size={19} />,
            accent: "text-emerald-400",
            background: "bg-emerald-500/10",
            border: "border-emerald-500/10",
            component: (
                <AddData
                    datasetId={datasetId}
                    columns={columns}
                    onDataUpdated={handleDataUpdated}
                />
            ),
        },
        {
            id: "edit",
            title: "Edit Data",
            description: "Modify cell values and rename existing columns.",
            icon: <Pencil size={19} />,
            accent: "text-blue-400",
            background: "bg-blue-500/10",
            border: "border-blue-500/10",
            component: (
                <EditData
                    datasetId={datasetId}
                    columns={columns}
                    onDataUpdated={handleDataUpdated}
                />
            ),
        },
        {
            id: "reorder",
            title: "Column Reordering",
            description: "Arrange your dataset columns using drag and drop.",
            icon: <ArrowUpDown size={19} />,
            accent: "text-violet-400",
            background: "bg-violet-500/10",
            border: "border-violet-500/10",
            component: (
                <ColumnReordering
                    datasetId={datasetId}
                    columns={columns}
                    onDataUpdated={handleDataUpdated}
                />
            ),
        },
    ];


    // =====================================
    // UI
    // =====================================

    return (

        <section className="w-full space-y-6">

            {/* =====================================
                HEADER
            ===================================== */}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div className="flex items-center gap-3">

                    <div className="rounded-xl border border-violet-500/10 bg-violet-500/10 p-3 text-violet-400">
                        <Database size={22} />
                    </div>

                    <div>

                        <h2 className="text-lg font-semibold text-white">
                            Data Management
                        </h2>

                        <p className="mt-1 text-xs text-gray-500">
                            Add, modify and organize your dataset.
                        </p>

                    </div>

                </div>


                {/* DATASET SUMMARY */}

                <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-[#101010] px-4 py-3">

                    <div className="flex items-center gap-2">

                        <Columns3
                            size={16}
                            className="text-violet-400"
                        />

                        <span className="text-xs text-gray-400">
                            Columns
                        </span>

                    </div>

                    <span className="text-sm font-semibold text-white">
                        {columns.length}
                    </span>

                </div>

            </div>


            {/* =====================================
                MODULE GRID
            ===================================== */}

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                {modules.map((module) => (

                    <div
                        key={module.id}
                        className={`
                            min-w-0 overflow-hidden
                            rounded-2xl border border-white/10
                            bg-[#101010]
                            transition-all duration-300
                            hover:border-white/20
                            ${
                                module.id === "reorder"
                                    ? "xl:col-span-2"
                                    : ""
                            }
                        `}
                    >

                        {/* MODULE HEADER */}

                        <div className="flex items-start gap-3 border-b border-white/5 p-5">

                            <div className={`rounded-xl p-3 ${module.background} ${module.accent}`}>
                                {module.icon}
                            </div>

                            <div className="min-w-0">

                                <h3 className="text-sm font-semibold text-white">
                                    {module.title}
                                </h3>

                                <p className="mt-1 text-xs leading-relaxed text-gray-500">
                                    {module.description}
                                </p>

                            </div>

                        </div>


                        {/* MODULE CONTENT */}

                        <div className="min-w-0 p-5">

                            {module.component}

                        </div>

                    </div>

                ))}

            </div>


            {/* =====================================
                FOOTER
            ===================================== */}

            <div className="flex items-start gap-2 rounded-xl border border-white/5 bg-[#101010] p-4">

                <Rows3
                    size={16}
                    className="mt-0.5 shrink-0 text-violet-400"
                />

                <p className="text-xs leading-relaxed text-gray-500">
                    Changes are applied to your processed dataset.
                    Review your modifications before exporting the final data.
                </p>

            </div>

        </section>

    );

};

export default DataManagementBox;
