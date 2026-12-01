"""DisasterAI FastAPI Backend — REST API & AI Integration Entrypoint."""

import os
from fastapi import FastAPI, File, Form, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from backend.schemas import (
    AnalysisResponse,
    CameraMetadata,
    DataSourceType,
    HealthResponse,
)
from backend.services.agent_orchestrator import get_pipeline_stages
from backend.services.ai_detector import YOLODisasterDetector

app = FastAPI(
    title="DisasterAI Backend API",
    version="1.0.0",
    description="Geospatial & Computer Vision API for Intelligent Disaster Assessment & Response",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

detector = YOLODisasterDetector()


@app.get("/api/v1/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    return HealthResponse(
        status="ok",
        model_loaded=detector.is_loaded,
        model_name=detector.model_name,
        edge_runtime=os.getenv("DISASTERAI_EDGE_RUNTIME", "ONNX Runtime FP16"),
    )


@app.get("/api/v1/workflow/stages")
def workflow_stages():
    return {"stages": get_pipeline_stages()}


@app.post("/api/v1/analyze", response_model=AnalysisResponse)
async def analyze_media(
    file: UploadFile = File(...),
    data_source: DataSourceType = Form("UAV Image"),
    confidence_threshold: float = Form(0.65),
) -> AnalysisResponse:
    media_bytes = await file.read()
    meta = CameraMetadata()
    detections, is_simulated, processing_ms = detector.detect(
        media_bytes=media_bytes,
        filename=file.filename or "upload",
        data_source=data_source,
        confidence_threshold=confidence_threshold,
        camera_meta=meta,
    )

    message = (
        "Live CV model weights are not configured (set DISASTERAI_MODEL_PATH to enable YOLO inference). Returning empty detections rather than fabricating boxes."
        if is_simulated
        else f"Inference completed with {len(detections)} detections."
    )

    return AnalysisResponse(
        is_simulated=is_simulated,
        model_name=detector.model_name,
        data_source=data_source,
        filename=file.filename or "upload",
        processing_ms=processing_ms,
        detections=detections,
        message=message,
    )
