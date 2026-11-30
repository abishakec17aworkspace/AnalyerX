
import { useEffect, useMemo, useState } from "react";
import { Download, FileSpreadsheet, RefreshCw, AlertCircle } from "lucide-react";

import ColumnSelector from "./ColumnSelector";
import ExportPreview from "./ExportPreview";
import ExportOptions from "./ExportOptions";

import { exportSelectedColumns } from "../../services/processingService";


const DataExportBox = ({
    datasetId,
    columns = [],
    data = [],
}) => {

    // ==========================================
    // STATE
    // ==========================================

    const [selectedColumns, setSelectedColumns] = useState([]);
    const [format, setFormat] = useState("csv");
    const [fileName, setFileName] = useState("AnalyticStudio_Selected_Data");
    const [exporting, setExporting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");


    // ==========================================
    // SYNC COLUMNS
    // ==========================================

    useEffect(() => {
        setSelectedColumns(columns);
    }, [columns]);


    // ==========================================
    // SELECTED DATA
    // ==========================================

    const selectedData = useMemo(() => {
        return data.map((row) => {
            const filteredRow = {};

            selectedColumns.forEach((column) => {
                filteredRow[column] = row[column];
            });

            return filteredRow;
        });
    }, [data, selectedColumns]);


    // ==========================================
    // EXPORT HANDLER
    // ==========================================

    const handleExport = async () => {

        setError("");
        setSuccess("");

        // Validate dataset
        if (!datasetId) {
            setError("Dataset ID is missing. Please upload a dataset again.");
            return;
        }

        // Validate selected columns
        if (!selectedColumns || selectedColumns.length === 0) {
            setError("Please select at least one column to export.");
            return;
        }

        // Validate filename
        const cleanFileName = fileName.trim();

        if (!cleanFileName) {
            setError("Please enter a valid file name.");
            return;
        }

        try {

            setExporting(true);

            // IMPORTANT:
            // Backend expects selected_columns, NOT columns.
            const payload = {
                dataset_id: datasetId,
                selected_columns: selectedColumns,
                format: format.toLowerCase(),
            };

            const blob = await exportSelectedColumns(payload);

            if (!(blob instanceof Blob) || blob.size === 0) {
                throw new Error("The exported file is empty.");
            }

            // ==================================
            // DOWNLOAD FILE
            // ==================================

            const extension = format === "xlsx" ? "xlsx" : "csv";

            const mimeType =
                format === "xlsx"
                    ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    : "text/csv;charset=utf-8";

            const fileBlob = new Blob([blob], {
                type: mimeType,
            });

            const downloadUrl = window.URL.createObjectURL(fileBlob);

            const link = document.createElement("a");

            link.href = downloadUrl;
            link.download = `${cleanFileName}.${extension}`;

            document.body.appendChild(link);
            link.click();

            document.body.removeChild(link);
            window.URL.revokeObjectURL(downloadUrl);

            setSuccess("Your selected columns were exported successfully.");

        } catch (err) {

            console.error("Export error:", err);

            const backendMessage =
                err.response?.data?.detail ||
                err.message ||
                "Unable to export selected columns.";

            setError(
                typeof backendMessage === "string"
                    ? backendMessage
                    : "Export failed. Please try again."
            );

        } finally {
            setExporting(false);
        }
    };


    // ==========================================
    // CLEAR SELECTION
    // ==========================================

    const handleClearSelection = () => {
        setSelectedColumns([]);
        setError("");
        setSuccess("");
    };


    // ==========================================
    // SELECT ALL
    // ==========================================

    const handleSelectAll = () => {
        setSelectedColumns(columns);
        setError("");
        setSuccess("");
    };


    // ==========================================
    // UI
    // ==========================================

    return (
        <div className="w-full space-y-6 rounded-2xl border border-white/10 bg-[#111111] p-5 text-white md:p-6">

            {/* HEADER */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                <div className="flex items-center gap-3">

                    <div className="rounded-xl bg-violet-500/15 p-3">
                        <FileSpreadsheet
                            size={22}
                            className="text-violet-400"
                        />
                    </div>

                    <div>
                        <h2 className="text-lg font-semibold">
                            Data Export Studio
                        </h2>

                        <p className="text-sm text-gray-400">
                            Select columns and export your processed dataset.
                        </p>
                    </div>

                </div>

                <div className="text-sm text-gray-400">
                    {selectedColumns.length} / {columns.length} columns selected
                </div>

            </div>


            {/* COLUMN SELECTOR */}
            <div className="rounded-xl border border-white/10 bg-[#181818] p-4">

                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

                    <h3 className="font-medium">
                        Select Columns
                    </h3>

                    <div className="flex gap-2">

                        <button
                            type="button"
                            onClick={handleSelectAll}
                            disabled={columns.length === 0}
                            className="text-xs text-violet-400 hover:text-violet-300 disabled:opacity-40"
                        >
                            Select All
                        </button>

                        <span className="text-gray-600">|</span>

                        <button
                            type="button"
                            onClick={handleClearSelection}
                            className="text-xs text-gray-400 hover:text-white"
                        >
                            Clear All
                        </button>

                    </div>

                </div>

                <ColumnSelector
                    columns={columns}
                    selectedColumns={selectedColumns}
                    onSelectionChange={setSelectedColumns}
                />

            </div>


            {/* EXPORT PREVIEW */}
            <div className="rounded-xl border border-white/10 bg-[#181818] p-4">

                <h3 className="mb-4 font-medium">
                    Export Preview
                </h3>

                <ExportPreview
                    data={selectedData}
                    selectedColumns={selectedColumns}
                    maxRows={5}
                />

            </div>


            {/* EXPORT OPTIONS */}
            <div className="rounded-xl border border-white/10 bg-[#181818] p-4">

                <h3 className="mb-4 font-medium">
                    Export Configuration
                </h3>

                <ExportOptions
                    format={format}
                    onFormatChange={setFormat}
                    fileName={fileName}
                    onFileNameChange={setFileName}
                    onExport={handleExport}
                    exporting={exporting}
                    disabled={
                        !datasetId ||
                        selectedColumns.length === 0 ||
                        columns.length === 0
                    }
                />

            </div>


            {/* ERROR MESSAGE */}
            {error && (
                <div className="flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">

                    <AlertCircle size={18} className="mt-0.5 shrink-0" />

                    <p>{error}</p>

                </div>
            )}


            {/* SUCCESS MESSAGE */}
            {success && (
                <div className="rounded-lg border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-400">
                    {success}
                </div>
            )}


            {/* EXPORT BUTTON */}
            <div className="flex justify-end">

                <button
                    type="button"
                    onClick={handleExport}
                    disabled={
                        exporting ||
                        !datasetId ||
                        selectedColumns.length === 0
                    }
                    className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
                >

                    {exporting ? (
                        <>
                            <RefreshCw size={17} className="animate-spin" />
                            Exporting...
                        </>
                    ) : (
                        <>
                            <Download size={17} />
                            Export Selected Data
                        </>
                    )}

                </button>

            </div>

        </div>
    );
};

export default DataExportBox;
