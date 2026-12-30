import models
from fastapi import HTTPException

from repositories.tags import TagRepository 
from repositories.tasks import TaskRepository
from schemas import TaskCreate, TaskUpdate
from datetime import datetime, timezone
 
class TaskService:
  def __init__(self, repo: TaskRepository, tag_repo: TagRepository | None = None):
      self.repo = repo
      self.tag_repo = tag_repo


  def _resolve_tags(self, user_id: int, tag_ids: list[int]) -> list[models.Tag]:
        if not tag_ids or self.tag_repo is None:
            return []
        unique_ids = list(set(tag_ids))
        tags = self.tag_repo.get_by_ids(user_id=user_id, tag_ids=unique_ids)
        if len(tags) != len(unique_ids):
            raise HTTPException(status_code=404, detail="One or more tags not found")
        return tags  

 
  def get_all(self,
            user_id: int, 
            done: bool | None, 
            search: str | None,
            limit: int, 
            offset: int = 0,
            tag: str | None = None,
            priority: str | None = None,
            sort_by: str = "id",
            overdue_only: bool = False, 

            ) -> list[models.Task]:
      
      return self.repo.get_all(
            user_id=user_id,
            done=done,
            search=search,
            limit=limit,
            offset=offset,
            tag=tag,
            priority=priority,
            sort_by=sort_by,
            overdue_only=overdue_only,
        )

 
  def get_or_404(self, task_id: int, user_id: int):
      task = self.repo.get_by_id(task_id, user_id)
      if task is None:
          raise HTTPException(status_code=404, detail="Task not found")
      return task

 
  def create(self, payload: TaskCreate, user_id: int,):
        tags = self._resolve_tags(user_id, payload.tag_ids)
        completed_at = datetime.now(timezone.utc) if payload.done else None
        return self.repo.create(
            owner_id=user_id,
            title=payload.title,
            done=payload.done,
            tags=tags,
            priority=payload.priority,
            due_date=payload.due_date,
            completed_at=completed_at,
        )

 
  def update(self, task_id: int, payload: TaskUpdate, user_id: int):
        task = self.get_or_404(task_id, user_id)
        if payload.title is not None:
            task.title = payload.title
        if payload.tag_ids is not None:
            task.tags = self._resolve_tags(user_id, payload.tag_ids)
        if payload.priority is not None:
            task.priority = payload.priority
        if payload.done is not None and payload.done != task.done:
            task.done = payload.done
            task.completed_at = datetime.now(timezone.utc) if payload.done else None
        if "due_date" in payload.model_fields_set:
            task.due_date = payload.due_date
        return self.repo.save(task)
 
  def delete(self, task_id: int, user_id: int) -> None:
      task = self.get_or_404(task_id, user_id)
      self.repo.delete(task)


  def delete_completed(self, user_id: int) -> int:
      return self.repo.delete_completed(user_id)


  def toggle_done(self, task_id: int, user_id: int) -> models.Task:
      task = self.get_or_404(task_id, user_id)
      task.done = not task.done
      task.completed_at = datetime.now(timezone.utc) if task.done else None
      return self.repo.save(task)

  def get_stats(self, user_id: int) -> dict[str, int]:
      return self.repo.get_stats(user_id)


 