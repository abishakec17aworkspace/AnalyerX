
import React from "react";
import {
    Database,
    Rows3,
    Columns3,
    AlertCircle,
    FileSpreadsheet,
} from "lucide-react";

import SectionTitle from "./SectionTitle";
import StatCard from "./StatCard";

const DatasetOverview = ({
    dataset,
    totalRows,
    totalColumns,
    totalMissing,
}) => {
    const formatBytes = (bytes) => {
        if (!bytes) return "N/A";
        return `${(bytes / 1024).toFixed(2)} KB`;
    };

    return (
        <section>
            <SectionTitle
                icon={Database}
                title="Dataset Overview"
                description="Information about your original uploaded dataset."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

                <StatCard
                    icon={FileSpreadsheet}
                    label="Dataset"
                    value={dataset?.filename || "Uploaded CSV"}
                />

                <StatCard
                    icon={Rows3}
                    label="Total Rows"
                    value={totalRows}
                />

                <StatCard
                    icon={Columns3}
                    label="Total Columns"
                    value={totalColumns}
                />

                <StatCard
                    icon={AlertCircle}
                    label="Missing Values"
                    value={totalMissing}
                    color={totalMissing > 0
                        ? "text-amber-400"
                        : "text-green-400"}
                />

            </div>

            <p className="text-xs text-gray-600 mt-3">
                File size: {formatBytes(dataset?.file_size)}
            </p>
        </section>
    );
};

export default DatasetOverview;
