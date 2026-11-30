
import pandas as pd
import json


# =====================================================
# CLEANED DATASET OUTPUT & REPORT GENERATOR
# =====================================================

def cleaned_dataset_output(
    original_df: pd.DataFrame,
    cleaned_df: pd.DataFrame,
    processing_report: dict = None
):

    processing_report = processing_report or {}

    # ---------------------------------------------
    # 1. MISSING VALUE ANALYSIS
    # ---------------------------------------------

    missing_before = {
        str(column): int(count)
        for column, count in
        original_df.isnull().sum().items()
    }

    missing_after = {
        str(column): int(count)
        for column, count in
        cleaned_df.isnull().sum().items()
    }

    total_missing_before = int(
        original_df.isnull().sum().sum()
    )

    total_missing_after = int(
        cleaned_df.isnull().sum().sum()
    )

    missing_handled = max(
        0,
        total_missing_before - total_missing_after
    )

    # ---------------------------------------------
    # 2. COLUMN INFORMATION
    # ---------------------------------------------

    original_columns = list(original_df.columns)

    cleaned_columns = list(cleaned_df.columns)

    column_changes = {}

    for index, new_name in enumerate(cleaned_columns):

        if index < len(original_columns):

            old_name = original_columns[index]

            if str(old_name) != str(new_name):

                column_changes[str(old_name)] = str(new_name)

    # ---------------------------------------------
    # 3. DATA TYPE CHANGES
    # ---------------------------------------------

    dtype_changes = processing_report.get(
        "dtype_changes", {}
    )

    # ---------------------------------------------
    # 4. DUPLICATE INFORMATION
    # ---------------------------------------------

    duplicates_removed = int(
        processing_report.get(
            "duplicates_removed", 0
        )
    )

    # ---------------------------------------------
    # 5. CLEANING OPERATIONS
    # ---------------------------------------------

    cleaning_operations = processing_report.get(
        "operations", []
    )

    # ---------------------------------------------
    # 6. CLEANING SUMMARY
    # ---------------------------------------------

    summary = {

        "original_rows": int(len(original_df)),

        "cleaned_rows": int(len(cleaned_df)),

        "rows_removed": int(
            len(original_df) - len(cleaned_df)
        ),

        "original_columns": int(len(original_df.columns)),

        "cleaned_columns": int(len(cleaned_df.columns)),

        "duplicates_removed": duplicates_removed,

        "missing_values_before": total_missing_before,

        "missing_values_after": total_missing_after,

        "missing_values_handled": missing_handled,

        "missing_by_column_before": missing_before,

        "missing_by_column_after": missing_after,

        "column_changes": column_changes,

        "dtype_changes": dtype_changes,

        "cleaning_operations": cleaning_operations
    }

    # ---------------------------------------------
    # 7. COMPLETE DATASET CONVERSION
    # ---------------------------------------------

    # JSON conversion safely handles NaN, NaT,
    # NumPy values and Pandas timestamps.

    cleaned_data = json.loads(
        cleaned_df.to_json(
            orient="records",
            date_format="iso"
        )
    )

    # ---------------------------------------------
    # 8. FINAL RESPONSE
    # ---------------------------------------------

    return {

        "cleaning_summary": summary,

        "complete_data": cleaned_data,

        "cleaning_operations": cleaning_operations,

        "dtype_changes": dtype_changes
    }
