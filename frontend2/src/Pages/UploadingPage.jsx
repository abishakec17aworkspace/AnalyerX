
import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Database,
  Upload,
  FileSpreadsheet,
  FileUp,
  X,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  FolderOpen,
  ShieldCheck,
  Table2,
  LoaderCircle,
} from "lucide-react";

const UploadPage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Select and validate CSV
  const handleFile = (selectedFile) => {
    setError("");
    setSuccess(false);

    if (!selectedFile) return;

    if (!selectedFile.name.toLowerCase().endsWith(".csv")) {
      setFile(null);
      setError("Invalid file format. Please upload a CSV file.");
      return;
    }

    setFile(selectedFile);
  };

  // File input
  const handleFileChange = (e) => {
    handleFile(e.target.files[0]);
    e.target.value = "";
  };

  // Drag events
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    handleFile(droppedFile);
  };

  // Remove selected file
  const removeFile = () => {
    setFile(null);
    setError("");
    setSuccess(false);
  };

  // Upload CSV to FastAPI
  const handleUpload = async () => {
    if (!file) {
      setError("Please select a CSV file first.");
      return;
    }

    setIsUploading(true);
    setError("");
    setSuccess(false);

    try {
      const formData = new FormData();

      // Backend expects multipart field: dataset
      formData.append("dataset", file);

      const response = await fetch("http://127.0.0.1:8000/Upload/", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);

        throw new Error(
          errorData?.detail || "Unable to upload your dataset."
        );
      }

      const data = await response.json();

      // Save backend response for other dashboard pages
      sessionStorage.setItem("uploadeddata", JSON.stringify(data));

      // Save original filename
      sessionStorage.setItem("filename", file.name);

      setSuccess(true);

      // Open the dashboard after successful upload
      setTimeout(() => {
        navigate("/Dashboard");
      }, 800);

    } catch (err) {
      setError(
        err.message || "Something went wrong while uploading."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const formatSize = (size) => {
    if (size < 1024) return `${size} Bytes`;
    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(2)} KB`;
    }
    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="min-h-screen bg-black text-white">

      {/* NAVBAR */}
      <nav className="h-20 border-b border-white/10 bg-black/80 backdrop-blur-xl px-6 lg:px-12 flex items-center justify-between">

        <div className="flex items-center gap-3">

          <div className="w-10 h-10 rounded-xl bg-white text-black flex items-center justify-center">
            <Database size={23} />
          </div>

          <div>
            <h1 className="text-xl font-bold">
              Analyxer <span className="text-neutral-400">X</span>
            </h1>
            <p className="text-[10px] tracking-[3px] text-neutral-500 uppercase">
              Data Intelligence
            </p>
          </div>

        </div>

        <div className="hidden sm:flex items-center gap-2 text-xs text-neutral-500">
          <ShieldCheck size={16} />
          Secure Dataset Workspace
        </div>

      </nav>

      {/* MAIN CONTENT */}
      <main className="max-w-5xl mx-auto px-6 py-16 lg:py-24">

        {/* HEADING */}
        <div className="text-center max-w-2xl mx-auto mb-12">

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 bg-white/5 text-neutral-300 text-xs font-semibold mb-7">
            <Upload size={15} />
            DATASET UPLOAD
          </div>

          <h2 className="text-4xl sm:text-5xl font-bold tracking-tight">
            Bring Your Data
            <span className="text-neutral-500"> Into Focus.</span>
          </h2>

          <p className="text-neutral-400 leading-7 mt-6">
            Upload your CSV dataset to begin cleaning, processing,
            exploring and discovering meaningful insights.
          </p>

        </div>

        {/* UPLOAD CARD */}
        <div className="bg-[#101010] border border-white/10 rounded-3xl p-5 sm:p-9 shadow-2xl">

          {/* DROP ZONE */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => !file && fileInputRef.current?.click()}
            className={`relative min-h-[300px] rounded-2xl border-2 border-dashed flex flex-col items-center justify-center text-center px-5 py-10 transition-all duration-300 ${
              isDragging
                ? "border-white bg-white/10"
                : "border-white/20 bg-[#151515] hover:border-white/50 hover:bg-[#1A1A1A]"
            } ${!file ? "cursor-pointer" : ""}`}
          >

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="hidden"
            />

            {!file ? (

              <>
                <div className="w-20 h-20 rounded-2xl bg-white/10 flex items-center justify-center mb-7">
                  <FileUp size={38} className="text-white" />
                </div>

                <h3 className="text-xl sm:text-2xl font-semibold">
                  Drag and Drop Your CSV File
                </h3>

                <p className="text-neutral-500 text-sm mt-3">
                  or browse files from your computer
                </p>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="mt-7 px-7 py-3 rounded-xl bg-white text-black font-semibold hover:bg-neutral-200 transition flex items-center gap-2"
                >
                  <FolderOpen size={18} />
                  Browse Files
                </button>

                <p className="text-xs text-neutral-600 mt-6">
                  Supported format: CSV (.csv)
                </p>
              </>

            ) : (

              <>
                <div className="w-20 h-20 rounded-2xl bg-white/10 flex items-center justify-center mb-7">
                  <FileSpreadsheet size={38} />
                </div>

                <h3 className="text-xl font-semibold">
                  File Selected
                </h3>

                <p className="text-neutral-500 text-sm mt-2">
                  Your dataset is ready to upload.
                </p>
              </>

            )}

          </div>

          {/* SELECTED FILE */}
          {file && (

            <div className="mt-6 bg-[#191919] border border-white/10 rounded-xl p-4 sm:p-5">

              <div className="flex items-center gap-4">

                <div className="w-12 h-12 shrink-0 rounded-xl bg-white text-black flex items-center justify-center">
                  <FileSpreadsheet size={25} />
                </div>

                <div className="flex-1 min-w-0">

                  <h4 className="font-semibold text-sm truncate">
                    {file.name}
                  </h4>

                  <p className="text-xs text-neutral-500 mt-1">
                    CSV File · {formatSize(file.size)}
                  </p>

                </div>

                <button
                  type="button"
                  onClick={removeFile}
                  disabled={isUploading}
                  className="p-2 rounded-lg text-neutral-500 hover:bg-white/10 hover:text-white transition disabled:opacity-40"
                  aria-label="Remove selected file"
                >
                  <X size={19} />
                </button>

              </div>

            </div>

          )}

          {/* ERROR */}
          {error && (

            <div className="mt-5 flex items-center gap-3 p-4 rounded-xl border border-white/20 bg-white/5 text-sm text-neutral-200">

              <AlertCircle size={19} className="shrink-0" />

              {error}

            </div>

          )}

          {/* SUCCESS */}
          {success && (

            <div className="mt-5 flex items-center gap-3 p-4 rounded-xl border border-white/20 bg-white/5 text-sm text-white">

              <CheckCircle2 size={19} />

              Dataset uploaded successfully. Opening your dashboard...

            </div>

          )}

          {/* UPLOAD BUTTON */}
          <button
            type="button"
            onClick={handleUpload}
            disabled={!file || isUploading || success}
            className="w-full mt-7 py-4 rounded-xl bg-white text-black font-bold flex items-center justify-center gap-3 hover:bg-neutral-200 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >

            {isUploading ? (
              <>
                <LoaderCircle size={20} className="animate-spin" />
                Uploading Dataset...
              </>
            ) : success ? (
              <>
                <CheckCircle2 size={20} />
                Upload Complete
              </>
            ) : (
              <>
                <Upload size={19} />
                Upload Dataset
                <ArrowRight size={19} />
              </>
            )}

          </button>

          {/* PRIVACY NOTE */}
          <div className="flex items-center justify-center gap-2 mt-6 text-xs text-neutral-600">

            <ShieldCheck size={15} />
            Only CSV files are accepted.

          </div>

        </div>

        {/* BOTTOM INFORMATION */}
        <div className="grid sm:grid-cols-3 gap-4 mt-8">

          {[
            {
              icon: FileSpreadsheet,
              title: "CSV Format",
              description: "Upload structured CSV datasets.",
            },
            {
              icon: Table2,
              title: "Dataset Preview",
              description: "Inspect rows, columns and data types.",
            },
            {
            //   icon: ChartNoAxesCombined,
              title: "Ready to Analyze",
              description: "Continue to your analytics workspace.",
            },
          ].map((item) => (

            <div
              key={item.title}
              className="bg-[#101010] border border-white/10 rounded-xl p-5"
            >

              {/* <item.icon size={22} className="text-white" /> */}

              <h4 className="font-semibold text-sm mt-4">
                {item.title}
              </h4>

              <p className="text-xs text-neutral-500 mt-2 leading-5">
                {item.description}
              </p>

            </div>

          ))}

        </div>

      </main>

      {/* FOOTER */}
      <footer className="border-t border-white/10 px-6 py-7 text-center">

        <p className="text-xs text-neutral-600">
          © {new Date().getFullYear()} Analyxer X. All rights reserved.
        </p>

      </footer>

    </div>
  );
};

export default UploadPage;
