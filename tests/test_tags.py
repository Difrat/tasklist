from helpers import register_and_login


def test_tags_crud_and_uniqueness(client):
    alice = register_and_login(client, "alice@example.com", "qwerty123")
    bob = register_and_login(client, "bob@example.com", "qwerty123")

    # Создание тегов Алисой
    res1 = client.post("/tags", json={"name": "работа"}, headers=alice)
    assert res1.status_code == 201
    tag_id = res1.json()["id"]
    assert res1.json()["name"] == "работа"

    # Дубликат тега у того же пользователя -> 409
    dup_res = client.post("/tags", json={"name": "работа"}, headers=alice)
    assert dup_res.status_code == 409

    # Боб может создать тег с таким же именем -> 201
    bob_res = client.post("/tags", json={"name": "работа"}, headers=bob)
    assert bob_res.status_code == 201

    # Алиса видит только свой 1 тег
    list_res = client.get("/tags", headers=alice)
    assert list_res.status_code == 200
    assert len(list_res.json()) == 1

    # Боб не может удалить чужой тег Алисы -> 404
    del_forbidden = client.delete(f"/tags/{tag_id}", headers=bob)
    assert del_forbidden.status_code == 404

    # Алиса удаляет свой тег -> 204
    del_ok = client.delete(f"/tags/{tag_id}", headers=alice)
    assert del_ok.status_code == 204


def test_tasks_with_tags_and_filter(client):
    alice = register_and_login(client, "alice@example.com", "qwerty123")

    t_work = client.post("/tags", json={"name": "бэкенд"}, headers=alice).json()
    t_urgent = client.post("/tags", json={"name": "срочно"}, headers=alice).json()

    # Создаём задачу с двумя тегами и задачу без тегов
    task1 = client.post(
        "/tasks",
        json={"title": "Настроить теги", "done": False, "tag_ids": [t_work["id"], t_urgent["id"]]},
        headers=alice,
    )
    assert task1.status_code == 201
    assert len(task1.json()["tags"]) == 2

    client.post("/tasks", json={"title": "Обычная задача", "done": False}, headers=alice)

    # Фильтруем задачи по тегу ?tag=срочно
    filtered = client.get("/tasks", params={"tag": "срочно"}, headers=alice)
    assert filtered.status_code == 200
    data = filtered.json()
    assert len(data) == 1
    assert data[0]["title"] == "Настроить теги"