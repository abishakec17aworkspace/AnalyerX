
import pandas as pd
import numpy as np
import re


# =====================================================
# 1. COLUMN STANDARDIZATION
# =====================================================

def normalize_column_names(df: pd.DataFrame) -> pd.DataFrame:

    df = df.copy()

    normalized_columns = []

    for column in df.columns:

        name = str(column).strip().lower()

        name = re.sub(r"[^\w]+", "_", name)

        name = re.sub(r"_+", "_", name)

        name = name.strip("_")

        if not name:
            name = "column"

        normalized_columns.append(name)

    # Resolve duplicate names after normalization
    counts = {}
    unique_columns = []

    for name in normalized_columns:

        counts[name] = counts.get(name, 0) + 1

        if counts[name] > 1:
            name = f"{name}_{counts[name]}"

        unique_columns.append(name)

    df.columns = unique_columns

    return df


# =====================================================
# 2. MISSING VALUE HANDLING
# =====================================================

def apply_missing_rule(
    df: pd.DataFrame,
    column: str,
    strategy: str,
    custom_value=None
) -> pd.DataFrame:

    df = df.copy()

    if column not in df.columns:
        raise KeyError(f"Column '{column}' not found.")

    if strategy == "keep":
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

            df[column] = df[column].fillna(
                mode_values.iloc[0]
            )

        return df

    if strategy == "fill_custom":

        if custom_value is None:
            raise ValueError(
                f"Custom value required for '{column}'."
            )

        value = custom_value

        if pd.api.types.is_numeric_dtype(df[column]):

            try:
                value = pd.to_numeric(value)

            except (ValueError, TypeError):

                raise ValueError(
                    f"Custom value for '{column}' must be numeric."
                )

        df[column] = df[column].fillna(value)

        return df

    raise ValueError(
        f"Unsupported missing strategy: {strategy}"
    )


# =====================================================
# 3. DUPLICATE REMOVAL
# =====================================================

def remove_duplicate_rows(
    df: pd.DataFrame
) -> tuple[pd.DataFrame, int]:

    df = df.copy()

    duplicate_count = int(df.duplicated().sum())

    cleaned_df = df.drop_duplicates().copy()

    return cleaned_df, duplicate_count


# =====================================================
# 4. DATA TYPE CONVERSION
# =====================================================

def convert_column_dtype(
    df: pd.DataFrame,
    column: str,
    target_type: str
) -> pd.DataFrame:

    df = df.copy()

    if column not in df.columns:
        raise KeyError(
            f"Column '{column}' not found."
        )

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
        "datetime64": "datetime"
    }

    target_type = str(target_type).strip().lower()

    target_type = aliases.get(
        target_type,
        target_type
    )

    valid_types = [
        "int",
        "float",
        "string",
        "boolean",
        "datetime"
    ]

    if target_type not in valid_types:
        raise ValueError(
            f"Unsupported target type: {target_type}"
        )

    original_series = df[column]

    # ---------------------------------------------
    # INTEGER
    # ---------------------------------------------

    if target_type == "int":

        converted = pd.to_numeric(
            original_series,
            errors="coerce"
        )

        invalid = (
            original_series.notna() &
            converted.isna()
        )

        fractional = (
            converted.notna() &
            (converted % 1 != 0)
        )

        if invalid.any() or fractional.any():

            bad_values = original_series[
                invalid | fractional
            ].head(5).tolist()

            raise ValueError(
                f"Cannot convert '{column}' to integer. "
                f"Invalid values: {bad_values}"
            )

        df[column] = converted.astype("Int64")

    # ---------------------------------------------
    # FLOAT
    # ---------------------------------------------

    elif target_type == "float":

        converted = pd.to_numeric(
            original_series,
            errors="coerce"
        )

        invalid = (
            original_series.notna() &
            converted.isna()
        )

        if invalid.any():

            bad_values = original_series[
                invalid
            ].head(5).tolist()

            raise ValueError(
                f"Cannot convert '{column}' to float. "
                f"Invalid values: {bad_values}"
            )

        df[column] = converted.astype("Float64")

    # ---------------------------------------------
    # STRING
    # ---------------------------------------------

    elif target_type == "string":

        df[column] = original_series.astype("string")

    # ---------------------------------------------
    # BOOLEAN
    # ---------------------------------------------

    elif target_type == "boolean":

        def parse_boolean(value):

            if pd.isna(value):
                return pd.NA

            if isinstance(value, (bool, np.bool_)):
                return bool(value)

            if isinstance(value, (int, float, np.integer, np.floating)):

                if value == 1:
                    return True

                if value == 0:
                    return False

            normalized = str(value).strip().lower()

            if normalized in ["true", "yes", "1"]:
                return True

            if normalized in ["false", "no", "0"]:
                return False

            raise ValueError(
                f"Invalid boolean value: {value}"
            )

        try:

            df[column] = original_series.apply(
                parse_boolean
            ).astype("boolean")

        except ValueError as error:

            raise ValueError(
                f"Boolean conversion failed for '{column}': {error}"
            )

    # ---------------------------------------------
    # DATETIME
    # ---------------------------------------------

    elif target_type == "datetime":

        try:

            converted = pd.to_datetime(
                original_series,
                errors="coerce"
            )

            invalid = (
                original_series.notna() &
                converted.isna()
            )

            if invalid.any():

                bad_values = original_series[
                    invalid
                ].head(5).tolist()

                raise ValueError(
                    f"Invalid datetime values: {bad_values}"
                )

            df[column] = converted

        except (ValueError, TypeError) as error:

            raise ValueError(
                f"Datetime conversion failed for '{column}': {error}"
            )

    return df


# =====================================================
# 5. COMPLETE DATASET PROCESSING
# =====================================================

def process_dataset(
    original_df: pd.DataFrame,
    missing_rules: dict = None,
    custom_values: dict = None,
    remove_duplicates: bool = True,
    normalize_columns: bool = True,
    dtype_rules: dict = None
) -> tuple[pd.DataFrame, dict]:

    if not isinstance(original_df, pd.DataFrame):
        raise TypeError(
            "Input must be a Pandas DataFrame."
        )

    if original_df.empty:
        raise ValueError(
            "Cannot process an empty dataset."
        )

    # Preserve original data
    df = original_df.copy(deep=True)

    missing_rules = missing_rules or {}
    custom_values = custom_values or {}
    dtype_rules = dtype_rules or {}

    report = {
        "operations": [],
        "duplicates_removed": 0,
        "dtype_changes": {}
    }

    # ---------------------------------------------
    # STEP 1: STANDARDIZE COLUMN NAMES
    # ---------------------------------------------

    if normalize_columns:

        original_columns = list(df.columns)

        df = normalize_column_names(df)

        if original_columns != list(df.columns):

            report["operations"].append(
                "Column names standardized"
            )

    # ---------------------------------------------
    # STEP 2: HANDLE MISSING VALUES
    # ---------------------------------------------

    for column, strategy in missing_rules.items():

        if column not in df.columns:

            if normalize_columns:
                raise KeyError(
                    f"Configured column '{column}' not found."
                )

            matching = [
                col for col in df.columns
                if str(col).strip().lower()
                == str(column).strip().lower()
            ]

            if not matching:
                raise KeyError(
                    f"Configured column '{column}' not found."
                )

            actual_column = matching[0]

        else:
            actual_column = column

        before_count = int(
            df[actual_column].isna().sum()
        )

        df = apply_missing_rule(
            df=df,
            column=actual_column,
            strategy=strategy,
            custom_value=custom_values.get(column)
        )

        after_count = (
            int(df[actual_column].isna().sum())
            if actual_column in df.columns
            else 0
        )

        if before_count > after_count:

            report["operations"].append(
                f"{actual_column}: {strategy} "
                f"({before_count - after_count} missing values handled)"
            )

    # ---------------------------------------------
    # STEP 3: DATA TYPE CONVERSION
    # ---------------------------------------------

    for column, target_type in dtype_rules.items():

        if column not in df.columns:

            raise KeyError(
                f"Data type conversion column '{column}' not found."
            )

        old_dtype = str(df[column].dtype)

        df = convert_column_dtype(
            df=df,
            column=column,
            target_type=target_type
        )

        new_dtype = str(df[column].dtype)

        if old_dtype != new_dtype:

            report["dtype_changes"][column] = {
                "from": old_dtype,
                "to": new_dtype
            }

            report["operations"].append(
                f"{column}: {old_dtype} → {new_dtype}"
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

    return df, report
