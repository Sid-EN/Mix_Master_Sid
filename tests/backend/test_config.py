"""資料庫連線字串：平台提供的格式應可直接貼上使用。"""
import pytest

from backend.config import Settings


@pytest.mark.parametrize("given", [
    "postgres://u:p@host/db?sslmode=require",
    "postgresql://u:p@host/db?sslmode=require",
    "postgresql+psycopg2://u:p@host/db?sslmode=require",
])
def test_database_url_gets_the_installed_driver(given):
    assert Settings(database_url=given).database_url == "postgresql+psycopg2://u:p@host/db?sslmode=require"


def test_other_databases_are_left_alone():
    assert Settings(database_url="sqlite:///x.db").database_url == "sqlite:///x.db"
