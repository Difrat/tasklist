from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

import models
from database import get_db
from dependencies import get_current_user
from repositories.tags import TagRepository
from schemas import TagCreate, TagOut
from services.tags import TagService

router = APIRouter(prefix="/tags", tags=["tags"])


def get_tag_repository(db: Session = Depends(get_db)) -> TagRepository:
    return TagRepository(db)


def get_tag_service(
    repo: TagRepository = Depends(get_tag_repository),
) -> TagService:
    return TagService(repo)


@router.get("", response_model=list[TagOut])
def get_tags(
    service: TagService = Depends(get_tag_service),
    current_user: models.User = Depends(get_current_user),
):
    return service.get_all(current_user.id)


@router.post("", response_model=TagOut, status_code=201)
def create_tag(
    payload: TagCreate,
    service: TagService = Depends(get_tag_service),
    current_user: models.User = Depends(get_current_user),
):
    return service.create(current_user.id, payload)


@router.delete("/{tag_id}", status_code=204)
def delete_tag(
    tag_id: int,
    service: TagService = Depends(get_tag_service),
    current_user: models.User = Depends(get_current_user),
):
    service.delete(current_user.id, tag_id)
    return Response(status_code=204)