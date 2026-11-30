
import React, { useState } from "react";
import {
    ArrowLeftRight,
    AlertCircle,
} from "lucide-react";

import SectionTitle from "./SectionTitle";

const DataTypeConversionModule = ({
    columns,
    rows,
    dtypeRules,
    onTypeChange,
}) => {

    const [errors, setErrors] = useState({});

    // Check ID columns
    const isIdColumn = (column) => {
        return /(^id$|_id$|^id_|identifier|uuid)/i.test(column);
    };

    // Validate conversion
    const validateConversion = (column, targetType) => {

        if (targetType === "keep") {
            return { valid: true };
        }

        if (
            isIdColumn(column) &&
            ["int", "float"].includes(targetType)
        ) {
            return {
                valid: false,
                message: "ID columns should remain as String to preserve their original identifiers."
            };
        }

        const values = rows
            .map((row) => row[column])
            .filter(
                (value) =>
                    value !== null &&
                    value !== undefined &&
                    String(value).trim() !== ""
            );

        // Numeric validation
        if (["int", "float"].includes(targetType)) {

            const invalid = values.some((value) => {
                const number = Number(value);

                if (!Number.isFinite(number)) return true;

                if (
                    targetType === "int" &&
                    !Number.isInteger(number)
                ) {
                    return true;
                }

                return false;
            });

            if (invalid) {
                return {
                    valid: false,
                    message: `Some values in "${column}" cannot be safely converted to ${targetType}.`
                };
            }
        }

        // Boolean validation
        if (targetType === "boolean") {

            const allowed = [
                "true", "false",
                "1", "0",
                "yes", "no"
            ];

            const invalid = values.some(
                (value) =>
                    !allowed.includes(
                        String(value).toLowerCase().trim()
                    )
            );

            if (invalid) {
                return {
                    valid: false,
                    message: `Some values in "${column}" are not valid Boolean values.`
                };
            }
        }

        // DateTime validation
        if (targetType === "datetime") {

            const invalid = values.some(
                (value) =>
                    Number.isNaN(Date.parse(value))
            );

            if (invalid) {
                return {
                    valid: false,
                    message: `Some values in "${column}" contain invalid date formats.`
                };
            }
        }

        return { valid: true };
    };

    // Handle type change
    const handleTypeChange = (column, targetType) => {

        const result = validateConversion(column, targetType);

        if (!result.valid) {

            setErrors((prev) => ({
                ...prev,
                [column]: result.message
            }));

            return;
        }

        setErrors((prev) => ({
            ...prev,
            [column]: ""
        }));

        onTypeChange(column, targetType);
    };

    return (
        <div className="bg-[#101010] border border-white/10 rounded-2xl p-5">

            <SectionTitle
                icon={ArrowLeftRight}
                title="Data Type Conversion"
                description="Convert columns into appropriate data types."
            />

            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">

                {columns.map((column) => {

                    const hasError = Boolean(errors[column]);

                    return (
                        <div
                            key={column}
                            className="grid grid-cols-1 sm:grid-cols-[1fr_130px] gap-3 items-center border-b border-white/5 pb-3"
                        >

                            <div>
                                <p className="text-sm text-gray-200">
                                    {column}
                                </p>

                                <p className="text-xs text-gray-500 mt-1">
                                    Current type: {typeof rows[0]?.[column]}
                                </p>
                            </div>

                            <select
                                value={dtypeRules[column] || "keep"}
                                onChange={(e) =>
                                    handleTypeChange(
                                        column,
                                        e.target.value
                                    )
                                }
                                className={`bg-[#1b1b1b] border rounded-lg px-3 py-2 text-xs text-white outline-none ${
                                    hasError
                                        ? "border-red-500 text-red-400"
                                        : "border-white/10 focus:border-violet-500"
                                }`}
                            >
                                <option value="keep">Keep Type</option>
                                <option value="int">Integer</option>
                                <option value="float">Float</option>
                                <option value="string">String</option>
                                <option value="boolean">Boolean</option>
                                <option value="datetime">DateTime</option>
                            </select>

                            {/* Inline Error Alert */}
                            {hasError && (
                                <div className="sm:col-span-2 flex items-start gap-2 bg-red-500/10 border border-red-500/20 rounded-lg p-3">

                                    <AlertCircle
                                        size={15}
                                        className="text-red-400 mt-0.5 shrink-0"
                                    />

                                    <p className="text-xs text-red-400 leading-relaxed">
                                        {errors[column]}
                                    </p>

                                </div>
                            )}

                        </div>
                    );
                })}

                {columns.length === 0 && (
                    <p className="text-sm text-gray-500">
                        No columns available.
                    </p>
                )}

            </div>
        </div>
    );
};

export default DataTypeConversionModule;
