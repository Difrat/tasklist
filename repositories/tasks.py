from sqlalchemy.orm import Session
from sqlalchemy import case
from datetime import datetime, timezone
 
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
            priority: str | None = None,
            sort_by: str = "id",
            overdue_only: bool = False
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

    if priority is not None:
       query = query.filter(models.Task.priority == priority)

    if overdue_only:
       
       query = query.filter(
        models.Task.done.is_(False),
        models.Task.due_date.is_not(None),
        models.Task.due_date < datetime.now(timezone.utc),
    )

    if sort_by == "priority":
       priority_order = case({"high": 1, "medium": 2, "low": 3}, value=models.Task.priority, else_=4)

       return query.order_by(priority_order, models.Task.id).offset(offset).limit(limit).all()
    
    if sort_by == "due_date":
       return (
        query.order_by(models.Task.due_date.asc().nullslast(), models.Task.id)
        .offset(offset)
        .limit(limit)
        .all()
    )

    return query.order_by(models.Task.id).offset(offset).limit(limit).all()
 
  def get_by_id(self, task_id: int, user_id: int) -> models.Task | None:
    return (
        self.db.query(models.Task)
        .filter(models.Task.id == task_id, models.Task.owner_id == user_id)
        .first()
    )
 
  def create(
        self, 
        owner_id: int, 
        title: str, 
        done: bool,
        tags: list[models.Tag] | None = None,
        priority: str = "medium",
        due_date: datetime | None = None,
        completed_at: datetime | None = None,
        ) -> models.Task:
    task = models.Task(
       owner_id=owner_id, 
       title=title, 
       done=done, 
       tags=tags or [], 
       priority=priority, 
       due_date=due_date, 
       completed_at=completed_at,
       )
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