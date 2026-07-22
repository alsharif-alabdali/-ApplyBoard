from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, Field, field_validator


def _normalize_email(value: str) -> str:
    return value.strip().lower()


class UserCreate(BaseModel):
    email: str
    password: str
    name: str | None = None

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return _normalize_email(value)


class UserLogin(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return _normalize_email(value)


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    email: str
    name: str | None = None


class UserRead(BaseModel):
    id: int
    email: str
    name: str | None = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ColumnBase(BaseModel):
    name: str
    position: int | None = None


class ColumnCreate(ColumnBase):
    board_id: int | None = None


class ColumnUpdate(BaseModel):
    name: str | None = None
    position: int | None = None


class CardBase(BaseModel):
    company: str
    role: str
    location: str | None = None
    deadline: date | None = None
    job_url: str | None = None
    notes: str | None = None


class CardCreate(CardBase):
    column_id: int
    position: int | None = None


class CardUpdate(BaseModel):
    company: str | None = None
    role: str | None = None
    location: str | None = None
    deadline: date | None = None
    job_url: str | None = None
    notes: str | None = None
    column_id: int | None = None
    position: int | None = None


class CardRead(CardBase):
    id: int
    column_id: int
    position: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ColumnRead(BaseModel):
    id: int
    board_id: int
    name: str
    position: int
    is_locked: bool
    created_at: datetime
    cards: list[CardRead] = []

    model_config = ConfigDict(from_attributes=True)


class BoardRead(BaseModel):
    id: int
    user_id: int
    name: str
    created_at: datetime
    columns: list[ColumnRead] = []

    model_config = ConfigDict(from_attributes=True)


class AnalyticsResponse(BaseModel):
    total_applications: int
    by_status: dict[str, int]
    response_rate: float
    applications_per_week: dict[str, int]
