
from Storage.dataset_store import (
    store_dataset,
    get_dataset,
    get_dataset_by_version,
    get_available_versions,
    delete_dataset,
    dataset_exists,
    get_storage_debug_info,
)


# ==========================================
# CREATE DATASET
# ==========================================

def create_dataset(
    df,
    filename: str,
    file_type: str = "csv"
) -> str:

    return store_dataset(
        df=df,
        filename=filename,
        file_type=file_type
    )


# ==========================================
# GET ORIGINAL DATASET
# ==========================================

def fetch_original_dataset(dataset_id: str):

    return get_dataset(dataset_id)


# ==========================================
# GET DATASET BY VERSION
# ==========================================

def fetch_dataset_version(
    dataset_id: str,
    version: str = "original"
):

    return get_dataset_by_version(
        dataset_id=dataset_id,
        version=version
    )


# ==========================================
# GET AVAILABLE VERSIONS
# ==========================================

def fetch_available_versions(dataset_id: str):

    return get_available_versions(dataset_id)


# ==========================================
# CHECK DATASET EXISTENCE
# ==========================================

def check_dataset_exists(dataset_id: str) -> bool:

    return dataset_exists(dataset_id)


# ==========================================
# DELETE DATASET
# ==========================================

def remove_dataset(dataset_id: str):

    delete_dataset(dataset_id)

    return {
        "success": True,
        "message": "Dataset deleted successfully"
    }


# ==========================================
# GET STORAGE DEBUG INFORMATION
# ==========================================

def fetch_storage_debug_info():

    return get_storage_debug_info()
