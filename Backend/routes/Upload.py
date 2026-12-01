
import io
import os
import pandas as pd

from fastapi import APIRouter, UploadFile, File, HTTPException

from services.dataset_services import (
    create_dataset,
    fetch_storage_debug_info
)

from services.DataOverview import Data_Overview_Output


router = APIRouter(
    prefix="/Upload",
    tags=["Upload"]
)


@router.post("/")
async def upload_dataset(dataset: UploadFile = File(...)):

    try:

        # 1. VALIDATE FILE

        if (
            not dataset.filename
            or not dataset.filename.lower().endswith(".csv")
        ):
            raise HTTPException(
                status_code=400,
                detail="Only CSV files are supported."
            )

        # 2. READ FILE

        content = await dataset.read()

        if not content:
            raise HTTPException(
                status_code=400,
                detail="Uploaded CSV file is empty."
            )

        # 3. CONVERT CSV INTO DATAFRAME

        df = pd.read_csv(io.BytesIO(content))

        if df.empty:
            raise HTTPException(
                status_code=400,
                detail="Uploaded CSV file contains no data."
            )

        # 4. STORE THROUGH DATASET SERVICE

        dataset_id = create_dataset(
            df=df,
            filename=dataset.filename,
            file_type="csv"
        )

        # 5. GENERATE DATASET OVERVIEW

        overview = Data_Overview_Output(df)

        # 6. DEBUG INFORMATION

        print("\n========== DATASET UPLOAD ==========")
        print("Backend Process ID:", os.getpid())
        print("Filename:", dataset.filename)
        print("Stored Dataset ID:", dataset_id)
        print("Rows:", len(df))
        print("Columns:", len(df.columns))
        print("Storage:", fetch_storage_debug_info())
        print("====================================\n")

        # 7. RETURN RESPONSE

        return {
            "success": True,
            "message": "CSV uploaded successfully.",
            "filename": dataset.filename,
            "file_size": len(content),
            "rows": len(df),
            "columns": len(df.columns),
            "dataset_id": dataset_id,
            "overview": overview
        }

    except HTTPException:
        raise

    except Exception as error:

        print("UPLOAD ERROR:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="Unable to upload and analyze the CSV file."
        )

    finally:
        await dataset.close()
