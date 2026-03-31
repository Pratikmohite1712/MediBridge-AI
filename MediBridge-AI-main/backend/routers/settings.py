from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter(prefix="/settings", tags=["Settings"])

# In-memory for demo; in production use DB per user
low_bandwidth_mode = {"enabled": False}


class LowBandwidthToggle(BaseModel):
    enabled: bool


@router.post("/low-bandwidth")
def toggle_low_bandwidth(data: LowBandwidthToggle):
    low_bandwidth_mode["enabled"] = data.enabled
    return {
        "low_bandwidth": data.enabled,
        "message": f"Low bandwidth mode {'enabled' if data.enabled else 'disabled'}",
        "restrictions": ["video_disabled", "audio_chat_only"] if data.enabled else [],
    }


@router.get("/low-bandwidth")
def get_low_bandwidth():
    return low_bandwidth_mode
