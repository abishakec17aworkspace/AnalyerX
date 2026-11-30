import pandas as pd
from uuid import uuid4


# ==========================================
# DATASET STORAGE
# ==========================================

datasets: dict[str, pd.DataFrame] = {}

cleaned_datasets: dict[str, pd.DataFrame] = {}

processed_datasets: dict[str, pd.DataFrame] = {}


# ==========================================
# ORIGINAL DATASET
# ==========================================

def store_dataset(df: pd.DataFrame) -> str:

    dataset_id = str(uuid4())

    datasets[dataset_id] = df.copy(deep=True)

    return dataset_id


def get_dataset(dataset_id: str) -> pd.DataFrame:

    if dataset_id not in datasets:
        raise KeyError("Original dataset not found")

    return datasets[dataset_id].copy(deep=True)


# ==========================================
# CLEANED DATASET
# ==========================================

def store_cleaned_dataset(
    dataset_id: str,
    df: pd.DataFrame
) -> None:

    if dataset_id not in datasets:
        raise KeyError("Original dataset not found")

    cleaned_datasets[dataset_id] = df.copy(deep=True)


def get_cleaned_dataset(dataset_id: str) -> pd.DataFrame:

    if dataset_id not in cleaned_datasets:
        raise KeyError("Cleaned dataset not found")

    return cleaned_datasets[dataset_id].copy(deep=True)


# ==========================================
# PROCESSED DATASET
# ==========================================

def store_processed_dataset(
    dataset_id: str,
    df: pd.DataFrame
) -> None:

    if dataset_id not in datasets:
        raise KeyError("Original dataset not found")

    processed_datasets[dataset_id] = df.copy(deep=True)


def get_processed_dataset(dataset_id: str) -> pd.DataFrame:

    if dataset_id not in processed_datasets:
        raise KeyError("Processed dataset not found")

    return processed_datasets[dataset_id].copy(deep=True)


def update_processed_dataset(
    dataset_id: str,
    df: pd.DataFrame
) -> None:

    if dataset_id not in datasets:
        raise KeyError("Original dataset not found")

    processed_datasets[dataset_id] = df.copy(deep=True)