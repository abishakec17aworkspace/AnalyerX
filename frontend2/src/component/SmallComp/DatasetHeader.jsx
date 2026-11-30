
import React from "react";
import { Database, FileText, HardDrive } from "lucide-react";
import Background from "../../assets/CyberGirl.jpg";

// Import Dataset Context
import { useDataset } from "../../context/DatasetContext";

const DatasetHeader = () => {

  // Retrieve backend response from Context
  const { datasetResponse } = useDataset();

  // Handle when no dataset is uploaded
  if (!datasetResponse) {
    return (
      <div className="p-6 rounded-2xl bg-gray-900 text-white">
        <h2 className="text-xl font-semibold">
          No Dataset Selected
        </h2>
        <p className="text-gray-400 mt-2">
          Upload a CSV file to view dataset information.
        </p>
      </div>
    );
  }

  // Extract required values from backend response
  const {
    filename,
    file_size,
    rows,
    columns
  } = datasetResponse;

  // Convert bytes into readable format
  const formatFileSize = (bytes) => {

    if (!bytes) return "0 KB";

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(2)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="w-full max-w-full overflow-hidden rounded-2xl border border-white/10">

      <div
        className="relative flex min-h-[280px] flex-col justify-between bg-cover bg-center  sm:min-h-[320px] lg:min-h-[350px]"
        style={{ backgroundImage: `url(${Background})` }}
      >

        <div className="absolute inset-0 bg-black/30" />

        {/* Header Content */}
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
            Your uploaded dataset information
          </p>

        </div>

        {/* Bottom Information */}
        <div className="relative z-10 grid grid-cols-1 divide-y divide-white/10 border-t border-white/20 bg-white/[0.08] backdrop-blur-xl sm:grid-cols-3 sm:divide-x sm:divide-y-0">

          {/* File Name */}
          <div className="flex items-center gap-2 p-5">
            <FileText className="shrink-0 text-violet-400" size={22} />

            <div className="min-w-0">
              <p className="text-xs text-gray-400">
                File Name
              </p>

              <p className="truncate text-sm font-semibold text-white">
                {filename}
              </p>
            </div>
          </div>

          {/* File Size */}
          <div className="flex items-center gap-3 p-5">
            <HardDrive className="shrink-0 text-violet-400" size={22} />

            <div>
              <p className="text-xs text-gray-400">
                File Size
              </p>

              <p className="text-sm font-semibold text-white">
                {formatFileSize(file_size)}
              </p>
            </div>
          </div>

          {/* Dataset Shape */}
          <div className="flex items-center gap-3 p-5">
            <Database className="shrink-0 text-violet-400" size={22} />

            <div>
              <p className="text-xs text-gray-400">
                Dataset Shape
              </p>

              <p className="text-sm font-semibold text-white">
                {rows} Rows × {columns} Columns
              </p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default DatasetHeader;
