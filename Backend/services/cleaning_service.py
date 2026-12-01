
import pandas as pd

from Storage.dataset_store import (
    get_dataset_by_version,
    get_available_versions,
    store_cleaned_dataset,
    get_storage_debug_info,
)

from services.data_processing import process_dataset

from services.cleaned_dataset_output import (
    cleaned_dataset_output
)


def clean_dataset(
    dataset_id: str,
    base_version: str = None,
    missing_rules: dict = None,
    custom_values: dict = None,
    remove_duplicates: bool = True,
    normalize_columns: bool = True,
    dtype_rules: dict = None
):

    # 1. GET AVAILABLE VERSIONS

    available_versions = get_available_versions(dataset_id)

    cleaned_versions = [
        version for version in available_versions
        if version.startswith("v")
    ]

    # 2. SELECT SOURCE VERSION

    if base_version is None:
        base_version = (
            cleaned_versions[-1]
            if cleaned_versions
            else "original"
        )

    if base_version not in available_versions:
        raise KeyError(
            f"Dataset version '{base_version}' not found"
        )

    if base_version == "processed":
        raise ValueError(
            "Cleaning must start from original or a cleaned version."
        )

    source_df = get_dataset_by_version(
        dataset_id,
        base_version
    )

    if source_df.empty:
        raise ValueError("Source dataset is empty.")

    # 3. APPLY EXISTING PROCESSING ENGINE

    cleaned_df, processing_report = process_dataset(
        original_df=source_df.copy(deep=True),
        missing_rules=missing_rules or {},
        custom_values=custom_values or {},
        remove_duplicates=remove_duplicates,
        normalize_columns=normalize_columns,
        dtype_rules=dtype_rules or {}
    )

    # 4. VALIDATE RESULT

    if cleaned_df is None:
        raise ValueError("Cleaning returned no dataset.")

    if cleaned_df.empty:
        raise ValueError(
            "Cleaning cancelled: all rows were removed."
        )

    if len(cleaned_df.columns) == 0:
        raise ValueError(
            "Cleaning cancelled: no columns remain."
        )

    # 5. GENERATE CLEANING REPORT

    output = cleaned_dataset_output(
        original_df=source_df,
        cleaned_df=cleaned_df,
        processing_report=processing_report
    )

    # 6. STORE NEW VERSION

    new_version = store_cleaned_dataset(
        dataset_id=dataset_id,
        df=cleaned_df,
        base_version=base_version
    )

    # 7. RETURN RESULT

    return {
        "success": True,
        "message": "Dataset cleaned successfully.",
        "dataset_id": dataset_id,
        "source_version": base_version,
        "version": new_version,
        "source_rows": len(source_df),
        "source_columns": len(source_df.columns),
        "cleaned_rows": len(cleaned_df),
        "cleaned_columns": len(cleaned_df.columns),
        "cleaned_output": output,
        "processing_report": processing_report,
        "available_versions": get_available_versions(dataset_id)
    }


def fetch_storage_debug_info():
    return get_storage_debug_info()
