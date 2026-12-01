
from io import BytesIO
from typing import Any, Literal

import pandas as pd

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from Storage.dataset_store import (
    get_dataset_by_version,
    get_available_versions,
    store_processed_dataset,
    update_processed_dataset,
)


# =====================================================
# ROUTERS
# =====================================================

router = APIRouter(
    prefix="/Processing",
    tags=["Processing Studio"]
)

export_router = APIRouter(
    prefix="/Export",
    tags=["Processing Studio Export"]
)


# =====================================================
# REQUEST MODELS
# =====================================================

class AddDataRequest(BaseModel):
    dataset_id: str
    operation: Literal["add_row", "add_column"]

    data: dict[str, Any] | None = None
    column_name: str | None = None
    default_value: Any = None


class EditDataRequest(BaseModel):
    dataset_id: str
    operation: Literal["edit_cell", "rename_column"]

    row_index: int | None = None
    column_name: str | None = None
    new_value: Any = None

    old_name: str | None = None
    new_name: str | None = None


class ReorderColumnsRequest(BaseModel):
    dataset_id: str
    columns: list[str] = Field(min_length=1)


class SelectedColumnsExportRequest(BaseModel):
    dataset_id: str
    selected_columns: list[str] = Field(min_length=1)
    format: Literal["csv", "xlsx"] = "csv"


# =====================================================
# DATASET VERSION HELPERS
# =====================================================

def get_latest_cleaned_version(dataset_id: str):
    """
    Find the latest cleaned snapshot, if one exists.
    """

    versions = get_available_versions(dataset_id)

    cleaned_versions = [
        version
        for version in versions
        if version.startswith("v") and version[1:].isdigit()
    ]

    if not cleaned_versions:
        return None

    return max(
        cleaned_versions,
        key=lambda version: int(version[1:])
    )


def get_latest_source_version(dataset_id: str):
    """
    Determine the source version for Processing Studio.

    Priority:
    1. Latest cleaned version
    2. Original dataset
    """

    latest_cleaned = get_latest_cleaned_version(dataset_id)

    return latest_cleaned or "original"


def load_dataset(dataset_id: str):
    """
    Load the current Processing Studio dataset.

    Priority:
    1. Processed dataset, if available
    2. Latest cleaned version
    3. Original dataset
    """

    try:
        versions = get_available_versions(dataset_id)

        if "processed" in versions:
            df = get_dataset_by_version(
                dataset_id,
                "processed"
            )

            return df.copy(deep=True)

        source_version = get_latest_source_version(dataset_id)

        df = get_dataset_by_version(
            dataset_id,
            source_version
        )

        return df.copy(deep=True)

    except KeyError:
        raise HTTPException(
            status_code=404,
            detail=(
                f"Dataset '{dataset_id}' was not found. "
                "Please upload your dataset again."
            )
        )


def save_dataset(dataset_id: str, df: pd.DataFrame):
    """
    Save Processing Studio changes as processed data.

    The original and cleaned snapshots remain unchanged.
    """

    try:
        versions = get_available_versions(dataset_id)

        if "processed" in versions:
            update_processed_dataset(
                dataset_id,
                df.copy(deep=True)
            )

        else:
            base_version = get_latest_source_version(dataset_id)

            store_processed_dataset(
                dataset_id=dataset_id,
                df=df.copy(deep=True),
                base_version=base_version
            )

    except KeyError:
        raise HTTPException(
            status_code=404,
            detail="Dataset not found. Please upload it again."
        )


# =====================================================
# RESPONSE HELPERS
# =====================================================

def validate_column(df: pd.DataFrame, column_name: str):

    if column_name not in df.columns:
        raise HTTPException(
            status_code=404,
            detail=f"Column '{column_name}' not found."
        )


def dataset_response(
    dataset_id: str,
    df: pd.DataFrame,
    message: str
):

    safe_df = df.astype(object).where(
        pd.notna(df),
        None
    )

    return {
        "success": True,
        "message": message,
        "dataset_id": dataset_id,
        "rows": len(df),
        "columns": len(df.columns),
        "column_names": df.columns.tolist(),
        "data": safe_df.to_dict(orient="records")
    }


# =====================================================
# 1. ADD ROW OR COLUMN
# =====================================================

@router.post("/Add")
def add_data(request: AddDataRequest):

    df = load_dataset(request.dataset_id)

    try:

        if request.operation == "add_row":

            if request.data is None:
                raise HTTPException(
                    status_code=400,
                    detail="Row data is required."
                )

            unknown_columns = [
                column
                for column in request.data
                if column not in df.columns
            ]

            if unknown_columns:
                raise HTTPException(
                    status_code=400,
                    detail=f"Unknown columns: {unknown_columns}"
                )

            new_row = {
                column: request.data.get(column, None)
                for column in df.columns
            }

            df = pd.concat(
                [
                    df,
                    pd.DataFrame([new_row])
                ],
                ignore_index=True
            )

            save_dataset(request.dataset_id, df)

            return dataset_response(
                request.dataset_id,
                df,
                "New row added successfully."
            )

        if request.operation == "add_column":

            column_name = (
                request.column_name.strip()
                if request.column_name
                else ""
            )

            if not column_name:
                raise HTTPException(
                    status_code=400,
                    detail="Column name is required."
                )

            if column_name in df.columns:
                raise HTTPException(
                    status_code=400,
                    detail="Column already exists."
                )

            df[column_name] = request.default_value

            save_dataset(request.dataset_id, df)

            return dataset_response(
                request.dataset_id,
                df,
                "New column added successfully."
            )

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# =====================================================
# 2. EDIT CELL OR RENAME COLUMN
# =====================================================

@router.put("/Edit")
def edit_data(request: EditDataRequest):

    df = load_dataset(request.dataset_id)

    try:

        if request.operation == "edit_cell":

            if request.row_index is None:
                raise HTTPException(
                    status_code=400,
                    detail="Row index is required."
                )

            if request.column_name is None:
                raise HTTPException(
                    status_code=400,
                    detail="Column name is required."
                )

            validate_column(
                df,
                request.column_name
            )

            if not 0 <= request.row_index < len(df):
                raise HTTPException(
                    status_code=400,
                    detail="Invalid row index."
                )

            df.at[
                request.row_index,
                request.column_name
            ] = request.new_value

            save_dataset(request.dataset_id, df)

            return dataset_response(
                request.dataset_id,
                df,
                "Cell updated successfully."
            )

        if request.operation == "rename_column":

            old_name = request.old_name

            new_name = (
                request.new_name.strip()
                if request.new_name
                else ""
            )

            if not old_name or old_name not in df.columns:
                raise HTTPException(
                    status_code=404,
                    detail="Existing column not found."
                )

            if not new_name:
                raise HTTPException(
                    status_code=400,
                    detail="New column name is required."
                )

            if new_name in df.columns:
                raise HTTPException(
                    status_code=400,
                    detail="A column with this name already exists."
                )

            df = df.rename(
                columns={
                    old_name: new_name
                }
            )

            save_dataset(request.dataset_id, df)

            return dataset_response(
                request.dataset_id,
                df,
                "Column renamed successfully."
            )

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# =====================================================
# 3. REORDER COLUMNS
# =====================================================

@router.put("/Reorder")
def reorder_columns(request: ReorderColumnsRequest):

    df = load_dataset(request.dataset_id)

    try:

        selected_columns = request.columns

        if len(selected_columns) != len(set(selected_columns)):
            raise HTTPException(
                status_code=400,
                detail="Duplicate columns are not allowed."
            )

        if (
            len(selected_columns) != len(df.columns)
            or set(selected_columns) != set(df.columns)
        ):
            raise HTTPException(
                status_code=400,
                detail="Provide every existing column exactly once."
            )

        df = df[selected_columns].copy()

        save_dataset(request.dataset_id, df)

        return dataset_response(
            request.dataset_id,
            df,
            "Column order updated successfully."
        )

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# =====================================================
# 4. GET PROCESSING DATA
# GET /Processing/{dataset_id}
# =====================================================

@router.get("/{dataset_id}")
def get_processing_data(dataset_id: str):

    df = load_dataset(dataset_id)

    return dataset_response(
        dataset_id,
        df,
        "Processing dataset retrieved successfully."
    )


# =====================================================
# 5. EXPORT SELECTED COLUMNS
# POST /Export/SelectedColumns
# =====================================================

@export_router.post("/SelectedColumns")
def export_selected_columns(
    request: SelectedColumnsExportRequest
):

    df = load_dataset(request.dataset_id)

    selected_columns = request.selected_columns

    if len(selected_columns) != len(set(selected_columns)):
        raise HTTPException(
            status_code=400,
            detail="Duplicate columns are not allowed."
        )

    invalid_columns = [
        column
        for column in selected_columns
        if column not in df.columns
    ]

    if invalid_columns:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid columns: {invalid_columns}"
        )

    export_df = df[selected_columns].copy()

    buffer = BytesIO()

    if request.format == "csv":

        export_df.to_csv(
            buffer,
            index=False,
            encoding="utf-8-sig"
        )

        media_type = "text/csv"
        filename = "AnalyticStudio_Selected_Data.csv"

    else:

        with pd.ExcelWriter(
            buffer,
            engine="openpyxl"
        ) as writer:

            export_df.to_excel(
                writer,
                index=False,
                sheet_name="Selected Data"
            )

        media_type = (
            "application/vnd.openxmlformats-officedocument."
            "spreadsheetml.sheet"
        )

        filename = "AnalyticStudio_Selected_Data.xlsx"

    buffer.seek(0)

    return StreamingResponse(
        buffer,
        media_type=media_type,
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"'
        }
    )
