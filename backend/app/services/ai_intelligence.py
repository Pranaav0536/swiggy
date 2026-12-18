"""AI Food Quality Intelligence: NLP classification, semantic similarity,
recurring issue detection, and explainable review prioritization.

Note: AI predictions are advisory triage signals only and are kept strictly
separate from official FSSAI/hygiene verification records. Human review is
mandatory before any adverse administrative decision.
"""

import math
import re
from collections import Counter
from datetime import datetime, timedelta, timezone
from typing import Any

CATEGORY_LEXICON: dict[str, dict[str, float]] = {
    "FOREIGN_OBJECT": {
        "hair": 3.0,
        "plastic": 3.0,
        "glass": 3.5,
        "insect": 3.5,
        "cockroach": 4.0,
        "bug": 3.0,
        "wire": 3.0,
        "stone": 2.5,
        "metal": 3.0,
        "staple": 3.0,
        "foreign": 2.5,
        "piece": 1.2,
    },
    "SUSPECTED_HYGIENE": {
        "hygiene": 3.0,
        "dirty": 2.5,
        "unhygienic": 3.5,
        "sick": 3.0,
        "vomiting": 3.5,
        "stomach": 3.0,
        "poisoning": 4.0,
        "mold": 3.5,
        "fungus": 3.5,
        "rotten": 3.0,
        "smell": 2.0,
        "foul": 2.5,
        "contaminated": 3.5,
    },
    "PACKAGING": {
        "packaging": 3.0,
        "package": 2.5,
        "leak": 3.0,
        "leaked": 3.0,
        "leaking": 3.0,
        "spill": 3.0,
        "spilled": 3.0,
        "lid": 2.5,
        "container": 2.5,
        "cracked": 2.5,
        "broken": 2.0,
        "tamper": 3.0,
        "tampered": 3.0,
        "seal": 2.5,
        "torn": 2.5,
        "soggy": 1.5,
    },
    "FOOD_QUALITY": {
        "cold": 2.0,
        "lukewarm": 2.5,
        "stale": 3.0,
        "undercooked": 3.0,
        "raw": 2.5,
        "burnt": 3.0,
        "overcooked": 2.5,
        "salty": 2.5,
        "tasteless": 2.0,
        "dry": 1.8,
        "hard": 1.8,
        "spoiled": 2.5,
        "sour": 2.5,
        "quality": 2.0,
    },
}

STOPWORDS = {
    "the", "a", "an", "is", "was", "were", "are", "in", "on", "at", "to", "for",
    "of", "and", "or", "with", "it", "this", "that", "my", "very", "too", "had",
}


def tokenize(text: str) -> list[str]:
    """Lowercase alphanumeric tokenization excluding common stopwords."""
    tokens = re.findall(r"[a-z0-9]+", text.lower())
    return [t for t in tokens if t not in STOPWORDS and len(t) > 1]


def classify_complaint(text: str) -> dict[str, Any]:
    """Classify complaint text into one of the 4 FoodTrust categories with explanation."""
    tokens = tokenize(text)
    token_counts = Counter(tokens)

    scores: dict[str, float] = {}
    matched_terms: dict[str, list[str]] = {}

    for category, lexicon in CATEGORY_LEXICON.items():
        score = 0.0
        hits: list[str] = []
        for term, weight in lexicon.items():
            if term in token_counts:
                score += weight * token_counts[term]
                hits.append(term)
        scores[category] = score
        matched_terms[category] = hits

    total_score = sum(scores.values())
    if total_score == 0:
        return {
            "predicted_category": "FOOD_QUALITY",
            "confidence": 0.45,
            "matched_signals": [],
            "explanation": (
                "No strong domain-specific keywords matched; defaulted to FOOD_QUALITY "
                "baseline for human reviewer triage."
            ),
        }

    best_category = max(scores, key=lambda k: scores[k])
    confidence = round(min(0.98, max(0.50, scores[best_category] / total_score)), 2)
    hits = matched_terms[best_category]
    explanation = (
        f"Predicted {best_category} (confidence {confidence:.0%}) based on detected "
        f"signals: {', '.join(hits)}."
    )

    return {
        "predicted_category": best_category,
        "confidence": confidence,
        "matched_signals": hits,
        "explanation": explanation,
    }


def cosine_similarity(text_a: str, text_b: str) -> float:
    """Compute token-frequency cosine similarity between two complaint texts."""
    vec_a = Counter(tokenize(text_a))
    vec_b = Counter(tokenize(text_b))
    if not vec_a or not vec_b:
        return 0.0

    common = set(vec_a.keys()) & set(vec_b.keys())
    dot = sum(vec_a[t] * vec_b[t] for t in common)
    norm_a = math.sqrt(sum(v * v for v in vec_a.values()))
    norm_b = math.sqrt(sum(v * v for v in vec_b.values()))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return round(dot / (norm_a * norm_b), 3)


def find_similar_complaints(
    new_text: str,
    existing_complaints: list[dict[str, Any]],
    similarity_threshold: float = 0.25,
    duplicate_threshold: float = 0.70,
) -> list[dict[str, Any]]:
    """Compare a new complaint against existing complaints without auto-rejecting."""
    matches = []
    for item in existing_complaints:
        score = cosine_similarity(new_text, item["description"])
        if score >= similarity_threshold:
            matches.append(
                {
                    "complaint_code": item["complaint_code"],
                    "category": item["category"],
                    "similarity_score": score,
                    "is_potential_duplicate": score >= duplicate_threshold,
                }
            )
    matches.sort(key=lambda x: x["similarity_score"], reverse=True)
    return matches[:5]


def recommend_priority(
    category: str,
    has_evidence: bool,
    recurring_count: int,
) -> tuple[str, str]:
    """Documented review priority rules based on severity, recurrence, and evidence."""
    if category in {"FOREIGN_OBJECT", "SUSPECTED_HYGIENE"}:
        return (
            "high",
            f"High priority: {category} carries elevated food-safety risk (human review required).",
        )
    if recurring_count >= 2:
        return (
            "high",
            f"High priority: {recurring_count} recurring {category} reports at this restaurant.",
        )
    if has_evidence:
        return (
            "medium",
            "Medium priority: photographic evidence attached for reviewer inspection.",
        )
    return (
        "low",
        "Low priority: single isolated report without attached media evidence.",
    )


def detect_recurring_issues(
    complaints: list[dict[str, Any]],
    window_days: int = 30,
    min_frequency: int = 2,
) -> list[dict[str, Any]]:
    """Detect recurring complaint patterns by restaurant and category within a time window."""
    cutoff = datetime.now(timezone.utc) - timedelta(days=window_days)
    grouped: dict[tuple[str, str, str], int] = {}

    for cmp in complaints:
        created_at = cmp.get("created_at")
        if isinstance(created_at, str):
            try:
                created_dt = datetime.fromisoformat(created_at.replace("Z", "+00:00"))
            except ValueError:
                created_dt = datetime.now(timezone.utc)
        elif isinstance(created_at, datetime):
            created_dt = created_at
        else:
            created_dt = datetime.now(timezone.utc)

        if created_dt.tzinfo is None:
            created_dt = created_dt.replace(tzinfo=timezone.utc)

        if created_dt >= cutoff:
            key = (cmp["restaurant_id"], cmp["restaurant_name"], cmp["category"])
            grouped[key] = grouped.get(key, 0) + 1

    alerts = []
    for (rest_id, rest_name, category), count in grouped.items():
        if count >= min_frequency:
            alerts.append(
                {
                    "restaurantId": rest_id,
                    "restaurantName": rest_name,
                    "category": category,
                    "count": count,
                    "windowDays": window_days,
                    "severity": "critical" if count >= 3 else "warning",
                    "recommendation": (
                        f"{count} {category} complaints in {window_days} days. "
                        "Recommend partner corrective-action check."
                    ),
                }
            )
    alerts.sort(key=lambda a: a["count"], reverse=True)
    return alerts
