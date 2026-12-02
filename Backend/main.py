
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.Upload import router as uploader_route
from routes.processing import router as processing_router
from routes.export import router as cleaning_export_router

from routes.processing_studio import router as processing_studio_router
from routes.processing_studio import export_router as studio_export_router

from routes.dataset import router as dataset_router

from routes.ai_Insights import router as ai_router


app = FastAPI(
    title="Analytic Studio API",
    description="Dataset Upload, Cleaning, Processing, Retrieval and Export API",
    version="1.0.0",
    debug=False
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://analytic-studio.vercel.app/"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/")
def home():
    return {
        "message": "Analytic Studio API is Started"
    }


@app.get("/Health")
def health():
    return {
        "message": "Health check successful",
        "status": "Running"
    }


# Register routers
app.include_router(uploader_route)
app.include_router(processing_router)

app.include_router(ai_router)

app.include_router(cleaning_export_router)

app.include_router(processing_studio_router)
app.include_router(studio_export_router)

app.include_router(dataset_router)
