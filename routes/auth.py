from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

import models
from database import get_db
from dependencies import get_current_user, oauth2_scheme
from repositories.users import UserRepository
from repositories.tokens import TokenRepository
from schemas import UserCreate, UserOut, TokenOut, UserLogin
from services.auth import AuthService
 
router = APIRouter(prefix="/auth", tags=["auth"])
 
 
def get_user_repository(db: Session = Depends(get_db)) -> UserRepository:
  return UserRepository(db)

def get_token_repository(db: Session = Depends(get_db)) -> TokenRepository:
  return TokenRepository(db)

 
 
def get_auth_service(
  repo: UserRepository = Depends(get_user_repository),
  token_repo: TokenRepository = Depends(get_token_repository)
) -> AuthService:
  return AuthService(repo,token_repo)
 
 
@router.post("/register", response_model=UserOut, status_code=201)
def register(
  payload: UserCreate,
  service: AuthService = Depends(get_auth_service),
):
  return service.register(payload)
 
 
@router.post("/login", response_model=TokenOut)
def login(
  payload: UserLogin,
  service: AuthService = Depends(get_auth_service),
):
  return service.authenticate(payload.email, payload.password)

@router.post("/logout", status_code=204, dependencies=[Depends(get_current_user)])
def logout(
  token: str = Depends(oauth2_scheme),
  service: AuthService = Depends(get_auth_service),
):
  service.logout(token)

@router.get('/me', response_model=UserOut)
def get_me(current_user: models.User = Depends(get_current_user),):
  return current_user
 