
import io
import pandas as pd

from fastapi import APIRouter, UploadFile, File, HTTPException

# Use the shared storage module
from services.dataset_storage import store_dataset

from services.DataOverview import Data_Overview_Output


router = APIRouter(
    prefix="/Upload",
    tags=["Upload"]
)


@router.post("/")
async def upload_dataset(dataset: UploadFile = File(...)):

    try:
        # 1. Validate filename
        if not dataset.filename or not dataset.filename.lower().endswith(".csv"):
            raise HTTPException(
                status_code=400,
                detail="Only CSV files are supported."
            )

        # 2. Read uploaded file
        content = await dataset.read()

        if not content:
            raise HTTPException(
                status_code=400,
                detail="Uploaded CSV file is empty."
            )

        # 3. Read CSV using Pandas
        df = pd.read_csv(io.BytesIO(content))

        if df.empty:
            raise HTTPException(
                status_code=400,
                detail="Uploaded CSV file contains no data."
            )

        # 4. Store original DataFrame
        # Uses services.data_storage
        dataset_id = store_dataset(df)

        # 5. Generate dataset overview
        overview = Data_Overview_Output(df)

        # 6. Return upload response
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
