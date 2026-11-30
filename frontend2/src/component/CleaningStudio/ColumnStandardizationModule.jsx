
import React from "react";
import { WandSparkles, ArrowLeftRight } from "lucide-react";

import SectionTitle from "./SectionTitle";

const ColumnStandardizationModule = ({
    columns,
    enabled,
    onChange,
    normalizeColumnName,
}) => {
    return (
        <div className="bg-[#101010] border border-white/10 rounded-2xl p-5">

            <SectionTitle
                icon={WandSparkles}
                title="Column Standardization"
                description="Standardize column names for consistent analysis."
            />

            <div className="p-4 bg-[#171717] rounded-xl border border-white/5">

                <div className="flex items-center justify-between gap-4">

                    <div>
                        <p className="text-sm font-medium">
                            Normalize Column Names
                        </p>

                        <p className="text-xs text-gray-500 mt-1">
                            Convert names into lowercase underscore-separated format.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => onChange(!enabled)}
                        className={`w-12 h-6 rounded-full p-1 transition ${
                            enabled ? "bg-violet-600" : "bg-gray-700"
                        }`}
                        aria-label="Toggle column normalization"
                        aria-pressed={enabled}
                    >
                        <span
                            className={`block w-4 h-4 bg-white rounded-full transition ${
                                enabled ? "translate-x-6" : "translate-x-0"
                            }`}
                        />
                    </button>

                </div>

                <div className="mt-5 space-y-2">

                    {columns.slice(0, 5).map((column) => (
                        <div
                            key={column}
                            className="flex items-center gap-2 text-xs"
                        >
                            <span className="text-gray-400 truncate">
                                {column}
                            </span>

                            <ArrowLeftRight
                                size={12}
                                className="text-violet-400 shrink-0"
                            />

                            <span className="text-violet-300 truncate">
                                {enabled
                                    ? normalizeColumnName(column)
                                    : column}
                            </span>
                        </div>
                    ))}

                </div>

            </div>
        </div>
    );
};

export default ColumnStandardizationModule;
