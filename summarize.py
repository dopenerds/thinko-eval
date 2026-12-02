"""Verify and summarize the shipped baseline. Requires only Python 3."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CRITERIA = ("relevant", "reasoning", "grounded")


def read(path):
    return json.loads((ROOT / path).read_text())


def index(rows):
    mapping = {row["id"]: row for row in rows}
    if len(mapping) != len(rows):
        raise ValueError("Duplicate scenario ID")
    return mapping


def main():
    cases = index(read("scenarios.json"))
    replies = index(read("results/baseline.json")["responses"])
    ratings = index(read("results/ratings.json")["ratings"])
    if not cases or cases.keys() != replies.keys() or cases.keys() != ratings.keys():
        raise ValueError("Cases, replies, and ratings must cover the same IDs")
    for key, rating in ratings.items():
        if not rating["rationale"].strip() or not replies[key]["reply"].strip():
            raise ValueError("Missing evidence for " + key)
        for criterion in CRITERIA:
            if type(rating[criterion]) != int or rating[criterion] not in (0, 1):
                raise ValueError("Expected a binary rating for " + key)
    for name in CRITERIA:
        print(f"{name}: {sum(row[name] for row in ratings.values())}/{len(cases)}")
    passed = sum(all(row[c] for c in CRITERIA) for row in ratings.values())
    print(f"all three: {passed}/{len(cases)}")
    for field in ("prompt_tokens", "completion_tokens"):
        print(f"{field}: {sum(row['usage'][field] for row in replies.values())}")
    elapsed = sum(row["elapsed_seconds"] for row in replies.values())
    print(f"request time: {elapsed:.2f} seconds")


if __name__ == "__main__":
    main()
