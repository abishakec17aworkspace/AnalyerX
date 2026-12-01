
import logging

from fastapi import APIRouter, HTTPException, Query
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel, Field

from Storage.dataset_store import (
    get_dataset_by_version,
    get_available_versions
)

from services.genai_services import (
    generate_dataset_insights,
    ask_dataset_question
)


# =====================================================
# ROUTER
# =====================================================

router = APIRouter(
    prefix="/AI",
    tags=["AI Insights"]
)

logger = logging.getLogger(__name__)


# =====================================================
# REQUEST MODEL
# =====================================================

class AIQuestion(BaseModel):

    question: str = Field(
        ...,
        min_length=2,
        max_length=1000
    )


# =====================================================
# GET SELECTED DATASET VERSION
# =====================================================

def get_selected_dataset(
    dataset_id: str,
    version: str
):

    try:

        available_versions = get_available_versions(
            dataset_id
        )

        if version not in available_versions:

            raise HTTPException(
                status_code=404,
                detail=(
                    f"Dataset version '{version}' "
                    f"is not available. "
                    f"Available versions: {available_versions}"
                )
            )

        df = get_dataset_by_version(
            dataset_id,
            version
        )

        if df is None or df.empty:

            raise HTTPException(
                status_code=404,
                detail="Dataset is empty or unavailable."
            )

        return df.copy(deep=True)

    except HTTPException:
        raise

    except KeyError:

        raise HTTPException(
            status_code=404,
            detail=(
                f"Dataset '{dataset_id}' was not found. "
                "Please upload the dataset again."
            )
        )

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


# =====================================================
# GENERATE DATASET INSIGHTS
# POST /AI/insights/{dataset_id}
# =====================================================

@router.post("/insights/{dataset_id}")
async def generate_insights(
    dataset_id: str,
    version: str = Query(default="original")
):

    df = get_selected_dataset(
        dataset_id,
        version
    )

    try:

        result = await run_in_threadpool(
            generate_dataset_insights,
            df
        )

        return {
            "success": True,
            "dataset_id": dataset_id,
            "version": version,
            "insights": result
        }

    except Exception as error:

        logger.exception(
            "AI INSIGHTS ERROR"
        )

        raise HTTPException(
            status_code=502,
            detail=str(error)
        )


# =====================================================
# ASK QUESTIONS ABOUT DATASET
# POST /AI/ask/{dataset_id}
# =====================================================

@router.post("/ask/{dataset_id}")
async def ask_ai(
    dataset_id: str,
    request: AIQuestion,
    version: str = Query(default="original")
):

    df = get_selected_dataset(
        dataset_id,
        version
    )

    try:

        result = await run_in_threadpool(
            ask_dataset_question,
            df,
            request.question
        )

        return {
            "success": True,
            "dataset_id": dataset_id,
            "version": version,
            "question": request.question,
            "answer": result
        }

    except Exception as error:

        logger.exception(
            "AI QUESTION ERROR"
        )

        raise HTTPException(
            status_code=502,
            detail=str(error)
        )
