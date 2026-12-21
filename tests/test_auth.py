from helpers import register_and_login


def test_register_duplicate_email_409(client):
  payload = {"email": "alice@example.com", "password": "qwerty123"}
  client.post("/auth/register", json=payload)
 
  response = client.post("/auth/register", json=payload)
 
  assert response.status_code == 409
 
 
def test_login_wrong_password_401(client):
  client.post(
      "/auth/register",
      json={"email": "alice@example.com", "password": "qwerty123"},
  )
 
  response = client.post(
      "/auth/login",
      json={"email": "alice@example.com", "password": "wrong-password"},
  )
 
  assert response.status_code == 401


def test_get_me(client):

  headers = register_and_login(client, email="alice@example.com", password="qwerty123")

  response = client.get("/auth/me", headers=headers)
  assert response.status_code == 200
  
  data = response.json()
  assert data["email"] == "alice@example.com"
  assert isinstance(data["id"], int)
  assert "password_hash" not in data


def test_get_me_unauthorized(client):
    response = client.get("/auth/me")
    assert response.status_code == 401


def test_logout_revokes_token(client):
   alice = register_and_login(client, email="alice@example.com", password="qwerty123")

   response = client.get("/auth/me", headers=alice)
   assert response.status_code == 200

   response = client.post("/auth/logout", headers=alice)
   assert response.status_code == 204

   response = client.get("/auth/me", headers=alice)
   assert response.status_code == 401

def test_logout_twice_fails(client):
   alice = register_and_login(client, email="alice@example.com", password="qwerty123")
   
   response = client.get("/auth/me", headers=alice)
   assert response.status_code == 200
   
   response = client.post("/auth/logout", headers=alice)
   assert response.status_code == 204

   response = client.post("/auth/logout", headers=alice)
   assert response.status_code == 401

def test_logout_without_token(client):
   response = client.post("/auth/logout")
   assert response.status_code == 401

def test_change_password(client):
   alice = register_and_login(client, email="alice@example.com", password="qwerty123")

   response = client.patch("/auth/change_password", json={"current_password": "qwerty1234", "new_password": "123456789qwerty"}, headers=alice)
   assert response.status_code == 400
   assert response.json()["detail"] == "Incorrect current password"
   
   response = client.patch("/auth/change_password", json={"current_password": "qwerty123", "new_password": "qwerty123"}, headers=alice)
   assert response.status_code == 400
   assert response.json()["detail"] == "New password must differ from current password"

   response = client.patch("/auth/change_password", json={"current_password": "qwerty123", "new_password": "123456789qwerty"}, headers=alice)
   assert response.status_code == 204

   response = client.post("/auth/login", json={"email": "alice@example.com", "password": "qwerty123"},)
   assert response.status_code == 401

   response = client.post("/auth/login", json={"email": "alice@example.com", "password": "123456789qwerty"},)
   assert response.status_code == 200
   assert client.get("/auth/me", headers=alice).status_code == 401


def test_delete_account(client):
  alice = register_and_login(client, email="alice@example.com", password="qwerty123")


  response = client.request("DELETE", "/auth/me", json = {"password": "qdfs4j2icbi2"}, headers=alice)
  assert response.status_code == 400
  
  response = client.request("DELETE", "/auth/me", json = {"password": "qwerty123"}, headers=alice)
  assert response.status_code == 204
  assert client.get("/auth/me", headers=alice).status_code == 401


  response = client.post("/auth/login", json={"email": "alice@example.com", "password": "qwerty123"}, headers=alice)
  assert response.status_code == 401

 
   

   

