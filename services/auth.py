from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError
from datetime import datetime, timezone

import models 
from repositories.users import UserRepository
from repositories.tokens import TokenRepository
from schemas import UserCreate
from security import hash_password, verify_password, create_access_token, decode_access_token


DUMMY_PASSWORD_HASH = "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS.iK8i"




class AuthService:
  def __init__(self, repo: UserRepository, token_repo: TokenRepository):
      self.repo = repo
      self.token_repo = token_repo
 
  def register(self, payload: UserCreate):
      normalized_email = payload.email.strip().lower()
      if self.repo.get_by_email(normalized_email) is not None:
          raise HTTPException(status_code=409, detail="Email already registered")
      try:
         return self.repo.create(
          email=normalized_email,
          password_hash=hash_password(payload.password),
      )
      except IntegrityError:
        raise HTTPException(status_code=409, detail="Email already registered")
 
  def authenticate(self, email: str, password: str):
    normalized_email = email.strip().lower()
    user = self.repo.get_by_email(normalized_email)

    if user is None:
       verify_password(password, DUMMY_PASSWORD_HASH)
       raise HTTPException(status_code=401, detail="Invalid credentials")
    if not verify_password(password, user.password_hash):
       raise HTTPException(status_code=401, detail="Invalid credentials")
    return {
        "access_token": create_access_token(user.id),
        "token_type": "bearer",
    }

  def logout(self, token: str) -> None:
     payload = decode_access_token(token)
     expires_at = datetime.fromtimestamp(payload["exp"], tz=timezone.utc)
     self.token_repo.add(payload["jti"], expires_at)
     self.token_repo.cleanup_expired()

  def change_password(self, user: models.User, current_password: str, new_password: str, token: str) -> None:
     if not verify_password(current_password, user.password_hash):
        raise HTTPException(status_code=400, detail="Incorrect current password")
     if verify_password(new_password, user.password_hash):
          raise HTTPException(status_code=400, detail="New password must differ from current password")
     
     self.repo.update_password(user,hash_password(new_password))

     self.logout(token)
     


  def delete_account(self, user: models.User, password: str, token: str) -> None:
   if not verify_password(password, user.password_hash): 
      raise HTTPException(status_code=400, detail="Incorrect password")

   self.logout(token)

   self.repo.delete_user(user)
 