from pydantic import BaseModel, EmailStr, field_validator, Field, ConfigDict, computed_field
from typing import Literal
from datetime import datetime, tzinfo, timezone



TaskPriority = Literal["low", "medium", "high"]

def _ensure_utc(value: datetime | None) -> datetime | None:
    if value is None:
        return None
    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc)


class TagCreate(BaseModel):
    name: str = Field(min_length=1, max_length=50)


class TagOut(BaseModel):
    id: int
    name: str

    model_config = ConfigDict(from_attributes=True)


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=500)
    done: bool = False
    tag_ids: list[int] = []
    priority: TaskPriority = "medium"
    due_date: datetime | None = None


    @field_validator("title", mode="before")
    @classmethod
    def strip_title(cls, value: object) -> object:


        if isinstance(value, str):
            return value.strip()

        return value

    @field_validator("due_date")
    @classmethod
    def validate_due_date(cls, value: datetime) -> datetime | None:
        return _ensure_utc(value)


class TaskUpdate(BaseModel):
    title: str | None = Field(default= None, min_length=1, max_length=500)
    done: bool | None = None
    tag_ids: list[int] | None = None
    priority: TaskPriority | None = None
    due_date: datetime | None = None

    @field_validator("title", mode="before")
    @classmethod
    def strip_title(cls, value: object) -> object:
    
    
        if isinstance(value, str):
            return value.strip()
    
        return value

    @field_validator("due_date")
    @classmethod
    def timezone_utc(cls, value: datetime) -> datetime | None:
        return _ensure_utc(value)


class Task(BaseModel):
    id: int
    title: str
    done: bool = False
    priority: TaskPriority
    tags: list[TagOut] = []
    due_date: datetime | None = None
    completed_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)

    @computed_field
    @property
    def is_overdue(self) -> bool:
        return (not self.done and 
                self.due_date is not None 
                and self.due_date < datetime.now(timezone.utc))


class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)

    @field_validator("password")
    @classmethod
    def password_fits_bcrypt(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Password cannot be blank")
        if len(value.encode()) > 72:
            raise ValueError("Password is longer than 72 bytes")
        return value

class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserOut(BaseModel):
    id: int
    email: EmailStr


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    


class TaskStatsOut(BaseModel):
    total: int
    completed: int
    active: int

class PasswordChange(BaseModel):
    current_password: str = Field(min_length=8, max_length=128)
    new_password: str = Field(min_length=8)

    @field_validator("new_password")
    @classmethod
    def password_fits_bcrypt(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Password cannot be blank")
        if len(value.encode()) > 72:
            raise ValueError("Password is longer than 72 bytes")
        return value

class AccountDelete(BaseModel):
    password: str = Field(min_length=8, max_length=128)
