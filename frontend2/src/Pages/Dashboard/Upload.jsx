
import React, { useRef, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import {
    UploadCloud,
    FileSpreadsheet,
    X,
    CheckCircle2,
    AlertCircle,
    LoaderCircle,
    FileUp,
    Database,
    ArrowRight
} from "lucide-react";

import { useDataset } from "../../context/DatasetContext";

const Upload = () => {

    const fileInputRef = useRef(null);

    const [file, setFile] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const [loading, setLoading] = useState(false);
    const [cleanedOutput, setCleanedOutput] = useState(null);

    const { saveDataset } = useDataset();

    const navigate = useNavigate();

    

    // --------------------------------
    // FILE VALIDATION
    // --------------------------------

    const validateFile = (selectedFile) => {

        setError("");
        setSuccess(false);

        if (!selectedFile) return;

        if (!selectedFile.name.toLowerCase().endsWith(".csv")) {
            setError("Please select a valid CSV file.");
            setFile(null);

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }

            return;
        }

        setFile(selectedFile);
    };

    // --------------------------------
    // FILE SELECTION
    // --------------------------------

    const handleFileChange = (event) => {
        validateFile(event.target.files?.[0]);
    };

    // --------------------------------
    // DRAG AND DROP
    // --------------------------------

    const handleDragOver = (event) => {
        event.preventDefault();
        if (!loading) setDragActive(true);
    };

    const handleDragLeave = (event) => {
        event.preventDefault();
        setDragActive(false);
    };

    const handleDrop = (event) => {
        event.preventDefault();
        setDragActive(false);

        if (loading) return;

        const droppedFile = event.dataTransfer.files?.[0];

        validateFile(droppedFile);
    };

    // --------------------------------
    // UPLOAD DATASET
    // --------------------------------

    const handleUpload = async () => {

        if (!file || loading) {
            setError("Please select a CSV file first.");
            return;
        }

        const formData = new FormData();

        formData.append("dataset", file);

        try {

            setLoading(true);
            setError("");
            setSuccess(false);

            const response = await axios.post(
                "http://127.0.0.1:8000/Upload/",
                formData,
                {
                    timeout: 120000
                }
            );

            console.log("Backend Response:", response.data);

            if (response.data?.success) {

                // Save complete response to DatasetContext
                saveDataset(response.data);

                // Persist response for Cleaning Studio
                sessionStorage.setItem(
                    "uploadeddata",
                    JSON.stringify(response.data)
                );

                setSuccess(true);

                console.log("Dataset saved successfully!");

                // Navigate to overview
                navigate("/dashboard/overview");

            } else {

                setError(
                    response.data?.message ||
                    "Dataset upload was unsuccessful."
                );

            }

        } catch (err) {

            console.error("Upload Error:", err);

            setError(
                err.response?.data?.detail ||
                err.response?.data?.message ||
                "Something went wrong while uploading your CSV file."
            );

        } finally {

            setLoading(false);

        }
    };

    // --------------------------------
    // REMOVE FILE
    // --------------------------------

    const removeFile = () => {

        setFile(null);
        setError("");
        setSuccess(false);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }

    };


    

    // --------------------------------
    // UI
    // --------------------------------

    return (

        <div className="w-full min-h-[calc(100vh-80px)] bg-[#090a0d] p-5 md:p-8 flex items-center justify-center">

            <div className="w-full max-w-3xl">

                {/* HEADER */}

                <div className="mb-8 text-center">

                    <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/[0.08]">

                        <Database
                            size={30}
                            className="text-violet-400"
                        />

                    </div>

                    <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white">
                        Upload Your Dataset
                    </h1>

                    <p className="mt-3 text-sm text-gray-500 max-w-lg mx-auto leading-relaxed">
                        Import your CSV dataset into Analytic Studio and transform raw data into meaningful analytical insights.
                    </p>

                </div>

                {/* UPLOAD CARD */}

                <div className="rounded-2xl border border-white/[0.08] bg-[#111318] p-5 md:p-8 shadow-2xl shadow-black/20">

                    {/* UPLOAD AREA */}

                    <div
                        onClick={() => {
                            if (!loading) fileInputRef.current?.click();
                        }}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`
                            relative flex min-h-[270px] flex-col items-center justify-center
                            rounded-xl border-2 border-dashed p-8 text-center
                            transition-all duration-300
                            ${loading ? "cursor-not-allowed opacity-60" : "cursor-pointer"}
                            ${
                                dragActive
                                    ? "border-violet-400 bg-violet-500/[0.08]"
                                    : "border-white/10 bg-[#0b0d12] hover:border-violet-500/50 hover:bg-violet-500/[0.03]"
                            }
                        `}
                    >

                        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10 border border-violet-500/20">

                            <UploadCloud
                                size={32}
                                className="text-violet-400"
                            />

                        </div>

                        <h3 className="text-base font-semibold text-gray-200">
                            {dragActive
                                ? "Drop your file here"
                                : "Drag and drop your CSV file"}
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            or click below to browse your files
                        </p>

                        <button
                            type="button"
                            disabled={loading}
                            onClick={(event) => {
                                event.stopPropagation();
                                fileInputRef.current?.click();
                            }}
                            className="mt-6 flex items-center gap-2 rounded-lg border border-violet-500/30 bg-violet-500/10 px-5 py-2.5 text-sm font-medium text-violet-300 transition hover:bg-violet-500/20 disabled:opacity-50"
                        >

                            <FileUp size={17} />

                            Browse Files

                        </button>

                        <p className="mt-5 text-xs text-gray-600">
                            Supported format: CSV (.csv)
                        </p>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".csv,text/csv"
                            onChange={handleFileChange}
                            disabled={loading}
                            className="hidden"
                        />

                    </div>

                    {/* SELECTED FILE */}

                    {file && (

                        <div className="mt-5 rounded-xl border border-violet-500/20 bg-violet-500/[0.04] p-4">

                            <div className="flex items-center justify-between gap-4">

                                <div className="flex min-w-0 items-center gap-3">

                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-500/10">

                                        <FileSpreadsheet
                                            size={23}
                                            className="text-green-400"
                                        />

                                    </div>

                                    <div className="min-w-0">

                                        <p className="truncate text-sm font-medium text-gray-200">
                                            {file.name}
                                        </p>

                                        <p className="mt-1 text-xs text-gray-500">
                                            {(file.size / 1024).toFixed(2)} KB
                                            <span className="mx-2 text-gray-700">•</span>
                                            CSV File
                                        </p>

                                    </div>

                                </div>

                                <button
                                    type="button"
                                    onClick={removeFile}
                                    disabled={loading}
                                    className="rounded-lg p-2 text-gray-500 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-40"
                                    title="Remove file"
                                >

                                    <X size={19} />

                                </button>

                            </div>

                            <div className="mt-4 flex items-center gap-2 text-xs text-green-400">

                                <CheckCircle2 size={14} />

                                File ready for upload

                            </div>

                        </div>

                    )}

                    {/* ERROR */}

                    {error && (

                        <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-4">

                            <AlertCircle
                                size={19}
                                className="shrink-0 text-red-400"
                            />

                            <p className="text-sm text-red-400">
                                {error}
                            </p>

                        </div>

                    )}

                    {/* SUCCESS */}

                    {success && (

                        <div className="mt-5 flex items-center gap-3 rounded-xl border border-green-500/20 bg-green-500/[0.06] p-4">

                            <CheckCircle2
                                size={19}
                                className="text-green-400"
                            />

                            <p className="text-sm text-green-400">
                                Dataset uploaded successfully!
                            </p>

                        </div>

                    )}

                    {/* UPLOAD BUTTON */}

                    <button
                        type="button"
                        onClick={handleUpload}
                        disabled={!file || loading}
                        className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-violet-600 px-6 py-4 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:bg-[#292936] disabled:text-gray-500"
                    >

                        {loading ? (

                            <>
                                <LoaderCircle
                                    size={19}
                                    className="animate-spin"
                                />

                                Uploading Dataset...

                            </>

                        ) : (

                            <>
                                <UploadCloud size={19} />

                                Upload Dataset

                                <ArrowRight size={17} />

                            </>

                        )}

                    </button>

                    {/* FOOTER */}

                    <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t border-white/[0.06] pt-5">

                        <div className="flex items-center gap-2 text-xs text-gray-500">

                            <CheckCircle2
                                size={14}
                                className="text-green-500"
                            />

                            CSV Format

                        </div>

                        <div className="flex items-center gap-2 text-xs text-gray-500">

                            <Database
                                size={14}
                                className="text-violet-400"
                            />

                            Automated Processing

                        </div>

                    </div>

                </div>

                {/* BOTTOM TEXT */}

                <p className="mt-6 text-center text-xs text-gray-600">
                    Powered by Analytic Studio · Data Analysis & Visualization
                </p>

            </div>

        </div>

    );

};

export default Upload;
