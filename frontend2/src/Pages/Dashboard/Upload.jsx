
import React, { useRef, useState } from "react";
import axios from "axios";

import {
  UploadCloud,
  FileSpreadsheet,
  X,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { useDataset } from "../../context/DatasetContext";

const Uploade = () => {

  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Access Dataset Context
  const { saveDataset, loading, setLoading } = useDataset();

  // Select CSV File
  const handleFileChange = (e) => {

    const selectedFile = e.target.files[0];

    setError("");
    setSuccess(false);

    if (!selectedFile) return;

    if (!selectedFile.name.toLowerCase().endsWith(".csv")) {

      setError("Please select a valid CSV file.");
      setFile(null);
      e.target.value = "";
      return;

    }

    setFile(selectedFile);
  };

  // Upload CSV and Save Response to Context
  const handleUpload = async () => {

    if (!file) {
      setError("Please select a CSV file first.");
      return;
    }

    const formData = new FormData();
    formData.append("dataset", file);

    try {

      setLoading(true);
      setError("");
      setSuccess(false);

      // Axios API Request
      const response = await axios.post(
        "http://127.0.0.1:8000/Upload/",
        formData
      );

      console.log("Backend Response:", response.data);

      // Save complete backend response to DatasetContext
      if (response.data.success) {

        saveDataset(response.data);

        setSuccess(true);

        console.log("Dataset saved to Context successfully!");

      } else {

        setError("Dataset upload was unsuccessful.");

      }

    } catch (err) {

      console.error("Upload Error:", err);

      setError(
        err.response?.data?.detail ||
        "Something went wrong while uploading the CSV file."
      );

    } finally {

      setLoading(false);

    }
  };

  // Remove Selected File
  const removeFile = () => {

    setFile(null);
    setError("");
    setSuccess(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

  };

  return (

    <div className="w-full max-w-xl mx-auto p-6 rounded-2xl bg-white shadow-lg">

      <h2 className="text-2xl font-bold text-gray-800 mb-2">
        Upload Dataset
      </h2>

      <p className="text-gray-500 text-sm mb-6">
        Upload your CSV dataset to start analyzing your data.
      </p>

      {/* File Selection */}
      <div
        onClick={() => fileInputRef.current.click()}
        className="border-2 border-dashed border-gray-300 rounded-xl p-8
        flex flex-col items-center justify-center cursor-pointer
        hover:border-blue-500 hover:bg-blue-50 transition"
      >

        <UploadCloud size={42} className="text-blue-500 mb-3" />

        <p className="text-gray-700 font-medium">
          Click to select your CSV file
        </p>

        <p className="text-gray-400 text-sm mt-1">
          Only .csv files are supported
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,text/csv"
          onChange={handleFileChange}
          className="hidden"
        />

      </div>

      {/* Selected File */}
      {file && (

        <div className="mt-5 p-4 bg-gray-50 border rounded-xl
        flex items-center justify-between">

          <div className="flex items-center gap-3">

            <FileSpreadsheet className="text-green-600" size={30} />

            <div>

              <p className="text-gray-800 font-medium text-sm">
                {file.name}
              </p>

              <p className="text-gray-400 text-xs">
                {(file.size / 1024).toFixed(2)} KB
              </p>

            </div>

          </div>

          <button
            onClick={removeFile}
            disabled={loading}
            className="text-gray-400 hover:text-red-500"
          >
            <X size={20} />
          </button>

        </div>

      )}

      {/* Error Message */}
      {error && (

        <div className="mt-4 flex items-center gap-2 text-red-500 text-sm">

          <AlertCircle size={18} />
          {error}

        </div>

      )}

      {/* Success Message */}
      {success && (

        <div className="mt-4 flex items-center gap-2 text-green-600 text-sm">

          <CheckCircle2 size={18} />
          Dataset uploaded and saved successfully!

        </div>

      )}

      {/* Upload Button */}
      <button
        onClick={handleUpload}
        disabled={!file || loading}
        className="w-full mt-6 py-3 rounded-xl bg-blue-600
        text-white font-semibold flex items-center justify-center gap-2
        hover:bg-blue-700 disabled:bg-gray-400
        disabled:cursor-not-allowed transition"
      >

        {loading ? (

          <>
            <LoaderCircle size={20} className="animate-spin" />
            Uploading...
          </>

        ) : (

          <>
            <UploadCloud size={20} />
            Upload Dataset
          </>

        )}

      </button>

    </div>

  );

};

export default Uploade;
