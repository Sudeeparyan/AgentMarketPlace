import json
from pathlib import Path
from copy import deepcopy

DATA_DIR = Path(__file__).resolve().parent.parent / "data"


class MockDB:
    def __init__(self):
        self.users: list[dict] = []
        self.agents: list[dict] = []
        self.categories: list[dict] = []
        self.models: list[dict] = []
        self.reviews: list[dict] = []
        self.discussions: list[dict] = []
        self.leaderboard: dict = {}
        self.notifications: list[dict] = []
        self.challenges: list[dict] = []
        self.transactions: list[dict] = []
        self.projects: list[dict] = []
        self.wishlists: dict[str, list[str]] = {}  # user_id -> [agent_ids]
        self._load()

    def _load(self):
        self.users = self._read("users.json")
        self.agents = self._read("agents.json")
        self.categories = self._read("categories.json")
        self.models = self._read("models.json")
        self.reviews = self._read("reviews.json")
        self.discussions = self._read("discussions.json")
        self.leaderboard = self._read("leaderboard.json")
        self.notifications = self._read("notifications.json")
        self.challenges = self._read("challenges.json")
        self.transactions = self._read("transactions.json")
        self.projects = self._read("projects.json")

    def _read(self, filename: str):
        filepath = DATA_DIR / filename
        if filepath.exists():
            with open(filepath, "r", encoding="utf-8") as f:
                return json.load(f)
        return [] if filename != "leaderboard.json" else {}

    # ---- helpers ----
    def find(self, collection: list[dict], key: str, value) -> dict | None:
        for item in collection:
            if item.get(key) == value:
                return item
        return None

    def find_all(self, collection: list[dict], key: str, value) -> list[dict]:
        return [item for item in collection if item.get(key) == value]

    def next_id(self, collection: list[dict], prefix: str) -> str:
        max_num = 0
        for item in collection:
            try:
                num = int(item["id"].split("-")[-1])
                if num > max_num:
                    max_num = num
            except (ValueError, KeyError):
                pass
        return f"{prefix}-{max_num + 1}"


db = MockDB()
