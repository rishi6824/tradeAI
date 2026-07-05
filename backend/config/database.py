import os
import uuid
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv()

url: str = os.environ.get("SUPABASE_URL", "https://htylakrrotdkjbzcxyrx.supabase.co")
key: str = os.environ.get("SUPABASE_KEY", "sb_publishable_7C7mh2ZNT_-3KLthotH-4A_ihllUOcQ")

is_placeholder = "htylakrrotdkjbzcxyrx" in url

if is_placeholder:
    _mock_watchlist = []

    class MockResponse:
        def __init__(self, data):
            self.data = data

    class MockQueryBuilder:
        def __init__(self, table_name):
            self.table_name = table_name
            self.filters = {}
            self.insert_data = None
            self.is_delete = False

        def select(self, columns="*"):
            return self

        def insert(self, data):
            self.insert_data = data
            return self

        def delete(self):
            self.is_delete = True
            return self

        def eq(self, column, value):
            self.filters[column] = value
            return self

        def execute(self):
            global _mock_watchlist
            if self.insert_data is not None:
                new_item = {
                    "id": str(uuid.uuid4()),
                    "user_id": self.insert_data.get("user_id"),
                    "ticker": self.insert_data.get("ticker", "").upper(),
                    "created_at": "2026-07-05T00:00:00Z"
                }
                if not any(x["user_id"] == new_item["user_id"] and x["ticker"] == new_item["ticker"] for x in _mock_watchlist):
                    _mock_watchlist.append(new_item)
                return MockResponse([new_item])
            
            if self.is_delete:
                user_id = self.filters.get("user_id")
                ticker = self.filters.get("ticker")
                _mock_watchlist = [
                    x for x in _mock_watchlist
                    if not (x["user_id"] == user_id and x["ticker"] == ticker)
                ]
                return MockResponse([])

            # Default is select
            user_id = self.filters.get("user_id")
            results = [x for x in _mock_watchlist if x["user_id"] == user_id]
            return MockResponse(results)

    class MockSupabaseClient:
        def table(self, table_name):
            return MockQueryBuilder(table_name)

    supabase = MockSupabaseClient()
else:
    supabase: Client = create_client(url, key)

