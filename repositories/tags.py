from sqlalchemy.orm import Session

import models


class TagRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(self, user_id: int) -> list[models.Tag]:
        return (
            self.db.query(models.Tag)
            .filter(models.Tag.owner_id == user_id)
            .order_by(models.Tag.name)
            .all()
        )

    def get_by_name(self, user_id: int, name: str) -> models.Tag | None:
        return (
            self.db.query(models.Tag)
            .filter(models.Tag.owner_id == user_id, models.Tag.name == name)
            .first()
        )

    def get_by_ids(self, user_id: int, tag_ids: list[int]) -> list[models.Tag]:
        if not tag_ids:
            return []
        return (
            self.db.query(models.Tag)
            .filter(models.Tag.owner_id == user_id, models.Tag.id.in_(tag_ids))
            .all()
        )

    def create(self, user_id: int, name: str) -> models.Tag:
        tag = models.Tag(owner_id=user_id, name=name)
        self.db.add(tag)
        self.db.commit()
        self.db.refresh(tag)
        return tag

    def delete(self, user_id: int, tag_id: int) -> bool:
        tag = (
            self.db.query(models.Tag)
            .filter(models.Tag.owner_id == user_id, models.Tag.id == tag_id)
            .first()
        )
        if tag is None:
            return False
        self.db.delete(tag)
        self.db.commit()
        return True