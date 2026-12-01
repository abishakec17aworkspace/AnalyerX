import re

import numpy as np
import pandas as pd


# =====================================================
# 1. COLUMN STANDARDIZATION
# =====================================================

def normalize_column_names(df: pd.DataFrame) -> pd.DataFrame:
    """Normalize column names and ensure they are unique."""

    df = df.copy(deep=True)

    normalized_columns = []

    for column in df.columns:
        name = str(column).strip().lower()
        name = re.sub(r"[^\w]+", "_", name)
        name = re.sub(r"_+", "_", name)
        name = name.strip("_")

        if not name:
            name = "column"

        normalized_columns.append(name)

    counts = {}
    unique_columns = []

    for name in normalized_columns:
        counts[name] = counts.get(name, 0) + 1

        if counts[name] == 1:
            candidate = name
        else:
            candidate = f"{name}_{counts[name]}"

        # Also protect against collisions with naturally occurring names
        base_candidate = candidate
        suffix = 2

        while candidate in unique_columns:
            candidate = f"{base_candidate}_{suffix}"
            suffix += 1

        unique_columns.append(candidate)

    df.columns = unique_columns

    return df


# =====================================================
# 2. COLUMN RULE RESOLUTION
# =====================================================

def resolve_column(
    df: pd.DataFrame,
    requested_column: str,
    original_to_normalized: dict = None
) -> str:
    """
    Resolve a frontend column name to the actual DataFrame column.

    Supports:
    - Original column names
    - Normalized column names
    - Case-insensitive matching
    """

    requested = str(requested_column).strip()

    if requested in df.columns:
        return requested

    original_to_normalized = original_to_normalized or {}

    mapped_column = original_to_normalized.get(requested)

    if mapped_column in df.columns:
        return mapped_column

    requested_lower = requested.lower()

    matches = [
        column
        for column in df.columns
        if str(column).strip().lower() == requested_lower
    ]

    if len(matches) == 1:
        return matches[0]

    if len(matches) > 1:
        raise ValueError(
            f"Column '{requested_column}' is ambiguous. "
            "Use its exact normalized column name."
        )

    raise KeyError(
        f"Column '{requested_column}' not found. "
        f"Available columns: {list(df.columns)}"
    )


# =====================================================
# 3. MISSING VALUE HANDLING
# =====================================================

def apply_missing_rule(
    df: pd.DataFrame,
    column: str,
    strategy: str,
    custom_value=None
) -> pd.DataFrame:

    df = df.copy(deep=True)

    if column not in df.columns:
        raise KeyError(f"Column '{column}' not found.")

    strategy = str(strategy).strip().lower()

    if strategy in ("", "keep", "none"):
        return df

    if strategy == "drop_rows":
        return df.dropna(subset=[column]).copy()

    if strategy == "fill_mean":

        if not pd.api.types.is_numeric_dtype(df[column]):
            raise ValueError(
                f"Mean requires a numeric column: '{column}'."
            )

        value = df[column].mean()

        if pd.notna(value):
            df[column] = df[column].fillna(value)

        return df

    if strategy == "fill_median":

        if not pd.api.types.is_numeric_dtype(df[column]):
            raise ValueError(
                f"Median requires a numeric column: '{column}'."
            )

        value = df[column].median()

        if pd.notna(value):
            df[column] = df[column].fillna(value)

        return df

    if strategy == "fill_mode":

        mode_values = df[column].mode(dropna=True)

        if not mode_values.empty:
            df[column] = df[column].fillna(mode_values.iloc[0])

        return df

    if strategy == "fill_custom":

        if custom_value is None:
            raise ValueError(
                f"A custom value is required for '{column}'."
            )

        if isinstance(custom_value, str) and custom_value.strip() == "":
            raise ValueError(
                f"A custom value is required for '{column}'."
            )

        value = custom_value

        if pd.api.types.is_numeric_dtype(df[column]):
            try:
                value = pd.to_numeric(value)
            except (ValueError, TypeError):
                raise ValueError(
                    f"Custom value for '{column}' must be numeric."
                )

        try:
            df[column] = df[column].fillna(value)
        except (ValueError, TypeError) as error:
            raise ValueError(
                f"Could not fill missing values in '{column}': {error}"
            )

        return df

    raise ValueError(
        f"Unsupported missing-value strategy '{strategy}' "
        f"for column '{column}'."
    )


# =====================================================
# 4. DUPLICATE REMOVAL
# =====================================================

def remove_duplicate_rows(
    df: pd.DataFrame
) -> tuple[pd.DataFrame, int]:

    df = df.copy(deep=True)

    duplicate_count = int(df.duplicated().sum())

    cleaned_df = df.drop_duplicates().copy()

    return cleaned_df, duplicate_count


# =====================================================
# 5. DATA TYPE CONVERSION
# =====================================================

def convert_column_dtype(
    df: pd.DataFrame,
    column: str,
    target_type: str
) -> pd.DataFrame:

    df = df.copy(deep=True)

    if column not in df.columns:
        raise KeyError(f"Column '{column}' not found.")

    aliases = {
        "integer": "int",
        "int64": "int",
        "int32": "int",
        "float64": "float",
        "float32": "float",
        "double": "float",
        "str": "string",
        "object": "string",
        "text": "string",
        "bool": "boolean",
        "date": "datetime",
        "timestamp": "datetime",
        "datetime64": "datetime",
    }

    target_type = str(target_type).strip().lower()
    target_type = aliases.get(target_type, target_type)

    valid_types = {
        "int",
        "float",
        "string",
        "boolean",
        "datetime",
    }

    if target_type not in valid_types:
        raise ValueError(
            f"Unsupported target type '{target_type}' for '{column}'."
        )

    original_series = df[column]

    # INTEGER
    if target_type == "int":

        converted = pd.to_numeric(
            original_series,
            errors="coerce"
        )

        invalid = original_series.notna() & converted.isna()

        fractional = (
            converted.notna()
            & (converted % 1 != 0)
        )

        if invalid.any() or fractional.any():
            bad_values = original_series[
                invalid | fractional
            ].head(5).tolist()

            raise ValueError(
                f"Cannot convert '{column}' to integer. "
                f"Invalid values: {bad_values}"
            )

        try:
            df[column] = converted.astype("Int64")
        except (ValueError, TypeError, OverflowError) as error:
            raise ValueError(
                f"Integer conversion failed for '{column}': {error}"
            )

    # FLOAT
    elif target_type == "float":

        converted = pd.to_numeric(
            original_series,
            errors="coerce"
        )

        invalid = original_series.notna() & converted.isna()

        if invalid.any():
            bad_values = original_series[invalid].head(5).tolist()

            raise ValueError(
                f"Cannot convert '{column}' to float. "
                f"Invalid values: {bad_values}"
            )

        try:
            df[column] = converted.astype("Float64")
        except (ValueError, TypeError, OverflowError) as error:
            raise ValueError(
                f"Float conversion failed for '{column}': {error}"
            )

    # STRING
    elif target_type == "string":
        df[column] = original_series.astype("string")

    # BOOLEAN
    elif target_type == "boolean":

        def parse_boolean(value):

            if pd.isna(value):
                return pd.NA

            if isinstance(value, (bool, np.bool_)):
                return bool(value)

            if isinstance(
                value,
                (int, float, np.integer, np.floating)
            ):
                if value == 1:
                    return True

                if value == 0:
                    return False

            normalized = str(value).strip().lower()

            if normalized in ("true", "yes", "1"):
                return True

            if normalized in ("false", "no", "0"):
                return False

            raise ValueError(
                f"Invalid boolean value: {value}"
            )

        try:
            df[column] = (
                original_series
                .apply(parse_boolean)
                .astype("boolean")
            )
        except ValueError as error:
            raise ValueError(
                f"Boolean conversion failed for '{column}': {error}"
            )

    # DATETIME
    elif target_type == "datetime":

        converted = pd.to_datetime(
            original_series,
            errors="coerce"
        )

        invalid = original_series.notna() & converted.isna()

        if invalid.any():
            bad_values = original_series[invalid].head(5).tolist()

            raise ValueError(
                f"Cannot convert '{column}' to datetime. "
                f"Invalid values: {bad_values}"
            )

        df[column] = converted

    return df


# =====================================================
# 6. COMPLETE DATASET PROCESSING
# =====================================================

def process_dataset(
    original_df: pd.DataFrame,
    missing_rules: dict = None,
    custom_values: dict = None,
    remove_duplicates: bool = True,
    normalize_columns: bool = True,
    dtype_rules: dict = None
) -> tuple[pd.DataFrame, dict]:

    # ---------------------------------------------
    # INPUT VALIDATION
    # ---------------------------------------------

    if not isinstance(original_df, pd.DataFrame):
        raise TypeError(
            "Input must be a Pandas DataFrame."
        )

    if original_df.empty:
        raise ValueError(
            "Cannot process an empty dataset."
        )

    # Always work on a deep copy.
    df = original_df.copy(deep=True)

    missing_rules = missing_rules or {}
    custom_values = custom_values or {}
    dtype_rules = dtype_rules or {}

    if not isinstance(missing_rules, dict):
        raise TypeError("missing_rules must be a dictionary.")

    if not isinstance(custom_values, dict):
        raise TypeError("custom_values must be a dictionary.")

    if not isinstance(dtype_rules, dict):
        raise TypeError("dtype_rules must be a dictionary.")

    report = {
        "operations": [],
        "duplicates_removed": 0,
        "dtype_changes": {},
        "original_rows": int(len(df)),
        "original_columns": int(len(df.columns)),
    }

    # ---------------------------------------------
    # STEP 1: NORMALIZE COLUMN NAMES
    # ---------------------------------------------

    original_columns = list(df.columns)
    original_to_normalized = {}

    if normalize_columns:

        df = normalize_column_names(df)

        normalized_columns = list(df.columns)

        # Map each original column name to its normalized name.
        for old_column, new_column in zip(
            original_columns,
            normalized_columns
        ):
            original_to_normalized[str(old_column)] = new_column

        if original_columns != normalized_columns:
            report["operations"].append(
                "Column names standardized"
            )

    # ---------------------------------------------
    # STEP 2: HANDLE MISSING VALUES
    # ---------------------------------------------

    for requested_column, strategy in missing_rules.items():

        if strategy is None:
            continue

        strategy = str(strategy).strip().lower()

        if strategy in ("", "keep", "none"):
            continue

        actual_column = resolve_column(
            df,
            requested_column,
            original_to_normalized
        )

        before_count = int(
            df[actual_column].isna().sum()
        )

        # Custom values may use either the original or normalized key.
        custom_value = custom_values.get(requested_column)

        if custom_value is None:
            original_key = next(
                (
                    old_name
                    for old_name, normalized_name
                    in original_to_normalized.items()
                    if normalized_name == actual_column
                ),
                None
            )

            if original_key is not None:
                custom_value = custom_values.get(original_key)

        df = apply_missing_rule(
            df=df,
            column=actual_column,
            strategy=strategy,
            custom_value=custom_value
        )

        after_count = (
            int(df[actual_column].isna().sum())
            if actual_column in df.columns
            else 0
        )

        handled_count = before_count - after_count

        if handled_count > 0:
            report["operations"].append(
                f"{actual_column}: {strategy} "
                f"({handled_count} missing values handled)"
            )

        if strategy == "drop_rows":
            removed_rows = before_count - after_count

            if removed_rows > 0:
                report["operations"].append(
                    f"{actual_column}: removed {removed_rows} rows "
                    "containing missing values"
                )

    # ---------------------------------------------
    # STEP 3: DATA TYPE CONVERSION
    # ---------------------------------------------

    for requested_column, target_type in dtype_rules.items():

        if target_type is None:
            continue

        if str(target_type).strip().lower() in ("", "keep", "none"):
            continue

        actual_column = resolve_column(
            df,
            requested_column,
            original_to_normalized
        )

        old_dtype = str(df[actual_column].dtype)

        df = convert_column_dtype(
            df=df,
            column=actual_column,
            target_type=target_type
        )

        new_dtype = str(df[actual_column].dtype)

        if old_dtype != new_dtype:

            report["dtype_changes"][actual_column] = {
                "from": old_dtype,
                "to": new_dtype,
            }

            report["operations"].append(
                f"{actual_column}: {old_dtype} -> {new_dtype}"
            )

    # ---------------------------------------------
    # STEP 4: REMOVE DUPLICATES
    # ---------------------------------------------

    if remove_duplicates:

        df, duplicate_count = remove_duplicate_rows(df)

        report["duplicates_removed"] = duplicate_count

        if duplicate_count > 0:
            report["operations"].append(
                f"Removed {duplicate_count} duplicate rows"
            )

    # ---------------------------------------------
    # STEP 5: RESET INDEX
    # ---------------------------------------------

    df = df.reset_index(drop=True)

    report["final_rows"] = int(len(df))
    report["final_columns"] = int(len(df.columns))
    report["rows_removed"] = (
        report["original_rows"] - report["final_rows"]
    )

    return df, report