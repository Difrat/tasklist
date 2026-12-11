import bcrypt
import uuid
import jwt


from jwt.exceptions import PyJWTError
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException
from config import settings
 
def hash_password(password: str) -> str:
  return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
 
 
def verify_password(password: str, hashed: str) -> bool:
  return bcrypt.checkpw(password.encode(), hashed.encode())
 
 
def create_access_token(user_id: int) -> str:
  now = datetime.now(timezone.utc)
  
  payload = {"sub": str(user_id), 
             "exp": now + timedelta(minutes=settings.access_token_expire_minutes), 
             "jti": str(uuid.uuid4()), 
             "iat": now, 
             "type": "access"}
  
  return jwt.encode(payload, settings.secret_key, algorithm="HS256")
 
 
def decode_access_token(token: str) -> dict:
  try:
      payload = jwt.decode(token, settings.secret_key, algorithms=["HS256"])
      return payload
  except (PyJWTError, KeyError, ValueError):
      raise HTTPException(status_code=401, detail="Invalid token")
 
