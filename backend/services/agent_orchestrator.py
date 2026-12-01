"""7-agent autonomous pipeline orchestrator for DisasterAI."""

from typing import List
from backend.schemas import AgentStageStatus


def get_pipeline_stages() -> List[AgentStageStatus]:
    """Return structured status for the 7 DisasterAI pipeline agents."""
    return [
        AgentStageStatus(
            id="agent-1",
            step=1,
            name="Data Collection Agent",
            status="completed",
            description="Collects satellite tiles and UAV imagery/video telemetry.",
            progress=100,
            output_summary="Sentinel-2 + UAV stream synchronized",
        ),
        AgentStageStatus(
            id="agent-2",
            step=2,
            name="Image Processing Agent",
            status="completed",
            description="Performs orthorectification, frame extraction, and pre/post registration.",
            progress=100,
            output_summary="48 keyframes normalized",
        ),
        AgentStageStatus(
            id="agent-3",
            step=3,
            name="Object Detection Agent",
            status="completed",
            description="Identifies people, vehicles, buildings, flood regions, and damaged infrastructure.",
            progress=100,
            output_summary="CV detector adapter ready",
        ),
        AgentStageStatus(
            id="agent-4",
            step=4,
            name="Georeferencing Agent",
            status="completed",
            description="Projects pixel bounding boxes to WGS84 GPS coordinates via camera metadata.",
            progress=100,
            output_summary="EPSG:4326 projection active",
        ),
        AgentStageStatus(
            id="agent-5",
            step=5,
            name="Damage Assessment Agent",
            status="completed",
            description="Classifies damage into Low, Moderate, Severe, and Critical tiers.",
            progress=100,
            output_summary="Damage matrix computed",
        ),
        AgentStageStatus(
            id="agent-6",
            step=6,
            name="Geospatial Intelligence Agent",
            status="completed",
            description="Correlates detections with road networks, hospitals, and shelters.",
            progress=100,
            output_summary="Corridor accessibility evaluated",
        ),
        AgentStageStatus(
            id="agent-7",
            step=7,
            name="Response Planning Agent",
            status="completed",
            description="Generates prioritized emergency response and dispatch recommendations.",
            progress=100,
            output_summary="Prioritized action cards generated",
        ),
    ]
