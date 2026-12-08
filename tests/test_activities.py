import pytest
from fastapi.testclient import TestClient

from src.app import app, activities


@pytest.fixture
def client():
    original = {
        name: list(info["participants"])
        for name, info in activities.items()
    }
    with TestClient(app) as api:
        yield api
    for name, participants in original.items():
        activities[name]["participants"] = participants


def test_list_activities(client):
    response = client.get("/activities")
    assert response.status_code == 200
    assert "Chess Club" in response.json()


def test_duplicate_signup_rejected(client):
    path = "/activities/Chess%20Club/signup"
    params = {"email": "newstudent@mergington.edu"}
    assert client.post(path, params=params).status_code == 200
    response = client.post(path, params=params)
    assert response.status_code == 400


def test_unregister_updates_participant_list(client):
    params = {"email": "michael@mergington.edu"}
    response = client.post("/activities/Chess%20Club/unregister", params=params)
    assert response.status_code == 200
    assert params["email"] not in client.get("/activities").json()["Chess Club"]["participants"]


def test_unregister_missing_student(client):
    response = client.post(
        "/activities/Chess%20Club/unregister",
        params={"email": "unknown@mergington.edu"},
    )
    assert response.status_code == 404
