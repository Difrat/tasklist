from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

import models
from database import get_db
from repositories.users import UserRepository
from repositories.tokens import TokenRepository
from security import decode_access_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> models.User:
    payload = decode_access_token(token)
    
    repo_token = TokenRepository(db)
    if repo_token.is_revoked(payload["jti"]):
        raise HTTPException(status_code=401, detail="Invalid token")

    repo = UserRepository(db)
    user = repo.get_by_id(int(payload["sub"]))
    
    if user is None:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    
    
    return user