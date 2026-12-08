import os
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict
 
 
class Settings(BaseSettings):
  database_url: str
  test_database_url: str
  secret_key: str = Field(min_length=32)
  access_token_expire_minutes: int = 60
  cors_origins: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ]
  environment: str =  "prod"

 
  model_config = SettingsConfigDict(env_file=".env")
 
 
settings = Settings()