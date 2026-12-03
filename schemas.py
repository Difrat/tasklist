from pydantic import BaseModel, EmailStr, field_validator, Field, ConfigDict




class TagCreate(BaseModel):
    name: str = Field(min_length=1, max_length=50)


class TagOut(BaseModel):
    id: int
    name: str

    model_config = ConfigDict(from_attributes=True)


class TaskCreate(BaseModel):
    title: str
    done: bool = False
    tag_ids: list[int] = []


class TaskUpdate(BaseModel):
    title: str | None = None
    done: bool | None = None
    tag_ids: list[int] | None = None


class Task(BaseModel):
    id: int
    title: str
    done: bool = False
    priority: int | None = None
    tags: list[TagOut] = []

    model_config = ConfigDict(from_attributes=True)


class UserCreate(BaseModel):
    email: EmailStr
    password: str

    @field_validator("password")
    @classmethod
    def password_fits_bcrypt(cls, value: str) -> str:
        if len(value.encode()) > 72:
            raise ValueError("Password is longer than 72 bytes")
        return value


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

