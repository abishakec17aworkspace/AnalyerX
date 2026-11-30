from io import BytesIO
from typing import Any, Literal

import pandas as pd

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from Storage.dataset_store import (
    get_dataset,
    get_cleaned_dataset,
    get_processed_dataset,
    store_processed_dataset,
    update_processed_dataset,
)


# ==========================================
# ROUTERS
# ==========================================

router = APIRouter(
    prefix="/Processing",
    tags=["Processing Studio"]
)

export_router = APIRouter(
    prefix="/Export",
    tags=["Flexible Data Export"]
)


# ==========================================
# REQUEST MODELS
# ==========================================

class AddDataRequest(BaseModel):

    dataset_id: str

    operation: Literal[
        "add_row",
        "add_column"
    ]

    data: dict[str, Any] | None = None

    column_name: str | None = None

    default_value: Any = None


class EditDataRequest(BaseModel):

    dataset_id: str

    operation: Literal[
        "edit_cell",
        "rename_column"
    ]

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

    format: Literal[
        "csv",
        "xlsx"
    ] = "csv"


# ==========================================
# DATASET HELPERS
# ==========================================

def load_dataset(dataset_id: str) -> pd.DataFrame:
    """
    Load the latest available dataset.

    Priority:
    1. Processed dataset
    2. Cleaned dataset
    3. Original dataset
    """

    try:
        return get_processed_dataset(dataset_id)

    except KeyError:
        pass

    try:
        return get_cleaned_dataset(dataset_id)

    except KeyError:
        pass

    try:
        return get_dataset(dataset_id)

    except KeyError:
        raise HTTPException(
            status_code=404,
            detail="Dataset not found."
        )


def save_dataset(
    dataset_id: str,
    df: pd.DataFrame
):
    """
    Save the latest Processing Studio version.
    """

    try:
        get_processed_dataset(dataset_id)

        update_processed_dataset(
            dataset_id,
            df
        )

    except KeyError:

        store_processed_dataset(
            dataset_id,
            df
        )


def validate_column(
    df: pd.DataFrame,
    column_name: str
):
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

    return {
        "success": True,
        "message": message,
        "dataset_id": dataset_id,
        "rows": len(df),
        "columns": len(df.columns),
        "column_names": df.columns.tolist(),
        "data": df.astype(object).where(
            pd.notna(df),
            None
        ).to_dict(orient="records")
    }


# ==========================================
# 1. ADD DATA
# ==========================================

@router.post("/Add")
def add_data(request: AddDataRequest):

    try:

        df = load_dataset(request.dataset_id)

        # ----------------------------------
        # ADD NEW ROW
        # ----------------------------------

        if request.operation == "add_row":

            if not request.data:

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

            save_dataset(
                request.dataset_id,
                df
            )

            return dataset_response(
                request.dataset_id,
                df,
                "New row added successfully."
            )

        # ----------------------------------
        # ADD NEW COLUMN
        # ----------------------------------

        elif request.operation == "add_column":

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

            save_dataset(
                request.dataset_id,
                df
            )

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


# ==========================================
# 2. EDIT DATA
# ==========================================

@router.put("/Edit")
def edit_data(request: EditDataRequest):

    try:

        df = load_dataset(request.dataset_id)

        # ----------------------------------
        # EDIT CELL VALUE
        # ----------------------------------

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

            if (
                request.row_index < 0
                or request.row_index >= len(df)
            ):

                raise HTTPException(
                    status_code=400,
                    detail="Invalid row index."
                )

            df.at[
                request.row_index,
                request.column_name
            ] = request.new_value

            save_dataset(
                request.dataset_id,
                df
            )

            return dataset_response(
                request.dataset_id,
                df,
                "Cell updated successfully."
            )

        # ----------------------------------
        # RENAME COLUMN
        # ----------------------------------

        elif request.operation == "rename_column":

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

            save_dataset(
                request.dataset_id,
                df
            )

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


# ==========================================
# 3. COLUMN REORDERING
# ==========================================

@router.put("/Reorder")
def reorder_columns(request: ReorderColumnsRequest):

    try:

        df = load_dataset(request.dataset_id)

        selected_columns = request.columns

        # Check duplicate column names in request

        if len(selected_columns) != len(set(selected_columns)):

            raise HTTPException(
                status_code=400,
                detail="Duplicate columns are not allowed."
            )

        # Check missing or unknown columns

        if (
            len(selected_columns) != len(df.columns)
            or set(selected_columns) != set(df.columns)
        ):

            raise HTTPException(
                status_code=400,
                detail="Provide every existing column exactly once."
            )

        df = df[selected_columns].copy()

        save_dataset(
            request.dataset_id,
            df
        )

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


# ==========================================
# 4. GET CURRENT PROCESSING DATA
# ==========================================

@router.get("/{dataset_id}")
def get_processing_data(dataset_id: str):

    try:

        df = load_dataset(dataset_id)

        return dataset_response(
            dataset_id,
            df,
            "Processing dataset retrieved successfully."
        )

    except HTTPException:
        raise

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# ==========================================
# 5. FLEXIBLE DATA EXPORT
# ==========================================

@export_router.post("/SelectedColumns")
def export_selected_columns(
    request: SelectedColumnsExportRequest
):

    try:

        df = load_dataset(request.dataset_id)

        selected_columns = request.selected_columns

        # ----------------------------------
        # VALIDATE SELECTED COLUMNS
        # ----------------------------------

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

        # ----------------------------------
        # CREATE SELECTED DATASET
        # ----------------------------------

        export_df = df[selected_columns].copy()

        # ----------------------------------
        # CSV EXPORT
        # ----------------------------------

        if request.format == "csv":

            buffer = BytesIO()

            export_df.to_csv(
                buffer,
                index=False,
                encoding="utf-8-sig"
            )

            buffer.seek(0)

            return StreamingResponse(
                buffer,
                media_type="text/csv",
                headers={
                    "Content-Disposition":
                    'attachment; filename="AnalyticStudio_Selected_Data.csv"'
                }
            )

        # ----------------------------------
        # EXCEL EXPORT
        # ----------------------------------

        elif request.format == "xlsx":

            buffer = BytesIO()

            with pd.ExcelWriter(
                buffer,
                engine="openpyxl"
            ) as writer:

                export_df.to_excel(
                    writer,
                    index=False,
                    sheet_name="Selected Data"
                )

            buffer.seek(0)

            return StreamingResponse(
                buffer,
                media_type=(
                    "application/vnd.openxmlformats-officedocument."
                    "spreadsheetml.sheet"
                ),
                headers={
                    "Content-Disposition":
                    'attachment; filename="AnalyticStudio_Selected_Data.xlsx"'
                }
            )

    except HTTPException:
        raise

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )