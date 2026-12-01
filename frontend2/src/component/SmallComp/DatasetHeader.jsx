
import React from "react";

import {
    Database,
    FileText,
    HardDrive,
    RefreshCw,
} from "lucide-react";

import Background from "../../assets/CyberGirl.jpg";

import { useDataset } from "../../context/DatasetContext";


const DatasetHeader = () => {

    const {
        datasetResponse,
        activeDatasetVersion,
        availableVersions,
        isVersionLoading,
        versionError,
        loadDatasetVersion,
    } = useDataset();


    // ==========================================
    // NO DATASET
    // ==========================================

    if (!datasetResponse) {

        return (
            <div className="rounded-2xl bg-gray-900 p-6 text-white">

                <h2 className="text-xl font-semibold">
                    No Dataset Selected
                </h2>

                <p className="mt-2 text-gray-400">
                    Upload a CSV file to view dataset information.
                </p>

            </div>
        );
    }


    // ==========================================
    // DATASET INFORMATION
    // ==========================================

    const {
        filename,
        file_size,
    } = datasetResponse;


    // ==========================================
    // CURRENT DATASET DIMENSIONS
    // ==========================================

    const currentRows =
        datasetResponse.overview?.dataset_size?.total_rows ??
        datasetResponse.rows ??
        0;

    const currentColumns =
        datasetResponse.overview?.dataset_size?.total_columns ??
        datasetResponse.columns ??
        0;


    // ==========================================
    // FILE SIZE FORMATTER
    // ==========================================

    const formatFileSize = (bytes) => {

        if (!bytes) return "0 KB";

        if (bytes < 1024 * 1024) {

            return `${(bytes / 1024).toFixed(2)} KB`;
        }

        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };


    // ==========================================
    // DYNAMIC VERSION LABELS
    // ==========================================

    const getVersionLabel = (version) => {

        if (version === "original") {
            return "Original Dataset";
        }

        if (version === "processed") {
            return "Processed Dataset";
        }

        if (version.startsWith("v")) {
            return `Cleaned Dataset (${version.toUpperCase()})`;
        }

        return version;
    };


    // ==========================================
    // VERSION CHANGE HANDLER
    // ==========================================

    const handleVersionChange = async (event) => {

        const selectedVersion = event.target.value;

        if (selectedVersion === activeDatasetVersion) {
            return;
        }

        await loadDatasetVersion(selectedVersion);
    };


    // ==========================================
    // UI
    // ==========================================

    return (

        <div className="w-full max-w-full overflow-hidden rounded-2xl border border-white/10">

            <div
                className="relative flex min-h-[280px] flex-col justify-between bg-cover bg-center sm:min-h-[320px] lg:min-h-[350px]"
                style={{
                    backgroundImage: `url(${Background})`,
                }}
            >

                {/* Background Overlay */}

                <div className="absolute inset-0 bg-black/30" />


                {/* ==================================
                    HEADER CONTENT
                ================================== */}

                <div className="relative z-10 p-6 sm:p-8">

                    <div className="mb-3 flex items-center gap-2 text-violet-300">

                        <Database size={18} />

                        <span className="text-xs font-semibold uppercase tracking-[3px]">
                            Dataset Overview
                        </span>

                    </div>


                    <h1 className="break-words text-2xl font-bold text-white sm:text-3xl">
                        {filename}
                    </h1>


                    <p className="mt-2 text-sm text-gray-300">
                        {getVersionLabel(activeDatasetVersion)} information
                    </p>


                    {/* ==================================
                        VERSION SELECTOR
                    ================================== */}

                    <div className="mt-6 max-w-xs">

                        <label
                            htmlFor="dataset-version"
                            className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-300"
                        >
                            Dataset Version
                        </label>


                        <div className="relative">

                            <select
                                id="dataset-version"
                                value={activeDatasetVersion}
                                onChange={handleVersionChange}
                                disabled={isVersionLoading}
                                className="w-full appearance-none rounded-xl border border-white/20 bg-black/60 px-4 py-3 pr-10 text-sm font-medium text-white outline-none transition focus:border-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
                            >

                                {availableVersions.map((version) => (

                                    <option
                                        key={version}
                                        value={version}
                                        className="bg-gray-900"
                                    >
                                        {getVersionLabel(version)}
                                    </option>

                                ))}

                            </select>


                            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-violet-300">

                                {isVersionLoading ? (

                                    <RefreshCw
                                        size={16}
                                        className="animate-spin"
                                    />

                                ) : (

                                    <Database size={16} />

                                )}

                            </div>

                        </div>


                        {/* Loading Message */}

                        {isVersionLoading && (

                            <p className="mt-2 text-xs text-violet-300">
                                Loading dataset version...
                            </p>

                        )}


                        {/* Error Message */}

                        {versionError && (

                            <p className="mt-2 text-xs text-red-400">
                                {versionError}
                            </p>

                        )}

                    </div>

                </div>


                {/* ==================================
                    BOTTOM INFORMATION
                ================================== */}

                <div className="relative z-10 grid grid-cols-1 divide-y divide-white/10 border-t border-white/20 bg-white/[0.08] backdrop-blur-xl sm:grid-cols-3 sm:divide-x sm:divide-y-0">


                    {/* FILE NAME */}

                    <div className="flex items-center gap-2 p-5">

                        <FileText
                            className="shrink-0 text-violet-400"
                            size={22}
                        />

                        <div className="min-w-0">

                            <p className="text-xs text-gray-400">
                                File Name
                            </p>

                            <p className="truncate text-sm font-semibold text-white">
                                {filename}
                            </p>

                        </div>

                    </div>


                    {/* FILE SIZE */}

                    <div className="flex items-center gap-3 p-5">

                        <HardDrive
                            className="shrink-0 text-violet-400"
                            size={22}
                        />

                        <div>

                            <p className="text-xs text-gray-400">
                                File Size
                            </p>

                            <p className="text-sm font-semibold text-white">
                                {formatFileSize(file_size)}
                            </p>

                        </div>

                    </div>


                    {/* DATASET SHAPE */}

                    <div className="flex items-center gap-3 p-5">

                        <Database
                            className="shrink-0 text-violet-400"
                            size={22}
                        />

                        <div>

                            <p className="text-xs text-gray-400">
                                Dataset Shape
                            </p>

                            <p className="text-sm font-semibold text-white">
                                {currentRows} Rows × {currentColumns} Columns
                            </p>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
};

export default DatasetHeader;
