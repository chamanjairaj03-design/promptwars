"""Georeferencing utilities for projecting aerial pixel detections to WGS84 GPS."""

import math
from typing import Tuple
from backend.schemas import CameraMetadata, PixelBoundingBox

EARTH_METERS_PER_DEG_LAT = 111_320.0


def pixel_bbox_to_gps(
    bbox: PixelBoundingBox,
    meta: CameraMetadata,
) -> Tuple[float, float]:
    """Estimate WGS84 (latitude, longitude) for a normalized pixel bounding box center.

    Uses flat-earth ground footprint projection based on UAV altitude, gimbal pitch,
    and camera FOV. Replace with DEM/orthophoto homography for production terrain.
    """
    center_x_norm = (bbox.x + bbox.width / 2.0 - 50.0) / 100.0
    center_y_norm = (50.0 - (bbox.y + bbox.height / 2.0)) / 100.0

    # Ground swath width/height approximation at nadir/oblique gimbal angle
    pitch_rad = math.radians(max(15.0, min(90.0, abs(meta.gimbal_pitch_deg))))
    slant_range_m = meta.altitude_m / math.sin(pitch_rad)

    swath_w_m = 2.0 * slant_range_m * math.tan(math.radians(meta.hfov_deg / 2.0))
    swath_h_m = 2.0 * slant_range_m * math.tan(math.radians(meta.vfov_deg / 2.0))

    dx_local_m = center_x_norm * swath_w_m
    dy_local_m = center_y_norm * swath_h_m

    # Rotate local camera frame by aircraft heading
    heading_rad = math.radians(meta.heading_deg)
    east_m = dx_local_m * math.cos(heading_rad) + dy_local_m * math.sin(heading_rad)
    north_m = -dx_local_m * math.sin(heading_rad) + dy_local_m * math.cos(heading_rad)

    lat_offset = north_m / EARTH_METERS_PER_DEG_LAT
    meters_per_deg_lon = EARTH_METERS_PER_DEG_LAT * math.cos(math.radians(meta.drone_lat))
    lng_offset = east_m / max(1.0, meters_per_deg_lon)

    return (
        round(meta.drone_lat + lat_offset, 6),
        round(meta.drone_lng + lng_offset, 6),
    )
