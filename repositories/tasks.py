from sqlalchemy.orm import Session
 
import models
 
 
class TaskRepository:
  def __init__(self, db: Session):
      self.db = db
 
  def get_all(self, 
            user_id: int,
            done: bool | None, 
            search: str | None,
            limit: int, 
            offset: int = 0,
            tag: str | None = None,
    ) -> list[models.Task]:
    query = self.db.query(models.Task).filter(models.Task.owner_id == user_id)

    if done is not None:
        query = query.filter(models.Task.done == done)
    if search:
       clean_search = (
                search.strip()
                .replace("\\", "\\\\")
                .replace("%", "\\%")
                .replace("_", "\\_")
            )
       query = query.filter(models.Task.title.ilike(f"%{clean_search}%", escape="\\"))
    if tag:
       query = query.filter(models.Task.tags.any(models.Tag.name == tag.strip()))

    return query.order_by(models.Task.id).offset(offset).limit(limit).all()
 
  def get_by_id(self, task_id: int, user_id: int) -> models.Task | None:
    return (
        self.db.query(models.Task)
        .filter(models.Task.id == task_id, models.Task.owner_id == user_id)
        .first()
    )
 
  def create(self, 
             owner_id: int, 
             title: str, 
             done: bool,
             tags: list[models.Tag] | None = None,) -> models.Task:
    task = models.Task(owner_id=owner_id, title=title, done=done, tags=tags or [])
    self.db.add(task)
    self.db.commit()
    self.db.refresh(task)
    return task
 
  def save(self, task: models.Task) -> models.Task:
      self.db.commit()
      self.db.refresh(task)
      return task
 
  def delete(self, task: models.Task) -> None:
      self.db.delete(task)
      self.db.commit()

  def delete_completed(self, user_id: int) -> int:
        deleted_count = (
            self.db.query(models.Task)
            .filter(
                models.Task.owner_id == user_id,
                models.Task.done.is_(True),
            )
            .delete(synchronize_session=False)
        )
        self.db.commit()
        return deleted_count

  def get_stats(self, user_id: int) -> dict[str, int]:
     query = self.db.query(models.Task).filter(models.Task.owner_id == user_id)
     total = query.count()
     completed = query.filter(models.Task.done.is_(True)).count()
     active = total - completed
     return {"total": total, "completed": completed, "active": active}