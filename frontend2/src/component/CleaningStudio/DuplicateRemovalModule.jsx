
import React from "react";
import { CopyX, CheckCircle2 } from "lucide-react";

import SectionTitle from "./SectionTitle";

const DuplicateRemovalModule = ({
    enabled,
    onChange,
}) => {
    return (
        <div className="bg-[#101010] border border-white/10 rounded-2xl p-5">

            <SectionTitle
                icon={CopyX}
                title="Duplicate Removal"
                description="Identify and remove repeated records."
            />

            <div className="p-4 bg-[#171717] rounded-xl border border-white/5">

                <div className="flex items-center justify-between gap-4">

                    <div>
                        <p className="text-sm font-medium">
                            Remove Duplicate Rows
                        </p>

                        <p className="text-xs text-gray-500 mt-1">
                            Keep the first occurrence of each duplicate row.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => onChange(!enabled)}
                        className={`w-12 h-6 rounded-full p-1 transition ${
                            enabled ? "bg-violet-600" : "bg-gray-700"
                        }`}
                        aria-label="Toggle duplicate removal"
                        aria-pressed={enabled}
                    >
                        <span
                            className={`block w-4 h-4 bg-white rounded-full transition ${
                                enabled ? "translate-x-6" : "translate-x-0"
                            }`}
                        />
                    </button>

                </div>

                <div className="mt-5 flex items-center gap-2 text-xs text-gray-500">
                    <CheckCircle2 size={14} />

                    {enabled
                        ? "Duplicate removal enabled"
                        : "Duplicate removal disabled"}
                </div>

            </div>
        </div>
    );
};

export default DuplicateRemovalModule;
