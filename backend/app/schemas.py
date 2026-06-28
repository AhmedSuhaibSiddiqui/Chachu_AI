from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, Field, field_validator


class SettingsResponse(BaseModel):
    tone: str
    nickname: Optional[str] = None
    title: Optional[str] = None


class SettingsUpdate(BaseModel):
    tone: Optional[str] = None
    nickname: Optional[str] = Field(default=None, max_length=32)
    title: Optional[str] = Field(default=None, max_length=100)


class ChatRequest(BaseModel):
    session_id: str = Field(..., min_length=36, max_length=36)
    message_id: Optional[str] = None
    message: str = Field(..., min_length=1, max_length=2000)
    preferences: Optional[dict] = None
    image_data: Optional[str] = None
    file_data: Optional[str] = None
    file_name: Optional[str] = None

    @field_validator("message")
    @classmethod
    def strip_message(cls, v: str) -> str:
        stripped = v.strip()
        if not stripped:
            raise ValueError("Message cannot be empty or whitespace only.")
        return stripped


class YoutubeVideo(BaseModel):
    video_id: str
    title: str
    channel: str
    thumbnail: str


class SongResult(BaseModel):
    mood: str
    tracks: list[YoutubeVideo]


class ChatResponse(BaseModel):
    reply: str
    reaction: str
    domain: str
    song: Optional[SongResult] = None
    new_preferences: Optional[dict] = None


class MessageOut(BaseModel):
    id: str
    sender: str
    text: str
    timestamp: float
    reaction: Optional[str] = None
    domain: Optional[str] = None
    tracks: Optional[list[YoutubeVideo]] = None

    model_config = {"from_attributes": True}


class UserSignup(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: str = Field(..., min_length=5, max_length=100, pattern=r"^[\w\.-]+@[\w\.-]+\.\w+$")
    password: str = Field(..., min_length=8, max_length=100)

    @field_validator("password")
    @classmethod
    def validate_strong_password(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters long.")
        if not any(char.isdigit() for char in v):
            raise ValueError("Password must contain at least one digit.")
        if not any(char.isalpha() for char in v):
            raise ValueError("Password must contain at least one letter.")
        return v


class UserLogin(BaseModel):
    username_or_email: str = Field(..., min_length=3, max_length=100)
    password: str = Field(..., min_length=6, max_length=100)


class UserResponse(BaseModel):
    id: str
    username: str
    email: str
    preferences: Optional[dict] = None

    model_config = {"from_attributes": True}


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class DostiRequest(BaseModel):
    session_ids: list[str]


class DostiStats(BaseModel):
    score: int
    level: int
    title: str
    nextLevelScore: int
    prevLevelScore: int
    percentage: int
