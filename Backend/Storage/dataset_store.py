
import pandas as pd
from uuid import uuid4
from threading import RLock
from datetime import datetime, timezone


# ==========================================
# CENTRAL DATASET STORAGE
# ==========================================

datasets: dict[str, dict] = {}

_storage_lock = RLock()


# ==========================================
# STORE ORIGINAL DATASET
# ==========================================

def store_dataset(
    df: pd.DataFrame,
    filename: str = "dataset.csv",
    file_type: str = "csv"
) -> str:

    dataset_id = str(uuid4())

    with _storage_lock:

        datasets[dataset_id] = {
            "original": df.copy(deep=True),

            "cleaned_versions": {},

            "processed": None,

            "processed_base_version": None,

            "metadata": {
                "filename": filename,
                "file_type": file_type,
                "created_at": datetime.now(timezone.utc).isoformat(),
                "latest_cleaned_version": None,
                "total_rows": len(df),
                "total_columns": len(df.columns)
            }
        }

    return dataset_id


# ==========================================
# GET ORIGINAL DATASET
# ==========================================

def get_dataset(dataset_id: str) -> pd.DataFrame:

    with _storage_lock:

        if dataset_id not in datasets:
            raise KeyError("Dataset not found")

        return datasets[dataset_id]["original"].copy(deep=True)


# ==========================================
# CREATE CLEANED VERSION
# ==========================================

def store_cleaned_dataset(
    dataset_id: str,
    df: pd.DataFrame,
    base_version: str = "original"
) -> str:

    with _storage_lock:

        if dataset_id not in datasets:
            raise KeyError("Dataset not found")

        record = datasets[dataset_id]

        # Validate source version
        if base_version != "original" and base_version not in record["cleaned_versions"]:
            raise KeyError("Base cleaned version not found")

        # Generate next version
        next_number = len(record["cleaned_versions"]) + 1
        version = f"v{next_number}"

        record["cleaned_versions"][version] = df.copy(deep=True)

        record["metadata"]["latest_cleaned_version"] = version

        # Existing processed data is now based on an older snapshot
        record["processed"] = None
        record["processed_base_version"] = None

        return version


# ==========================================
# GET CLEANED DATASET
# ==========================================

def get_cleaned_dataset(
    dataset_id: str,
    version: str | None = None
) -> pd.DataFrame:

    with _storage_lock:

        if dataset_id not in datasets:
            raise KeyError("Dataset not found")

        record = datasets[dataset_id]

        if version is None:
            version = record["metadata"]["latest_cleaned_version"]

        if version not in record["cleaned_versions"]:
            raise KeyError("Cleaned dataset version not found")

        return record["cleaned_versions"][version].copy(deep=True)


# ==========================================
# STORE PROCESSED DATASET
# ==========================================

def store_processed_dataset(
    dataset_id: str,
    df: pd.DataFrame,
    base_version: str = "original"
) -> None:

    with _storage_lock:

        if dataset_id not in datasets:
            raise KeyError("Dataset not found")

        record = datasets[dataset_id]

        if base_version != "original" and base_version not in record["cleaned_versions"]:
            raise KeyError("Base dataset version not found")

        record["processed"] = df.copy(deep=True)
        record["processed_base_version"] = base_version


# ==========================================
# GET PROCESSED DATASET
# ==========================================

def get_processed_dataset(dataset_id: str) -> pd.DataFrame:

    with _storage_lock:

        if dataset_id not in datasets:
            raise KeyError("Dataset not found")

        processed = datasets[dataset_id]["processed"]

        if processed is None:
            raise KeyError("Processed dataset not found")

        return processed.copy(deep=True)


# ==========================================
# GET DATASET BY VERSION
# ==========================================

def get_dataset_by_version(
    dataset_id: str,
    version: str = "original"
) -> pd.DataFrame:

    version = version.lower().strip()

    with _storage_lock:

        if dataset_id not in datasets:
            raise KeyError("Dataset not found")

        record = datasets[dataset_id]

        if version == "original":
            return record["original"].copy(deep=True)

        if version in record["cleaned_versions"]:
            return record["cleaned_versions"][version].copy(deep=True)

        if version == "processed":
            if record["processed"] is None:
                raise KeyError("Processed dataset not found")

            return record["processed"].copy(deep=True)

        raise ValueError(f"Invalid or unavailable version: {version}")


# ==========================================
# GET AVAILABLE VERSIONS
# ==========================================

def get_available_versions(dataset_id: str) -> list[str]:

    with _storage_lock:

        if dataset_id not in datasets:
            raise KeyError("Dataset not found")

        record = datasets[dataset_id]

        versions = ["original"]

        versions.extend(record["cleaned_versions"].keys())

        if record["processed"] is not None:
            versions.append("processed")

        return versions


# ==========================================
# UPDATE PROCESSED DATASET
# ==========================================

def update_processed_dataset(
    dataset_id: str,
    df: pd.DataFrame,
    base_version: str = "original"
) -> None:

    store_processed_dataset(dataset_id, df, base_version)


# ==========================================
# DELETE DATASET
# ==========================================

def delete_dataset(dataset_id: str) -> None:

    with _storage_lock:
        datasets.pop(dataset_id, None)


# ==========================================
# CHECK DATASET EXISTENCE
# ==========================================

def dataset_exists(dataset_id: str) -> bool:

    with _storage_lock:
        return dataset_id in datasets


# ==========================================
# DEBUG STORAGE
# ==========================================

def get_storage_debug_info() -> dict:

    with _storage_lock:

        return {
            dataset_id: {
                "cleaned_versions": list(
                    record["cleaned_versions"].keys()
                ),
                "has_processed": record["processed"] is not None,
                "metadata": record["metadata"].copy()
            }
            for dataset_id, record in datasets.items()
        }
