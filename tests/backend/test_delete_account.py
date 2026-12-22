"""
刪除帳號測試

重點在於：必須再次輸入密碼、刪除後權杖立即失效，
且帳號的所有資料（含掛在他人配方上的評分與留言、追蹤關係）一併移除，
他人的資料則不受影響。
"""
from sqlalchemy import func, select

PW = "a-good-password"
RECIPE = {
    "nameZh": "測試配方",
    "method": "build",
    "ingredients": [{"slug": "tanqueray-gin", "amount": 2, "unit": "oz"}],
    "steps": ["加冰"],
}
SUB = {
    "endpoint": "https://push.example.com/endpoint/delete-test",
    "keys": {"p256dh": "test-p256dh-key", "auth": "test-auth-key"},
}


def account(client, email):
    r = client.post("/api/v1/auth/register", json={"email": email, "password": PW})
    assert r.status_code == 201, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def user_id(client, headers):
    return client.get("/api/v1/auth/me", headers=headers).json()["id"]


def delete(client, headers, password=PW):
    return client.post("/api/v1/auth/delete-account", json={"password": password}, headers=headers)


class TestDeleteAccount:
    def test_deletes_account_and_invalidates_token(self, auth_client):
        alice = account(auth_client, "alice@example.com")
        assert delete(auth_client, alice).status_code == 204
        assert auth_client.get("/api/v1/auth/me", headers=alice).status_code == 401
        assert auth_client.post("/api/v1/auth/login",
                                json={"email": "alice@example.com", "password": PW}).status_code == 401

    def test_email_can_register_again(self, auth_client):
        alice = account(auth_client, "alice@example.com")
        delete(auth_client, alice)
        account(auth_client, "alice@example.com")

    def test_rejects_wrong_password(self, auth_client):
        alice = account(auth_client, "alice@example.com")
        r = delete(auth_client, alice, password="wrong-password")
        assert r.status_code == 400
        assert auth_client.get("/api/v1/auth/me", headers=alice).status_code == 200

    def test_requires_authentication(self, auth_client):
        r = auth_client.post("/api/v1/auth/delete-account", json={"password": PW})
        assert r.status_code == 401

    def test_requires_password_field(self, auth_client):
        alice = account(auth_client, "alice@example.com")
        r = auth_client.post("/api/v1/auth/delete-account", json={}, headers=alice)
        assert r.status_code == 422

    def test_removes_all_owned_data_and_keeps_others(self, auth_client, db_session, monkeypatch):
        import backend.api.routes_push as push
        from backend.models.db_models import (
            Follow,
            PushSubscription,
            RecipeComment,
            RecipeRating,
            UserData,
            UserRecipe,
            UserRecipeVersion,
        )
        monkeypatch.setattr(push.settings, "vapid_public_key", "test-public-key")
        monkeypatch.setattr(push.settings, "vapid_private_key", "test-private-key")

        alice = account(auth_client, "alice@example.com")
        bob = account(auth_client, "bob@example.com")
        alice_id, bob_id = user_id(auth_client, alice), user_id(auth_client, bob)

        # Alice 的同步資料、配方（含版本與分享）、推播訂閱
        auth_client.put("/api/v1/sync/my-bar", json={"value": ["gin"]}, headers=alice)
        rid = auth_client.post("/api/v1/recipes", json=RECIPE, headers=alice).json()["id"]
        auth_client.put(f"/api/v1/recipes/{rid}", json={**RECIPE, "nameZh": "改名"}, headers=alice)
        alice_token = auth_client.post(f"/api/v1/recipes/{rid}/share", headers=alice).json()["shareToken"]
        assert auth_client.post("/api/v1/push/subscribe", json=SUB, headers=alice).status_code == 201

        # Bob 在 Alice 的配方上互動；Alice 在 Bob 的配方上互動並追蹤 Bob
        bob_rid = auth_client.post("/api/v1/recipes", json=RECIPE, headers=bob).json()["id"]
        bob_token = auth_client.post(f"/api/v1/recipes/{bob_rid}/share", headers=bob).json()["shareToken"]
        auth_client.put(f"/api/v1/community/{alice_token}/ratings", json={"score": 5}, headers=bob)
        auth_client.put(f"/api/v1/community/{bob_token}/ratings", json={"score": 4}, headers=alice)
        auth_client.post(f"/api/v1/community/{bob_token}/comments", json={"body": "好喝"}, headers=alice)
        auth_client.post(f"/api/v1/community/{bob_token}/comments", json={"body": "謝謝"}, headers=bob)
        auth_client.post(f"/api/v1/discover/creators/{bob_id}/follow", headers=alice)
        auth_client.post(f"/api/v1/discover/creators/{alice_id}/follow", headers=bob)

        def count(model, *where):
            return db_session.scalar(select(func.count()).select_from(model).where(*where))

        # API 回傳的是公開代號，資料表以整數主鍵關聯
        (alice_pk,) = db_session.scalars(select(UserRecipe.id).where(UserRecipe.user_id == alice_id)).all()
        assert count(UserRecipeVersion, UserRecipeVersion.recipe_id == alice_pk) > 0
        assert count(RecipeRating, RecipeRating.recipe_id == alice_pk) == 1

        assert delete(auth_client, alice).status_code == 204

        db_session.expire_all()
        assert count(UserData, UserData.user_id == alice_id) == 0
        assert count(UserRecipe, UserRecipe.user_id == alice_id) == 0
        assert count(UserRecipeVersion, UserRecipeVersion.recipe_id == alice_pk) == 0
        assert count(RecipeRating, RecipeRating.user_id == alice_id) == 0
        assert count(RecipeRating, RecipeRating.recipe_id == alice_pk) == 0
        assert count(RecipeComment, RecipeComment.user_id == alice_id) == 0
        assert count(PushSubscription, PushSubscription.user_id == alice_id) == 0
        assert count(Follow, Follow.follower_id == alice_id) == 0
        assert count(Follow, Follow.followee_id == alice_id) == 0
        # Alice 的分享連結失效
        assert auth_client.get(f"/api/v1/recipes/shared/{alice_token}").status_code == 404

        # Bob 的帳號、配方與自己的留言都還在
        assert auth_client.get("/api/v1/auth/me", headers=bob).status_code == 200
        assert count(UserRecipe, UserRecipe.user_id == bob_id) == 1
        comments = auth_client.get(f"/api/v1/community/{bob_token}/comments").json()
        assert [c["body"] for c in comments["items"]] == ["謝謝"]
