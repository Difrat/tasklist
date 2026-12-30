import pytest
from datetime import datetime, timezone, timedelta
from time import sleep
 
from helpers import register_and_login
 


time_now = datetime.now(timezone.utc)
   
past_time = (time_now - timedelta(days=1)).isoformat()
now = time_now.isoformat()
next_time = (time_now + timedelta(days=1)).isoformat()
double_next_time = (time_now + timedelta(days=2)).isoformat()

def test_create_task(client):
  headers = register_and_login(client, "alice@example.com", "qwerty123")
 
  response = client.post(
      "/tasks",
      json={"title": "Купить молоко", "done": False},
      headers=headers,
  )
 
  assert response.status_code == 201
  body = response.json()
  assert body["id"] > 0
  assert body["title"] == "Купить молоко"
  assert body["done"] is False
 
 
def test_user_cannot_see_other_users_tasks(client):
  bob = register_and_login(client, "bob@example.com", "qwerty123")
  client.post("/tasks", json={"title": "Bob's secret"}, headers=bob)
 
  alice = register_and_login(client, "alice@example.com", "qwerty123")
  response = client.get("/tasks", headers=alice)
 
  assert response.status_code == 200
  assert response.json() == []
 
 
@pytest.mark.parametrize("done,expected_count", [(True, 1), (False, 1)])
def test_list_tasks_filter_by_done(client, done, expected_count):
  headers = register_and_login(client, "alice@example.com", "qwerty123")
  client.post("/tasks", json={"title": "Готово", "done": True}, headers=headers)
  client.post("/tasks", json={"title": "В процессе", "done": False}, headers=headers)
 
  response = client.get("/tasks", params={"done": done}, headers=headers)
 
  assert response.status_code == 200
  assert len(response.json()) == expected_count


def test_delete_completed_tasks(client):
    alice = register_and_login(client, "alice@example.com", "qwerty123")
    bob = register_and_login(client, "bob@example.com", "qwerty123")

    client.post("/tasks", json={"title": "Активная задача", "done": False}, headers=alice)
    client.post("/tasks", json={"title": "Выполненная 1", "done": True}, headers=alice)
    client.post("/tasks", json={"title": "Выполненная 2", "done": True}, headers=alice)
    client.post("/tasks", json={"title": "Выполненная задача Боба", "done": True}, headers=bob)

    response = client.delete("/tasks/completed", headers=alice)
    assert response.status_code == 200
    assert response.json() == {"deleted_count": 2}

    alice_remaining = client.get("/tasks", headers=alice).json()
    assert len(alice_remaining) == 1
    assert alice_remaining[0]["title"] == "Активная задача"

    bob_remaining = client.get("/tasks", headers=bob).json()
    assert len(bob_remaining) == 1
    assert bob_remaining[0]["title"] == "Выполненная задача Боба"

def test_list_tasks_pagination(client):
    headers = register_and_login(client, "alice@example.com", "qwerty123")
    for i in range(1, 6):
        client.post("/tasks", json={"title": f"Задача {i}", "done": False}, headers=headers)

    page_1 = client.get("/tasks", params={"limit": 2, "offset": 0}, headers=headers)
    assert page_1.status_code == 200
    assert [t["title"] for t in page_1.json()] == ["Задача 1", "Задача 2"]

    page_2 = client.get("/tasks", params={"limit": 2, "offset": 2}, headers=headers)
    assert page_2.status_code == 200
    assert [t["title"] for t in page_2.json()] == ["Задача 3", "Задача 4"]

    page_3 = client.get("/tasks", params={"limit": 2, "offset": 4}, headers=headers)
    assert page_3.status_code == 200
    assert [t["title"] for t in page_3.json()] == ["Задача 5"]


def test_list_tasks_pagination_validation(client):
    headers = register_and_login(client, "alice@example.com", "qwerty123")
    response = client.get("/tasks", params={"limit": 0, "offset": -1}, headers=headers)
    assert response.status_code == 422


def test_toggle_task_done(client):
   alice = register_and_login(client, "alice@mail.com", 'qwerty123alice')
   bob = register_and_login(client, "bobe@mail.comm", "qwerty123bob")

   created_task = client.post(
      "/tasks",
      json={"title":"Проверка toggle", "done": False},
      headers=alice,
  ).json()
   task_id = created_task["id"]

   alice_toggle_task_done_true = client.patch(f"/tasks/{task_id}/toggle", headers=alice)
   assert alice_toggle_task_done_true.status_code == 200
   assert client.get(f"/tasks/{task_id}", headers=alice).json()["done"] is True

   alice_toggle_task_done_false = client.patch(f"/tasks/{task_id}/toggle", headers=alice)
   assert alice_toggle_task_done_false.status_code == 200
   assert client.get(f"/tasks/{task_id}", headers=alice).json()["done"] is False

   res_bob = client.patch(f"/tasks/{task_id}/toggle", headers=bob)
   assert res_bob.status_code == 404

def test_search_task(client):
   alice = register_and_login(client, "alice@mail.com", 'qwerty123alice')

   client.post("/tasks", json={"title": "Активная задача", "done": False}, headers=alice)

   task = client.get("/tasks", params={"search": "задача"}, headers=alice)

   assert task.status_code == 200
   assert len(task.json()) == 1
   assert task.json()[0]["title"] == "Активная задача"


def test_get_stats(client):
   
   alice = register_and_login(client, "alice@mail.com", 'qwerty123alice')
   bob = register_and_login(client, "bob@example.com", "qwerty123")

   emp_result = client.get("/tasks/stats", headers=alice)
   assert emp_result.status_code == 200
   assert emp_result.json() == {"total": 0, "completed": 0, "active": 0}

   client.post("/tasks", json={"title": "Купить молоко", "done": True}, headers=alice)
   client.post("/tasks", json={"title": "Накормить жирафа", "done": True}, headers=alice)
   client.post("/tasks", json={"title": "Купить стремянку для коромления жирафа", "done": True}, headers=alice)
   client.post("/tasks", json={"title": "Не ходить туда куда запрещено", "done": True}, headers=alice)
   client.post("/tasks", json={"title": "Доказать задачу тысячелетия", "done": False}, headers=alice)
   client.post("/tasks", json={"title": "Доказать задачу тысячелетия", "done": False}, headers=bob)

   result = client.get("/tasks/stats", headers=alice)
   assert result.status_code == 200
   assert result.json() == {"total": 5, "completed": 4, "active": 1}

def test_task_priority_default_and_update(client):
   
    alice = register_and_login(client, "alice@mail.com", 'qwerty123alice')

    response = client.post("/tasks", json={"title": "Купить молоко", "done": True}, headers=alice)
    assert response.status_code == 201
    assert response.json()["priority"] == "medium"

    response = client.post("/tasks", json={"title": "Купить молоко", "done": True, "priority": "high"}, headers=alice)
    assert response.status_code == 201
    assert response.json()["priority"] == "high"
    
    task_id = response.json()["id"]

    response = client.patch(f"/tasks/{task_id}", json={"priority": "low"}, headers=alice)
    assert response.status_code == 200 
    assert response.json()["priority"] == "low"

    response = client.post("/tasks", json={"title": "Купить молоко", "done": True, "priority": "urgent"}, headers=alice)
    assert response.status_code == 422


def test_filter_tasks_by_priority(client):
   
   alice = register_and_login(client, "alice@mail.com", 'qwerty123alice')

   client.post("/tasks", json={"title": "Купить молоко", "done": True}, headers=alice)
   client.post("/tasks", json={"title": "Купить молоко", "done": True, "priority": "high"}, headers=alice)

   response = client.get("/tasks?priority=high", headers=alice)
   assert response.status_code == 200

   response = client.get("/tasks?priority=low", headers=alice)
   assert response.status_code == 200
   assert response.json() == []

   client.post("/tasks", json={"title": "Купить молоко", "done": True, "priority": "low"}, headers=alice)
   response = client.get("/tasks?priority=high", headers=alice)
   assert len(response.json()) == 1

def test_sort_tasks_by_priority(client):
    alice = register_and_login(client, "alice@mail.com", 'qwerty123alice')

    client.post("/tasks", json={"title": "Купить молоко", "done": True}, headers=alice)
    client.post("/tasks", json={"title": "Купить молоко", "done": True, "priority": "high"}, headers=alice)
    client.post("/tasks", json={"title": "Купить молоко", "done": True, "priority": "low"}, headers=alice)

    response = client.get("/tasks", params = {"sort_by": "priority"}, headers=alice)
    assert response.status_code == 200
    assert [task["priority"] for task in response.json()] == ["high", "medium", "low"]

def test_due_date(client):
   alice = register_and_login(client, "alice@mail.com", 'qwerty123alice')

   create_task = client.post("/tasks", json={"title": "Купить молоко", "done": False, "due_date": "2026-12-31"}, headers=alice)
   assert create_task.status_code == 201
   task_id = create_task.json()["id"]

   response = client.get("/tasks", headers=alice)
   assert response.status_code == 200
   assert datetime.fromisoformat(response.json()[0]["due_date"].replace("Z", "+00:00")) == datetime(2026,12,31,0,0, tzinfo=timezone.utc)

   response = client.patch(f"/tasks/{task_id}", json={"due_date": None}, headers=alice)
   assert response.status_code == 200
   assert response.json()["due_date"] is None

def test_completed_at(client):
   alice = register_and_login(client, "alice@mail.com", 'qwerty123alice')
   
   
   create_task = client.post("/tasks", json={"title": "Купить молоко", "done": False, "due_date": past_time}, headers=alice)
   assert create_task.status_code == 201
   task_id = create_task.json()["id"]
   assert create_task.json()["completed_at"] is None
   assert create_task.json()["is_overdue"] is True

   toggle_done = client.patch(f"/tasks/{task_id}/toggle", headers=alice)
   assert toggle_done.status_code == 200
   assert toggle_done.json()["is_overdue"] is False 

   completed_raw = toggle_done.json()["completed_at"]
   completed_dt = datetime.fromisoformat(completed_raw.replace("Z", "+00:00"))
   assert completed_dt <= datetime.now(timezone.utc)

   toggle_undone = client.patch(f"/tasks/{task_id}/toggle", headers=alice)
   assert toggle_undone.status_code == 200
   assert toggle_undone.json()["completed_at"] is None

def test_sort_by_due_date(client):
   alice = register_and_login(client, "alice@mail.com", 'qwerty123alice')


   client.post("/tasks", json={"title": "Купить бананы", "done": False, "due_date": now}, headers=alice)
   client.post("/tasks", json={"title": "Без срока", "done": False, "due_date": None}, headers=alice)
   client.post("/tasks", json={"title": "Купить молоко", "done": False, "due_date": past_time}, headers=alice)
   client.post("/tasks", json={"title": "Купить йогурт", "done": False}, headers=alice)
   client.post("/tasks", json={"title": "Купить мясо", "done": False, "due_date": next_time}, headers=alice)
   client.post("/tasks", json={"title": "Купить печенья", "done": False, "due_date": double_next_time}, headers=alice)

   response = client.get("/tasks?sort_by=due_date", headers=alice)
   assert response.status_code == 200
   assert [i["title"] for i in response.json()] == [
      "Купить молоко",
      "Купить бананы",
      "Купить мясо",
      "Купить печенья",
      "Без срока",
      "Купить йогурт"
   ]

def test_filter_overdue_only(client):
    alice = register_and_login(client, "alice@mail.com", "qwerty123alice")

    client.post("/tasks", json={"title": "Просрочена активная", "done": False, "due_date": past_time}, headers=alice)
    client.post("/tasks", json={"title": "Просрочена выполнена", "done": True, "due_date": past_time}, headers=alice)
    client.post("/tasks", json={"title": "Будущая", "done": False, "due_date": next_time}, headers=alice)
    client.post("/tasks", json={"title": "Без срока", "done": False}, headers=alice)

    response = client.get("/tasks", params={"overdue_only": True}, headers=alice)
    assert response.status_code == 200
    assert [i["title"] for i in response.json()] == ["Просрочена активная"]

