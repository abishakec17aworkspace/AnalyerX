
import React from "react";
import {
    Search,
    Download,
    LoaderCircle,
} from "lucide-react";

const CleanedDataPreview = ({
    rows,
    columns,
    search,
    onSearchChange,
    page,
    totalPages,
    onPageChange,
    isCleaned,
    onExport,
    isExporting,
}) => {
    const filteredRows = rows.filter((row) => {
        if (!search.trim()) return true;

        const query = search.toLowerCase();

        return Object.values(row).some((value) =>
            String(value ?? "").toLowerCase().includes(query)
        );
    });

    const pageSize = 8;

    const currentRows = filteredRows.slice(
        (page - 1) * pageSize,
        page * pageSize
    );

    return (
        <section>

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-5">

                <div>
                    <h2 className="text-white font-semibold text-base">
                        {isCleaned
                            ? "Cleaned Dataset Preview"
                            : "Original Dataset Preview"}
                    </h2>

                    <p className="text-xs text-gray-500 mt-1">
                        {isCleaned
                            ? "Review your processed records."
                            : "Your uploaded dataset before cleaning."}
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">

                    <div className="relative">
                        <Search
                            size={15}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => onSearchChange(e.target.value)}
                            placeholder="Search records..."
                            className="w-full sm:w-64 bg-[#111] border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white outline-none focus:border-violet-500"
                        />
                    </div>

                    {isCleaned && (
                        <button
                            onClick={onExport}
                            disabled={isExporting}
                            className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-500 rounded-xl text-xs disabled:opacity-50"
                        >
                            {isExporting ? (
                                <LoaderCircle
                                    size={14}
                                    className="animate-spin"
                                />
                            ) : (
                                <Download size={14} />
                            )}

                            Export CSV
                        </button>
                    )}

                </div>
            </div>

            <div className="bg-[#101010] border border-white/10 rounded-2xl overflow-hidden">

                {columns.length > 0 ? (
                    <div className="overflow-x-auto">

                        <table className="w-full text-left border-collapse">

                            <thead>
                                <tr className="bg-[#181818] border-b border-white/10">
                                    {columns.map((column) => (
                                        <th
                                            key={column}
                                            className="px-5 py-4 text-xs font-medium text-gray-400 whitespace-nowrap"
                                        >
                                            {column}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody>

                                {currentRows.map((row, index) => (
                                    <tr
                                        key={index}
                                        className="border-b border-white/5 hover:bg-white/[0.025]"
                                    >
                                        {columns.map((column) => (
                                            <td
                                                key={column}
                                                className="px-5 py-4 text-xs text-gray-300 whitespace-nowrap"
                                            >
                                                {row[column] === null ||
                                                row[column] === undefined ||
                                                row[column] === ""
                                                    ? (
                                                        <span className="text-gray-600 italic">
                                                            Empty
                                                        </span>
                                                    )
                                                    : String(row[column])}
                                            </td>
                                        ))}
                                    </tr>
                                ))}

                                {currentRows.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={columns.length}
                                            className="text-center py-10 text-gray-500 text-sm"
                                        >
                                            No matching records found.
                                        </td>
                                    </tr>
                                )}

                            </tbody>

                        </table>
                    </div>
                ) : (
                    <div className="p-10 text-center text-gray-500 text-sm">
                        No preview data available.
                    </div>
                )}

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-4 border-t border-white/10">

                    <p className="text-xs text-gray-500">
                        Showing{" "}
                        {filteredRows.length === 0
                            ? 0
                            : (page - 1) * pageSize + 1}
                        {" "}to{" "}
                        {Math.min(page * pageSize, filteredRows.length)}
                        {" "}of {filteredRows.length} records
                    </p>

                    <div className="flex items-center gap-2">

                        <button
                            onClick={() => onPageChange(Math.max(1, page - 1))}
                            disabled={page <= 1}
                            className="px-3 py-2 text-xs rounded-lg border border-white/10 text-gray-400 disabled:opacity-30 hover:bg-white/5"
                        >
                            Previous
                        </button>

                        <span className="text-xs text-gray-400 px-2">
                            {page} / {totalPages}
                        </span>

                        <button
                            onClick={() =>
                                onPageChange(Math.min(totalPages, page + 1))
                            }
                            disabled={page >= totalPages}
                            className="px-3 py-2 text-xs rounded-lg border border-white/10 text-gray-400 disabled:opacity-30 hover:bg-white/5"
                        >
                            Next
                        </button>

                    </div>
                </div>

            </div>
        </section>
    );
};

export default CleanedDataPreview;
