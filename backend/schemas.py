"""Pydantic schemas for DisasterAI FastAPI backend."""

from typing import List, Literal, Optional, Tuple
from pydantic import BaseModel, Field

ObjectClass = Literal[
    "person",
    "vehicle",
    "building",
    "flood_region",
    "damaged_infrastructure",
]
DamageLevel = Literal["Low", "Moderate", "Severe", "Critical"]
DataSourceType = Literal["Satellite", "UAV Image", "UAV Video"]


class PixelBoundingBox(BaseModel):
    x: float = Field(..., ge=0, le=100, description="Left edge percentage (0-100)")
    y: float = Field(..., ge=0, le=100, description="Top edge percentage (0-100)")
    width: float = Field(..., ge=0, le=100, description="Width percentage (0-100)")
    height: float = Field(..., ge=0, le=100, description="Height percentage (0-100)")


class AnalyzedDetection(BaseModel):
    id: str
    objectClass: ObjectClass
    label: str
    confidence: float = Field(..., ge=0, le=1)
    damageStatus: DamageLevel
    bbox: PixelBoundingBox
    gpsEstimate: Tuple[float, float]


class AnalysisResponse(BaseModel):
    is_simulated: bool
    model_name: str
    data_source: DataSourceType
    filename: str
    processing_ms: int
    detections: List[AnalyzedDetection]
    message: str


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    model_name: str
    edge_runtime: str


class AgentStageStatus(BaseModel):
    id: str
    step: int
    name: str
    status: Literal["idle", "running", "completed", "warning"]
    description: str
    progress: int
    output_summary: str


class CameraMetadata(BaseModel):
    drone_lat: float = 26.1528
    drone_lng: float = 91.7412
    altitude_m: float = 80.0
    heading_deg: float = 0.0
    gimbal_pitch_deg: float = -65.0
    hfov_deg: float = 78.0
    vfov_deg: float = 48.0
    image_width: Optional[int] = 1920
    image_height: Optional[int] = 1080
