from fastapi import HTTPException

import models
from repositories.tags import TagRepository
from schemas import TagCreate


class TagService:
    def __init__(self, repo: TagRepository):
        self.repo = repo

    def get_all(self, user_id: int) -> list[models.Tag]:
        return self.repo.get_all(user_id)

    def create(self, user_id: int, payload: TagCreate) -> models.Tag:
        clean_name = payload.name.strip()
        if not clean_name:
            raise HTTPException(status_code=422, detail="Tag name cannot be empty")
        if self.repo.get_by_name(user_id, clean_name) is not None:
            raise HTTPException(status_code=409, detail="Tag already exists")
        return self.repo.create(user_id=user_id, name=clean_name)

    def delete(self, user_id: int, tag_id: int) -> None:
        if not self.repo.delete(user_id=user_id, tag_id=tag_id):
            raise HTTPException(status_code=404, detail="Tag not found")