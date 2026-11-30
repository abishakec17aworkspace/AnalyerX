
import React from "react";
import {
    CheckCircle2,
    Rows3,
    CopyX,
    AlertCircle,
    Columns3,
} from "lucide-react";

import SectionTitle from "./SectionTitle";
import StatCard from "./StatCard";

const CleaningSummary = ({ summary, cleanedOutput }) => {
    if (!cleanedOutput) return null;

    const operations = cleanedOutput.cleaning_operations || [];

    const cleanedRows = Array.isArray(cleanedOutput.complete_data)
        ? cleanedOutput.complete_data
        : [];

    const cleanedColumns = summary.cleaned_columns ??
        (cleanedRows[0]
            ? Object.keys(cleanedRows[0]).length
            : 0);

    return (
        <section>

            <SectionTitle
                icon={CheckCircle2}
                title="Cleaning Results"
                description="Compare the original dataset with the cleaned output."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

                <StatCard
                    icon={Rows3}
                    label="Original Rows"
                    value={summary.original_rows ?? 0}
                />

                <StatCard
                    icon={CheckCircle2}
                    label="Cleaned Rows"
                    value={summary.cleaned_rows ?? cleanedRows.length}
                    color="text-green-400"
                />

                <StatCard
                    icon={CopyX}
                    label="Duplicates Removed"
                    value={summary.duplicates_removed ?? 0}
                    color="text-violet-400"
                />

                <StatCard
                    icon={AlertCircle}
                    label="Missing Values Handled"
                    value={summary.missing_values_handled ?? 0}
                    color="text-amber-400"
                />

            </div>

            <div className="mt-4 bg-[#111] border border-white/10 rounded-2xl p-5">

                <h3 className="text-sm font-semibold mb-4">
                    Processing Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">

                    <div>
                        <p className="text-gray-500">Original Columns</p>
                        <p className="text-white mt-1">
                            {summary.original_columns ?? 0}
                        </p>
                    </div>

                    <div>
                        <p className="text-gray-500">Cleaned Columns</p>
                        <p className="text-white mt-1">
                            {cleanedColumns}
                        </p>
                    </div>

                    <div>
                        <p className="text-gray-500">Rows Removed</p>
                        <p className="text-white mt-1">
                            {summary.rows_removed ?? 0}
                        </p>
                    </div>

                    <div>
                        <p className="text-gray-500">Processing Status</p>
                        <p className="text-green-400 mt-1">
                            Completed
                        </p>
                    </div>

                </div>

                {operations.length > 0 && (
                    <div className="mt-5 pt-4 border-t border-white/10">

                        <p className="text-xs text-gray-400 mb-3">
                            Applied Operations
                        </p>

                        <div className="flex flex-wrap gap-2">
                            {operations.map((operation, index) => (
                                <span
                                    key={index}
                                    className="px-3 py-1.5 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs"
                                >
                                    {typeof operation === "string"
                                        ? operation
                                        : JSON.stringify(operation)}
                                </span>
                            ))}
                        </div>

                    </div>
                )}

            </div>
        </section>
    );
};

export default CleaningSummary;
