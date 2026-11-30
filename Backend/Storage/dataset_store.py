import pandas as pd
from uuid import uuid4

datasets: dict[str, pd.DataFrame] = {}

def store_dataset(df: pd.DataFrame) -> str:
    dataset_id = str(uuid4())

    datasets[dataset_id] = df.copy(deep=True)
    return dataset_id

def get_dataset(dataset_id: str) -> pd.DataFrame:
    if dataset_id not in datasets:
        raise KeyError("Dataset not found")

    return datasets[dataset_id].copy(deep=True)