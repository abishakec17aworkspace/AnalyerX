
import React from "react";
import {
    FileSpreadsheet,
    FileText,
    FileJson,
    Download,
    Settings2,
} from "lucide-react";

const formats = [
    {
        value: "csv",
        label: "CSV",
        description: "Comma-separated values",
        icon: FileText,
    },
    {
        value: "xlsx",
        label: "Excel",
        description: "Excel spreadsheet",
        icon: FileSpreadsheet,
    },
    {
        value: "json",
        label: "JSON",
        description: "JavaScript object notation",
        icon: FileJson,
    },
];

const ExportOptions = ({
    format = "csv",
    onFormatChange,
    fileName = "analytic_studio_export",
    onFileNameChange,
    onExport,
    exporting = false,
    disabled = false,
}) => {
    return (
        <div className="rounded-2xl border border-white/10 bg-[#111113] p-5">
            {/* Header */}
            <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-violet-500/10 p-2">
                    <Settings2 size={19} className="text-violet-400" />
                </div>

                <div>
                    <h3 className="font-semibold text-white">
                        Export Options
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                        Configure your dataset export
                    </p>
                </div>
            </div>

            {/* File name */}
            <div className="mb-6">
                <label className="mb-2 block text-xs font-medium text-gray-400">
                    File Name
                </label>

                <input
                    type="text"
                    value={fileName}
                    onChange={(event) =>
                        onFileNameChange?.(event.target.value)
                    }
                    placeholder="Enter file name"
                    disabled={disabled || exporting}
                    className="w-full rounded-xl border border-white/10 bg-[#19191d] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-violet-500/60 disabled:cursor-not-allowed disabled:opacity-50"
                />
            </div>

            {/* Format selection */}
            <div>
                <label className="mb-3 block text-xs font-medium text-gray-400">
                    Export Format
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {formats.map((item) => {
                        const Icon = item.icon;
                        const active = format === item.value;

                        return (
                            <button
                                key={item.value}
                                type="button"
                                disabled={disabled || exporting}
                                onClick={() =>
                                    onFormatChange?.(item.value)
                                }
                                className={`rounded-xl border p-4 text-left transition ${
                                    active
                                        ? "border-violet-500/60 bg-violet-500/10"
                                        : "border-white/10 bg-[#19191d] hover:border-white/20"
                                } disabled:cursor-not-allowed disabled:opacity-50`}
                            >
                                <div className="mb-3 flex items-center justify-between">
                                    <Icon
                                        size={20}
                                        className={
                                            active
                                                ? "text-violet-400"
                                                : "text-gray-500"
                                        }
                                    />

                                    <span
                                        className={`h-3 w-3 rounded-full border ${
                                            active
                                                ? "border-violet-400 bg-violet-400"
                                                : "border-gray-600"
                                        }`}
                                    />
                                </div>

                                <p
                                    className={`text-sm font-semibold ${
                                        active
                                            ? "text-violet-300"
                                            : "text-gray-200"
                                    }`}
                                >
                                    {item.label}
                                </p>

                                <p className="mt-1 text-[11px] text-gray-500">
                                    {item.description}
                                </p>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Export button */}
            <button
                type="button"
                onClick={onExport}
                disabled={disabled || exporting}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
                {exporting ? (
                    <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Preparing Export...
                    </>
                ) : (
                    <>
                        <Download size={17} />
                        Export Dataset
                    </>
                )}
            </button>
        </div>
    );
};

export default ExportOptions;
