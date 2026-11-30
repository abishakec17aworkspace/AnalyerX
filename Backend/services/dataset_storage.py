
import pandas as pd
from uuid import uuid4
from threading import RLock


# ==========================================
# DATASET STORAGE
# ==========================================

datasets: dict[str, pd.DataFrame] = {}
cleaned_datasets: dict[str, pd.DataFrame] = {}
processed_datasets: dict[str, pd.DataFrame] = {}

_storage_lock = RLock()


# ==========================================
# STORE ORIGINAL DATASET
# ==========================================

def store_dataset(df: pd.DataFrame) -> str:
    """
    Store the original uploaded dataset.
    Returns a unique dataset ID.
    """

    dataset_id = str(uuid4())

    with _storage_lock:
        datasets[dataset_id] = df.copy(deep=True)

    return dataset_id


# ==========================================
# GET ORIGINAL DATASET
# ==========================================

def get_dataset(dataset_id: str) -> pd.DataFrame:
    """
    Retrieve the original dataset.
    """

    with _storage_lock:
        if dataset_id not in datasets:
            raise KeyError("Original dataset not found")

        return datasets[dataset_id].copy(deep=True)


# ==========================================
# STORE CLEANED DATASET
# ==========================================

def store_cleaned_dataset(
    dataset_id: str,
    df: pd.DataFrame
) -> None:
    """
    Store the cleaned version of a dataset.

    When a new cleaned version is stored,
    the previous processed version is removed
    because it may be outdated.
    """

    with _storage_lock:
        if dataset_id not in datasets:
            raise KeyError("Original dataset not found")

        cleaned_datasets[dataset_id] = df.copy(deep=True)

        # Remove stale processed dataset
        processed_datasets.pop(dataset_id, None)


# ==========================================
# GET CLEANED DATASET
# ==========================================

def get_cleaned_dataset(dataset_id: str) -> pd.DataFrame:
    """
    Retrieve the cleaned dataset.
    """

    with _storage_lock:
        if dataset_id not in cleaned_datasets:
            raise KeyError("Cleaned dataset not found")

        return cleaned_datasets[dataset_id].copy(deep=True)


# ==========================================
# STORE PROCESSED DATASET
# ==========================================

def store_processed_dataset(
    dataset_id: str,
    df: pd.DataFrame
) -> None:
    """
    Store the processed dataset.
    """

    with _storage_lock:
        if dataset_id not in datasets:
            raise KeyError("Original dataset not found")

        processed_datasets[dataset_id] = df.copy(deep=True)


# ==========================================
# GET PROCESSED DATASET
# ==========================================

def get_processed_dataset(dataset_id: str) -> pd.DataFrame:
    """
    Retrieve the processed dataset.
    """

    with _storage_lock:
        if dataset_id not in processed_datasets:
            raise KeyError("Processed dataset not found")

        return processed_datasets[dataset_id].copy(deep=True)


# ==========================================
# UPDATE PROCESSED DATASET
# ==========================================

def update_processed_dataset(
    dataset_id: str,
    df: pd.DataFrame
) -> None:
    """
    Update the existing processed dataset.
    """

    store_processed_dataset(dataset_id, df)


# ==========================================
# GET DATASET BY VERSION
# ==========================================

def get_dataset_by_version(
    dataset_id: str,
    version: str = "original"
) -> pd.DataFrame:
    """
    Retrieve a specific dataset version.

    Supported versions:
        original
        cleaned
        processed

    Does not automatically fall back to another version.
    """

    version = version.lower().strip()

    version_storage = {
        "original": datasets,
        "cleaned": cleaned_datasets,
        "processed": processed_datasets
    }

    with _storage_lock:

        if dataset_id not in datasets:
            raise KeyError("Dataset not found")

        if version not in version_storage:
            raise ValueError(
                "Invalid dataset version. "
                "Choose original, cleaned, or processed."
            )

        selected_storage = version_storage[version]

        if dataset_id not in selected_storage:
            raise KeyError(
                f"{version.capitalize()} dataset not found"
            )

        return selected_storage[dataset_id].copy(deep=True)


# ==========================================
# GET AVAILABLE DATASET VERSIONS
# ==========================================

def get_available_versions(dataset_id: str) -> list[str]:
    """
    Return all available versions of a dataset.
    """

    with _storage_lock:

        if dataset_id not in datasets:
            raise KeyError("Dataset not found")

        available_versions = ["original"]

        if dataset_id in cleaned_datasets:
            available_versions.append("cleaned")

        if dataset_id in processed_datasets:
            available_versions.append("processed")

        return available_versions


# ==========================================
# DELETE DATASET
# ==========================================

def delete_dataset(dataset_id: str) -> None:
    """
    Delete all versions of a dataset.
    """

    with _storage_lock:
        datasets.pop(dataset_id, None)
        cleaned_datasets.pop(dataset_id, None)
        processed_datasets.pop(dataset_id, None)


# ==========================================
# CHECK DATASET EXISTENCE
# ==========================================

def dataset_exists(dataset_id: str) -> bool:
    """
    Check whether the original dataset exists.
    """

    with _storage_lock:
        return dataset_id in datasets
