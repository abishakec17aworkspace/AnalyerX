
import os
import json
import logging

import pandas as pd
from dotenv import load_dotenv
from google import genai


# =====================================================
# CONFIGURATION
# =====================================================

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# Set GEMINI_MODEL in your .env file to a model
# supported by your Gemini API key.
GEMINI_MODEL = os.getenv("GEMINI_MODEL")

logger = logging.getLogger(__name__)


# =====================================================
# DATASET SUMMARY
# =====================================================

def prepare_dataset_summary(df: pd.DataFrame):

    if df is None or df.empty:
        raise ValueError("Dataset is empty.")

    total_rows, total_columns = df.shape

    # Missing values
    missing_values = {
        str(column): int(count)
        for column, count in df.isnull().sum().items()
        if count > 0
    }

    # Duplicate rows
    duplicate_rows = int(df.duplicated().sum())

    # Data types
    data_types = {
        str(column): str(dtype)
        for column, dtype in df.dtypes.items()
    }

    # Numerical columns
    numerical_columns = df.select_dtypes(
        include="number"
    )

    # Categorical columns
    categorical_columns = df.select_dtypes(
        exclude="number"
    )

    # Numerical statistics
    numerical_summary = {}

    if not numerical_columns.empty:

        numerical_summary = (
            numerical_columns
            .describe()
            .round(2)
            .to_dict()
        )

    # Categorical statistics
    categorical_summary = {}

    for column in categorical_columns.columns[:20]:

        categorical_summary[str(column)] = {
            "unique_values": int(
                df[column].nunique()
            ),

            "top_values": {
                str(key): int(value)
                for key, value in (
                    df[column]
                    .value_counts()
                    .head(5)
                    .items()
                )
            }
        }

    # Sample data
    sample_df = df.head(8)

    sample_data = (
        sample_df
        .astype(object)
        .where(pd.notna(sample_df), None)
        .to_dict(orient="records")
    )

    summary = {

        "dataset_shape": {
            "rows": int(total_rows),
            "columns": int(total_columns)
        },

        "missing_values": missing_values,

        "duplicate_rows": duplicate_rows,

        "data_types": data_types,

        "numerical_summary": numerical_summary,

        "categorical_summary": categorical_summary,

        "sample_data": sample_data
    }

    return summary


# =====================================================
# GEMINI CLIENT
# =====================================================

def generate_gemini_response(prompt: str):

    if not GEMINI_API_KEY:
        raise RuntimeError(
            "GEMINI_API_KEY is missing. "
            "Configure it in your .env file."
        )

    if not GEMINI_MODEL:
        raise RuntimeError(
            "GEMINI_MODEL is missing. "
            "Configure a supported model in your .env file."
        )

    client = None

    try:

        client = genai.Client(
            api_key=GEMINI_API_KEY
        )

        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt
        )

        if not response or not response.text:

            raise RuntimeError(
                "Gemini returned an empty response."
            )

        return response.text

    except Exception as error:

        logger.exception(
            "Gemini generation failed"
        )

        raise RuntimeError(
            f"Gemini API error: {str(error)}"
        ) from error

    finally:

        if client is not None:
            client.close()


# =====================================================
# AUTOMATED DATASET INSIGHTS
# =====================================================

def generate_dataset_insights(df: pd.DataFrame):

    summary = prepare_dataset_summary(df)

    dataset_information = json.dumps(
        summary,
        default=str,
        indent=2,
        ensure_ascii=False
    )

    prompt = f"""
You are an expert data analyst working inside
Analytic Studio.

Analyze the following dataset information.

DATASET INFORMATION:

{dataset_information}

Generate a detailed but understandable analysis.

Use these sections:

1. Dataset Overview
2. Important Key Insights
3. Numerical Analysis
4. Categorical Analysis
5. Data Quality Issues
6. Missing Value Analysis
7. Potential Anomalies
8. Trends and Patterns
9. Recommended Data Cleaning Operations
10. Business Recommendations
11. Final Conclusion

IMPORTANT RULES:

- Use only the information provided.
- Do not invent statistics or values.
- Clearly distinguish observations from assumptions.
- Do not claim trends that cannot be established.
- Recommend suitable cleaning operations.
- Use actual dataset column names.
- Use simple professional language.
- Format the response using Markdown.
"""

    return generate_gemini_response(prompt)


# =====================================================
# ASK QUESTIONS ABOUT DATASET
# =====================================================

def ask_dataset_question(
    df: pd.DataFrame,
    question: str
):

    if not question or not question.strip():

        raise ValueError(
            "Please enter a valid question."
        )

    summary = prepare_dataset_summary(df)

    dataset_information = json.dumps(
        summary,
        default=str,
        indent=2,
        ensure_ascii=False
    )

    prompt = f"""
You are the AI Data Analyst of Analytic Studio.

Answer the user's question using the dataset
information provided below.

DATASET INFORMATION:

{dataset_information}

USER QUESTION:

{question}

INSTRUCTIONS:

- Answer using the supplied dataset information.
- Never invent results or statistics.
- Mention when information is insufficient.
- Explain calculations and reasoning clearly.
- Use actual column names.
- Give practical examples where useful.
- Format the response using Markdown.
"""

    return generate_gemini_response(prompt)
