
import pandas as pd

from Storage.dataset_store import (
    store_dataset,
    get_dataset_by_version,
    get_available_versions,
)

from services.cleaning_service import clean_dataset


# ==========================================
# 1. CREATE SAMPLE DATASET
# ==========================================

df = pd.DataFrame({
    "Name": ["Arun", "Bala", "Arun", None],
    "Age": [22, 25, 22, None],
    "Salary": [20000, 30000, 20000, 40000]
})


# ==========================================
# 2. STORE ORIGINAL DATASET
# ==========================================

dataset_id = store_dataset(
    df=df,
    filename="employees.csv",
    file_type="csv"
)

print("Dataset ID:", dataset_id)

print("\nOriginal Dataset:")
print(get_dataset_by_version(dataset_id, "original"))


# ==========================================
# 3. CLEAN ORIGINAL → V1
# ==========================================

result_v1 = clean_dataset(
    dataset_id=dataset_id,
    base_version="original"
)

print("\nCleaning Result V1:")
print(result_v1["cleaning_summary"])

print("\nCreated Version:", result_v1["new_version"])


# ==========================================
# 4. CLEAN V1 → V2
# ==========================================

result_v2 = clean_dataset(
    dataset_id=dataset_id,
    base_version="v1"
)

print("\nCleaning Result V2:")
print(result_v2["cleaning_summary"])

print("\nCreated Version:", result_v2["new_version"])


# ==========================================
# 5. CHECK AVAILABLE VERSIONS
# ==========================================

print("\nAvailable Versions:")
print(get_available_versions(dataset_id))


# ==========================================
# 6. VERIFY ORIGINAL DATA
# ==========================================

print("\nOriginal Dataset After Cleaning:")
print(get_dataset_by_version(dataset_id, "original"))


# ==========================================
# 7. VERIFY V1 AND V2
# ==========================================

print("\nVersion V1:")
print(get_dataset_by_version(dataset_id, "v1"))

print("\nVersion V2:")
print(get_dataset_by_version(dataset_id, "v2"))
