
import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Database, Rows3, Columns3, AlertCircle } from "lucide-react";

import { useDataset } from "../../context/DatasetContext";

import {
    getProcessingData,
} from "../../services/processingService";

import DataManagementBox from "../../component/DataManagement/DataManagementBox";
import DataExportBox from "../../component/DataExport/DataExportBox";


const ProcessingPage = () => {

    const { datasetResponse } = useDataset();

    const datasetId = datasetResponse?.dataset_id;

    const [processingData, setProcessingData] = useState([]);
    const [columns, setColumns] = useState([]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [refreshing, setRefreshing] = useState(false);


    // ==========================================
    // FETCH PROCESSING DATA
    // ==========================================

    const fetchProcessingData = useCallback(async (isRefresh = false) => {

        if (!datasetId) {
            setError("No dataset found. Please upload a CSV file first.");
            setProcessingData([]);
            setColumns([]);
            return;
        }

        try {

            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const response = await getProcessingData(datasetId);

            const rows =
                response.data ||
                response.complete_data ||
                response.rows_data ||
                [];

            const columnNames =
                response.column_names ||
                response.columns_list ||
                (rows.length > 0 ? Object.keys(rows[0]) : []);

            setProcessingData(Array.isArray(rows) ? rows : []);
            setColumns(Array.isArray(columnNames) ? columnNames : []);

        } catch (err) {

            console.error("Processing data fetch error:", err);

            setError(
                err.response?.data?.detail ||
                "Unable to load Processing Studio data."
            );

            setProcessingData([]);
            setColumns([]);

        } finally {

            setLoading(false);
            setRefreshing(false);

        }

    }, [datasetId]);


    // ==========================================
    // INITIAL DATA LOAD
    // ==========================================

    useEffect(() => {
        fetchProcessingData();
    }, [fetchProcessingData]);


    // ==========================================
    // REFRESH AFTER DATA CHANGES
    // ==========================================

    const handleDataUpdated = async () => {
        await fetchProcessingData(true);
    };


    // ==========================================
    // LOADING STATE
    // ==========================================

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
                <div className="flex flex-col items-center gap-4">
                    <RefreshCw className="w-8 h-8 animate-spin text-violet-500" />

                    <p className="text-sm text-gray-500">
                        Loading Processing Studio...
                    </p>
                </div>
            </div>
        );
    }


    // ==========================================
    // MAIN PROCESSING PAGE
    // ==========================================

    return (

        <div className="min-h-screen bg-gray-50 dark:bg-black text-gray-900 dark:text-white p-4 md:p-6 lg:p-8">

            <div className="max-w-7xl mx-auto space-y-7">

                {/* ======================================
                    PAGE HEADER
                ====================================== */}

                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

                    <div>
                        <div className="flex items-center gap-2 mb-2">

                            <Database className="w-5 h-5 text-violet-500" />

                            <span className="text-sm font-medium text-violet-500">
                                ANALYTIC STUDIO
                            </span>

                        </div>

                        <h1 className="text-2xl md:text-3xl font-bold">
                            Processing Studio
                        </h1>

                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                            Manage, modify, organize and export your dataset.
                        </p>
                    </div>

                    <button
                        onClick={() => fetchProcessingData(true)}
                        disabled={refreshing || !datasetId}
                        className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-900 transition disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={refreshing ? "animate-spin" : ""}
                        />

                        <span className="text-sm font-medium">
                            Refresh Data
                        </span>
                    </button>

                </div>


                {/* ======================================
                    ERROR MESSAGE
                ====================================== */}

                {error && (

                    <div className="flex items-start gap-3 p-4 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/20">

                        <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />

                        <div>
                            <p className="font-medium text-red-600 dark:text-red-400">
                                Unable to load dataset
                            </p>

                            <p className="text-sm text-red-500 mt-1">
                                {error}
                            </p>
                        </div>

                    </div>

                )}


                {/* ======================================
                    DATASET INFORMATION
                ====================================== */}

                {datasetId && !error && (

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                        {/* Dataset ID */}

                        <div className="p-5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111]">

                            <div className="flex items-center gap-3 mb-3">

                                <div className="p-2 rounded-lg bg-violet-100 dark:bg-violet-500/10">
                                    <Database className="w-5 h-5 text-violet-500" />
                                </div>

                                <span className="text-sm text-gray-500">
                                    Active Dataset
                                </span>

                            </div>

                            <p className="text-xs font-mono text-gray-700 dark:text-gray-300 break-all">
                                {datasetId}
                            </p>

                        </div>


                        {/* Total Rows */}

                        <div className="p-5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111]">

                            <div className="flex items-center gap-3 mb-3">

                                <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-500/10">
                                    <Rows3 className="w-5 h-5 text-blue-500" />
                                </div>

                                <span className="text-sm text-gray-500">
                                    Total Rows
                                </span>

                            </div>

                            <p className="text-2xl font-bold">
                                {processingData.length.toLocaleString()}
                            </p>

                        </div>


                        {/* Total Columns */}

                        <div className="p-5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111]">

                            <div className="flex items-center gap-3 mb-3">

                                <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-500/10">
                                    <Columns3 className="w-5 h-5 text-emerald-500" />
                                </div>

                                <span className="text-sm text-gray-500">
                                    Total Columns
                                </span>

                            </div>

                            <p className="text-2xl font-bold">
                                {columns.length.toLocaleString()}
                            </p>

                        </div>

                    </div>

                )}


                {/* ======================================
                    NO DATA STATE
                ====================================== */}

                {!datasetId && (

                    <div className="p-10 text-center rounded-xl border border-dashed border-gray-300 dark:border-gray-700">

                        <Database className="w-10 h-10 mx-auto text-gray-400 mb-4" />

                        <h2 className="text-lg font-semibold">
                            No Dataset Available
                        </h2>

                        <p className="text-sm text-gray-500 mt-2">
                            Upload a CSV dataset before using Processing Studio.
                        </p>

                    </div>

                )}


                {/* ======================================
                    DATA MANAGEMENT MODULE
                ====================================== */}

                {datasetId && !error && (

                    <section className="space-y-4">

                        <div>
                            <h2 className="text-xl font-semibold">
                                Data Management
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                Add records, edit existing data and organize columns.
                            </p>
                        </div>

                        <DataManagementBox
                            datasetId={datasetId}
                            columns={columns}
                            onDataUpdated={handleDataUpdated}
                        />

                    </section>

                )}


                {/* ======================================
                    DATA EXPORT MODULE
                ====================================== */}

                {datasetId && !error && (

                    <section className="space-y-4">

                        <div>
                            <h2 className="text-xl font-semibold">
                                Data Export
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                Select columns, preview your data and export your dataset.
                            </p>
                        </div>

                        <DataExportBox
                            datasetId={datasetId}
                            columns={columns}
                            data={processingData}
                        />

                    </section>

                )}

            </div>

        </div>

    );

};

export default ProcessingPage;
