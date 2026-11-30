
import React, { useMemo } from "react";
import {
    Eye,
    FileSpreadsheet,
    Rows3,
    Columns3,
} from "lucide-react";

const ExportPreview = ({
    data = [],
    selectedColumns = [],
    maxRows = 5,
}) => {
    const previewColumns = useMemo(() => {
        if (!selectedColumns.length) return [];
        return selectedColumns;
    }, [selectedColumns]);

    const previewData = useMemo(() => {
        return data.slice(0, maxRows);
    }, [data, maxRows]);

    if (!selectedColumns.length) {
        return (
            <div className="rounded-2xl border border-white/10 bg-[#111113] p-6">
                <div className="flex items-center gap-3">
                    <Eye className="text-violet-400" size={20} />
                    <h3 className="font-semibold text-white">
                        Export Preview
                    </h3>
                </div>

                <div className="mt-8 flex flex-col items-center justify-center py-8 text-center">
                    <FileSpreadsheet
                        size={36}
                        className="mb-3 text-gray-600"
                    />
                    <p className="text-sm font-medium text-gray-300">
                        No columns selected
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                        Select columns to preview your export.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111113]">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-5">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-violet-500/10 p-2">
                        <Eye size={19} className="text-violet-400" />
                    </div>

                    <div>
                        <h3 className="font-semibold text-white">
                            Export Preview
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                            Preview of the data you are about to export
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400">
                    <span className="flex items-center gap-1.5">
                        <Rows3 size={14} />
                        {previewData.length} preview rows
                    </span>

                    <span className="flex items-center gap-1.5">
                        <Columns3 size={14} />
                        {previewColumns.length} columns
                    </span>
                </div>
            </div>

            {/* Table */}
            <div className="max-h-[360px] overflow-auto">
                {previewData.length === 0 ? (
                    <div className="p-8 text-center text-sm text-gray-500">
                        No dataset rows available for preview.
                    </div>
                ) : (
                    <table className="w-full min-w-max border-collapse text-left text-sm">
                        <thead className="sticky top-0 z-10 bg-[#1a1a1e]">
                            <tr>
                                <th className="border-b border-white/10 px-4 py-3 text-xs font-semibold text-gray-500">
                                    #
                                </th>

                                {previewColumns.map((column) => (
                                    <th
                                        key={column}
                                        className="border-b border-white/10 px-4 py-3 text-xs font-semibold text-violet-300"
                                    >
                                        {column}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {previewData.map((row, rowIndex) => (
                                <tr
                                    key={rowIndex}
                                    className="border-b border-white/5 transition hover:bg-white/[0.03]"
                                >
                                    <td className="px-4 py-3 text-xs text-gray-600">
                                        {rowIndex + 1}
                                    </td>

                                    {previewColumns.map((column) => (
                                        <td
                                            key={column}
                                            className="max-w-[220px] truncate px-4 py-3 text-xs text-gray-300"
                                            title={String(row?.[column] ?? "")}
                                        >
                                            {row?.[column] === null ||
                                            row?.[column] === undefined ||
                                            row?.[column] === ""
                                                ? (
                                                    <span className="italic text-gray-600">
                                                        Empty
                                                    </span>
                                                )
                                                : String(row[column])}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <div className="border-t border-white/10 px-5 py-3">
                <p className="text-xs text-gray-500">
                    Showing up to {maxRows} rows from the selected columns.
                </p>
            </div>
        </div>
    );
};

export default ExportPreview;
