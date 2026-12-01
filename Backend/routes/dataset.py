
import pandas as pd

from fastapi import APIRouter, HTTPException, Query

from Storage.dataset_store import (
    get_dataset_by_version,
    get_available_versions,
)

from services.DataOverview import Data_Overview_Output


router = APIRouter(
    prefix="/Dataset",
    tags=["Dataset"]
)


# =====================================================
# CONVERT DATAFRAME TO JSON-SAFE RECORDS
# =====================================================

def dataframe_to_records(df):

    safe_df = df.astype(object).where(
        pd.notna(df),
        None
    )

    return safe_df.to_dict(orient="records")


# =====================================================
# GET AVAILABLE DATASET VERSIONS
# GET /Dataset/{dataset_id}/versions
# =====================================================

@router.get("/{dataset_id}/versions")
def get_dataset_versions(dataset_id: str):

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


# =====================================================
# GET SELECTED VERSION DATA
# GET /Dataset/{dataset_id}/source/{version}
# =====================================================

@router.get("/{dataset_id}/source/{version}")
def get_dataset_source(
    dataset_id: str,
    version: str
):

    try:

        df = get_dataset_by_version(
            dataset_id,
            version
        )

        if df is None:
            raise ValueError("Dataset version is unavailable.")

        data = dataframe_to_records(df)

        return {
            "success": True,
            "dataset_id": dataset_id,
            "version": version,
            "rows": len(df),
            "columns": list(df.columns),
            "data": data,
            "complete_data": data
        }

    except KeyError as error:

        raise HTTPException(
            status_code=404,
            detail=str(error)
        )

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


# =====================================================
# GET SELECTED VERSION OVERVIEW
# GET /Dataset/{dataset_id}/overview?version=original
# =====================================================

@router.get("/{dataset_id}/overview")
def get_dataset_version_overview(
    dataset_id: str,
    version: str = Query(default="original")
):

    try:

        df = get_dataset_by_version(
            dataset_id,
            version
        )

        if df is None or df.empty:
            raise ValueError("Dataset is empty or unavailable.")

        overview = Data_Overview_Output(df)

        data = dataframe_to_records(df)

        return {
            "success": True,
            "dataset_id": dataset_id,
            "version": version,
            "rows": len(df),
            "columns": len(df.columns),
            "column_names": list(df.columns),
            "data": data,
            "overview": overview
        }

    except KeyError as error:

        raise HTTPException(
            status_code=404,
            detail=str(error)
        )

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:

        print(
            "DATASET OVERVIEW ERROR:",
            repr(error)
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to generate dataset overview."
        )
