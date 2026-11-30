
from fastapi import APIRouter, HTTPException, Query

from services.dataset_storage import (
    get_dataset_by_version,
    get_available_versions
)

from services.DataOverview import Data_Overview_Output


router = APIRouter(
    prefix="/Dataset",
    tags=["Dataset"]
)


# ==========================================
# GET AVAILABLE DATASET VERSIONS
# ==========================================

@router.get("/{dataset_id}/versions")
def get_versions(dataset_id: str):
    """
    Get all available versions of a dataset.
    """

    try:
        versions = get_available_versions(dataset_id)

        return {
            "success": True,
            "dataset_id": dataset_id,
            "available_versions": versions
        }

    except KeyError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )


# ==========================================
# GET DATASET OVERVIEW BY VERSION
# ==========================================

@router.get("/{dataset_id}/overview")
def get_dataset_overview(
    dataset_id: str,
    version: str = Query(
        default="original",
        description="Dataset version: original, cleaned, or processed"
    )
):
    """
    Retrieve a selected dataset version
    and generate its complete overview.
    """

    allowed_versions = [
        "original",
        "cleaned",
        "processed"
    ]

    version = version.lower().strip()

    if version not in allowed_versions:
        raise HTTPException(
            status_code=400,
            detail=(
                "Invalid dataset version. "
                "Choose original, cleaned, or processed."
            )
        )

    try:
        # Get the requested dataset version
        df = get_dataset_by_version(
            dataset_id,
            version
        )

        # Generate overview using the existing service
        overview = Data_Overview_Output(df)

        return {
            "success": True,
            "message": "Dataset overview generated successfully",
            "dataset_id": dataset_id,
            "version": version,
            "overview": overview
        }

    except KeyError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )
