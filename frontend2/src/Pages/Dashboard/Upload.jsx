
import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../services/api";

import {
  UploadCloud,
  FileSpreadsheet,
  X,
  LoaderCircle,
  ArrowRight,
} from "lucide-react";

import { useDataset } from "../../context/DatasetContext";
import uploadBackground from "../../assets/Abstract.jpg";

const Upload = () => {
  const navigate = useNavigate();
  const { saveDataset } = useDataset();

  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Select CSV file
  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    setError("");
    setSuccess("");

    if (!selectedFile.name.toLowerCase().endsWith(".csv")) {
      setFile(null);
      setError("Please select a valid CSV file.");
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
  };

  // Drag and drop
  const handleDragOver = (event) => {
    event.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setDragActive(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragActive(false);

    const droppedFile = event.dataTransfer.files?.[0];

    if (!droppedFile) return;

    setError("");
    setSuccess("");

    if (!droppedFile.name.toLowerCase().endsWith(".csv")) {
      setFile(null);
      setError("Please drop a valid CSV file.");
      return;
    }

    setFile(droppedFile);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Remove selected file
  const removeFile = () => {
    setFile(null);
    setError("");
    setSuccess("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Upload CSV to FastAPI
  const handleUpload = async () => {
    if (!file) {
      setError("Please select a CSV file first.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("dataset", file);

      const response = await API.post("/Upload/", formData);

      if (response.data?.success) {
        saveDataset(response.data);

        sessionStorage.setItem(
          "uploadeddata",
          JSON.stringify(response.data)
        );

        setSuccess("Dataset uploaded successfully!");

        navigate("/dashboard/overview");
      } else {
        setError(
          response.data?.message || "Dataset upload failed."
        );
      }
    } catch (err) {
      console.error("Upload Error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to upload dataset. Please check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative min-h-screen w-full scale-95 -mt-8 overflow-hidden bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `url(${uploadBackground})`,
      }}
    >
      {/* Dark Background Overlay */}
      <div className="absolute inset-0 bg-black/20" />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-black/60" />

      {/* Main Content */}
      <div className="relative z-10 mx-auto flex min-h-screen w-[75%] max-w-7xl flex-col items-center justify-center gap-16 px-6 py-12 lg:flex-row lg:gap-6 lg:px-12">

        {/* LEFT SIDE - GLASS UPLOAD BOX */}
        <div className="flex w-full justify-center lg:w-1/2 lg:justify-start">

          <div className="w-[70vh] max-w-xl rounded-3xl border border-white/25 bg-black/[0.15] p-7 shadow-2xl backdrop-blur-2xl sm:p-9">

            {/* Upload Heading */}
            <div className="mb-8 text-center">

              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
                <UploadCloud size={28} className="text-white" />
              </div>

              <h2 className="text-2xl font-semibold text-white">
                Upload Dataset
              </h2>

              <p className="mt-2 text-sm text-white/60">
                Select a CSV file to get started
              </p>

            </div>

            {/* Drag and Drop Area */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`flex min-h-36  cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-6 text-center transition-all duration-300 ${
                dragActive
                  ? "border-violet-300 bg-violet-400/20"
                  : "border-white/35 bg-white/[0.04] hover:border-violet-300/80 hover:bg-white/[0.09]"
              }`}
            >

              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileChange}
                className="hidden"
              />

              {file ? (
                <>
                  <FileSpreadsheet
                    size={38}
                    className="mb-3 text-violet-300"
                  />

                  <p className="max-w-full break-all text-sm font-medium text-white">
                    {file.name}
                  </p>

                  <p className="mt-2 text-xs text-white/50">
                    {(file.size / 1024).toFixed(2)} KB
                  </p>
                </>
              ) : (
                <>
                  <UploadCloud
                    size={38}
                    className="mb-4 text-white/80"
                  />

                  <p className="text-sm font-medium text-white">
                    Drag and drop your CSV file here
                  </p>

                  <p className="mt-2 text-xs text-white/50">
                    or click to browse files
                  </p>
                </>
              )}

            </div>

            {/* Selected File */}
            {file && (
              <div className="mt-4 flex items-center justify-between rounded-xl border border-white/15 bg-white/[0.08] px-4 py-3">

                <div className="flex min-w-0 items-center gap-3">
                  <FileSpreadsheet
                    size={20}
                    className="shrink-0 text-violet-300"
                  />

                  <span className="truncate text-sm text-white/80">
                    {file.name}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={removeFile}
                  disabled={loading}
                  className="ml-3 text-white/60 transition hover:text-red-400"
                >
                  <X size={18} />
                </button>

              </div>
            )}

            {/* Error Message */}
            {error && (
              <p className="mt-4 rounded-lg border border-red-400/20 bg-red-400/10 px-3 py-2 text-sm text-red-300">
                {error}
              </p>
            )}

            {/* Success Message */}
            {success && (
              <p className="mt-4 rounded-lg border border-green-400/20 bg-green-400/10 px-3 py-2 text-sm text-green-300">
                {success}
              </p>
            )}

            {/* Upload Button */}
            <button
              type="button"
              onClick={handleUpload}
              disabled={!file || loading}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 py-3.5 font-medium text-white shadow-lg shadow-violet-500/20 transition-all duration-300 hover:bg-violet-600 disabled:cursor-not-allowed disabled:opacity-50"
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
                  Upload Dataset
                  <ArrowRight size={18} />
                </>
              )}

            </button>

            <p className="mt-5 text-center text-xs text-white/45">
              Supported format: CSV
            </p>

          </div>

        </div>

        {/* RIGHT SIDE - TEXT CONTENT */}
        <div className="flex w-full flex-col justify-center text-white lg:w-1/2 lg:pl-10">

          <div className="max-w-xl">

            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-violet-400" />

              <span className="text-xs font-medium tracking-wider text-white/80">
                ANALYTIC STUDIO
              </span>
            </div>

            <h1 className="text-5xl font-semibold leading-tight tracking-tight sm:text-6xl lg:text-7xl">
              Turn Data
              <br />
              Into <span className="text-violet-300">Insights.</span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-7 text-white/75 sm:text-lg">
              Your data holds valuable insights.
              Upload your CSV dataset and discover
              meaningful patterns with Analytic Studio.
            </p>

            <div className="mt-8 flex items-center gap-3 text-sm text-white/60">
              <span className="h-2 w-2 rounded-full bg-violet-400" />

              Smart Data Analysis · Simplified
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default Upload;
