
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Any

from services.dataset_storage import (
    get_dataset,
    store_cleaned_dataset
)

from services.data_processing import process_dataset

from services.cleaned_dataset_output import (
    cleaned_dataset_output
)


# =====================================================
# ROUTER CONFIGURATION
# =====================================================

router = APIRouter(
    prefix="/Processing",
    tags=["Processing"]
)


# =====================================================
# REQUEST MODEL
# =====================================================

class CleaningRequest(BaseModel):

    dataset_id: str

    # Missing value configuration
    missing_rules: dict[str, str] = Field(
        default_factory=dict
    )

    custom_values: dict[str, Any] = Field(
        default_factory=dict
    )

    # Duplicate removal
    remove_duplicates: bool = True

    # Column standardization
    normalize_columns: bool = True

    # Data type conversion
    dtype_rules: dict[str, str] = Field(
        default_factory=dict
    )


# =====================================================
# APPLY DATA CLEANING
# =====================================================

@router.post("/")
def apply_cleaning(request: CleaningRequest):

    try:

        # -----------------------------------------
        # STEP 1: RETRIEVE ORIGINAL DATASET
        # -----------------------------------------

        original_df = get_dataset(
            request.dataset_id
        )

        if original_df is None:

            raise HTTPException(
                status_code=404,
                detail="Dataset not found."
            )

        # -----------------------------------------
        # STEP 2: APPLY CLEANING OPERATIONS
        # -----------------------------------------

        cleaned_df, processing_report = process_dataset(

            original_df=original_df,

            missing_rules=request.missing_rules,

            custom_values=request.custom_values,

            remove_duplicates=request.remove_duplicates,

            normalize_columns=request.normalize_columns,

            dtype_rules=request.dtype_rules
        )

        # -----------------------------------------
        # STEP 3: GENERATE CLEANING REPORT
        # -----------------------------------------

        cleaned_output = cleaned_dataset_output(

            original_df=original_df,

            cleaned_df=cleaned_df,

            processing_report=processing_report
        )

        # -----------------------------------------
        # STEP 4: STORE CLEANED DATASET
        # -----------------------------------------

        store_cleaned_dataset(
            request.dataset_id,
            cleaned_df
        )

        # -----------------------------------------
        # STEP 5: RETURN RESPONSE
        # -----------------------------------------

        return {

            "success": True,

            "message": "Dataset cleaned successfully.",

            "dataset_id": request.dataset_id,

            "cleaned_output": cleaned_output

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

        print(
            "PROCESSING ERROR:",
            repr(error)
        )

        raise HTTPException(
            status_code=500,
            detail="Internal error while processing dataset."
        )
