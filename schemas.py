from pydantic import BaseModel, EmailStr, field_validator, Field, ConfigDict
from typing import Literal



TaskPriority = Literal["low", "medium", "high"]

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


    @field_validator("title", mode="before")
    @classmethod
    def strip_title(cls, value: object) -> object:


        if isinstance(value, str):
            return value.strip()

        return value


class TaskUpdate(BaseModel):
    title: str | None = Field(default= None, min_length=1, max_length=500)
    done: bool | None = None
    tag_ids: list[int] | None = None
    priority: TaskPriority | None = None

    @field_validator("title", mode="before")
    @classmethod
    def strip_title(cls, value: object) -> object:
    
    
        if isinstance(value, str):
            return value.strip()
    
        return value


class Task(BaseModel):
    id: int
    title: str
    done: bool = False
    priority: TaskPriority
    tags: list[TagOut] = []

    model_config = ConfigDict(from_attributes=True)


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
