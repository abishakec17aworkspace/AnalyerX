
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Any, Optional

from services.cleaning_service import clean_dataset

from Storage.dataset_store import (
    get_dataset_by_version,
    get_storage_debug_info
)


# ==========================================
# ROUTER CONFIGURATION
# ==========================================

router = APIRouter(
    prefix="/Processing",
    tags=["Processing"]
)


# ==========================================
# CLEANING REQUEST MODEL
# ==========================================

class CleaningRequest(BaseModel):

    dataset_id: str

    # Optional: original, v1, v2, etc.
    base_version: Optional[str] = None

    missing_rules: dict[str, str] = Field(
        default_factory=dict
    )

    custom_values: dict[str, Any] = Field(
        default_factory=dict
    )

    remove_duplicates: bool = True

    normalize_columns: bool = True

    dtype_rules: dict[str, str] = Field(
        default_factory=dict
    )


# ==========================================
# APPLY DATA CLEANING
# ==========================================

@router.post("/")
def apply_cleaning(request: CleaningRequest):

    try:

        # ==========================================
        # 1. DEBUG REQUEST
        # ==========================================

        print("\n========== CLEANING REQUEST ==========")

        print("Dataset ID:", request.dataset_id)
        print("Requested Base Version:", request.base_version)
        print("Storage Information:", get_storage_debug_info())

        print("======================================\n")

        # ==========================================
        # 2. GET ORIGINAL DATASET
        # ==========================================

        original_df = get_dataset_by_version(
            dataset_id=request.dataset_id,
            version="original"
        )

        if original_df.empty:
            raise HTTPException(
                status_code=400,
                detail="Original dataset is empty."
            )

        # ==========================================
        # 3. CALL CLEANING SERVICE
        # ==========================================

        result = clean_dataset(

            dataset_id=request.dataset_id,

            base_version=request.base_version,

            missing_rules=request.missing_rules,

            custom_values=request.custom_values,

            remove_duplicates=request.remove_duplicates,

            normalize_columns=request.normalize_columns,

            dtype_rules=request.dtype_rules
        )

        # ==========================================
        # 4. DEBUG SUCCESS
        # ==========================================

        print("\n========== CLEANING SUCCESS ==========")

        print("Dataset ID:", request.dataset_id)
        print("Source Version:", result["source_version"])
        print("New Version:", result["version"])
        print("Source Rows:", result["source_rows"])
        print("Cleaned Rows:", result["cleaned_rows"])
        print("Cleaned Columns:", result["cleaned_columns"])

        print("======================================\n")

        # ==========================================
        # 5. RETURN RESPONSE
        # ==========================================

        return {

            "success": True,

            "message": result["message"],

            "dataset_id": request.dataset_id,

            "source_version": result["source_version"],

            "version": result["version"],

            "original_rows": len(original_df),

            "source_rows": result["source_rows"],

            "source_columns": result["source_columns"],

            "cleaned_rows": result["cleaned_rows"],

            "cleaned_columns": result["cleaned_columns"],

            "cleaned_output": result["cleaned_output"],

            "processing_report": result["processing_report"],

            "available_versions": result["available_versions"]

        }

    except HTTPException:
        raise

    except KeyError as error:

        raise HTTPException(
            status_code=404,
            detail=str(error)
        )

    except (ValueError, TypeError) as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:

        print("CLEANING ERROR:", repr(error))

        raise HTTPException(
            status_code=500,
            detail=(
                "Internal error while processing dataset: "
                f"{str(error)}"
            )
        )
