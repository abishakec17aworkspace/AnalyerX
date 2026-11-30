
import React from "react";
import { AlertCircle } from "lucide-react";

import SectionTitle from "./SectionTitle";

const MissingDataModule = ({
    missingInformation,
    missingRules,
    customValues,
    onRuleChange,
    onCustomValueChange,
}) => {
    return (
        <div className="bg-[#101010] border border-white/10 rounded-2xl p-5">

            <SectionTitle
                icon={AlertCircle}
                title="Missing Data Handling"
                description="Select a strategy for each column containing missing values."
            />

            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">

                {missingInformation.map((item) => (
                    <div
                        key={item.column}
                        className="grid grid-cols-1 sm:grid-cols-[1fr_120px] gap-3 items-center border-b border-white/5 pb-3"
                    >
                        <div>
                            <p className="text-sm text-gray-200">
                                {item.column}
                            </p>

                            <p
                                className={`text-xs mt-1 ${
                                    Number(item.count) > 0
                                        ? "text-red-500"
                                        : "text-gray-500"
                                }`}
                            >
                                {item.count} missing values
                            </p>
                        </div>

                        <div className="flex flex-col gap-2">

                            <select
                                value={missingRules[item.column] || "keep"}
                                onChange={(e) =>
                                    onRuleChange(item.column, e.target.value)
                                }
                                className="w-full bg-[#1b1b1b] border border-white/10 rounded-lg px-2 py-2 text-xs text-white outline-none focus:border-violet-500"
                            >
                                <option value="keep">Keep</option>
                                <option value="drop_rows">Drop Rows</option>
                                <option value="fill_mean">Mean</option>
                                <option value="fill_median">Median</option>
                                <option value="fill_mode">Mode</option>
                                <option value="fill_custom">Custom</option>
                            </select>

                            {missingRules[item.column] === "fill_custom" && (
                                <input
                                    type="text"
                                    placeholder="Custom value"
                                    value={customValues[item.column] ?? ""}
                                    onChange={(e) =>
                                        onCustomValueChange(
                                            item.column,
                                            e.target.value
                                        )
                                    }
                                    className="w-full bg-[#1b1b1b] border border-white/10 rounded-lg px-2 py-2 text-xs text-white outline-none focus:border-violet-500"
                                />
                            )}

                        </div>
                    </div>
                ))}

                {missingInformation.length === 0 && (
                    <p className="text-sm text-gray-500">
                        No columns found.
                    </p>
                )}

            </div>
        </div>
    );
};

export default MissingDataModule;
