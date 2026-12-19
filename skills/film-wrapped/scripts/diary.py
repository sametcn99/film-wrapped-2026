#!/usr/bin/env python3
"""Read a Letterboxd archive or a flat viewing history. Python 3.10+, standard library."""

import argparse
import csv
import io
import json
import math
import os
import zipfile
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path, PurePosixPath


def field(row, *names):
    for name in names:
        v = row.get(name)
        if isinstance(v, (str, int, float)) and str(v).strip():
            return str(v).strip()
    return ""


def rows(raw):
    text = raw.decode("utf-8-sig")
    try:
        dialect = csv.Sniffer().sniff(text[:8192], delimiters=",;\t")
    except csv.Error:
        dialect = "excel"
    return list(csv.DictReader(io.StringIO(text, newline=""), dialect=dialect))


def read_history(src):
    """Read only allowlisted files in the directory containing the main diary."""
    if src.is_dir():

        def read(name):
            path = (src / name).resolve()
            if not path.is_relative_to(src.resolve()):
                raise ValueError("A CSV points outside the archive directory.")
            return rows(path.read_bytes()) if path.is_file() else []

        if not (src / "diary.csv").is_file():
            raise ValueError(
                "Choose the directory containing diary.csv or pass a single history file."
            )
        return (
            read("diary.csv"),
            read("watched.csv"),
            read("watchlist.csv"),
            read("likes/films.csv"),
        )
    if zipfile.is_zipfile(src):
        with zipfile.ZipFile(src) as archive:
            diaries = [
                p
                for p in archive.namelist()
                if PurePosixPath(p).name == "diary.csv"
                and not set(PurePosixPath(p).parts) & {"deleted", "orphaned", "__MACOSX", ".."}
            ]
            if len(diaries) != 1:
                raise ValueError(
                    "Expected one main diary.csv. Select the intended viewing history."
                )
            root = diaries[0][: -len("diary.csv")]

            def read(name):
                path = root + name
                if path not in archive.namelist():
                    return []
                if archive.getinfo(path).file_size > 64 * 1024 * 1024:
                    raise ValueError(
                        "Selected CSV exceeds 64 MiB. Inspect it and process in chunks."
                    )
                return rows(archive.read(path))

            return (
                read("diary.csv"),
                read("watched.csv"),
                read("watchlist.csv"),
                read("likes/films.csv"),
            )
    if src.suffix.lower() == ".json":
        values = json.loads(src.read_text(encoding="utf-8-sig"))
        if isinstance(values, dict):
            values = values.get("events")
        if not isinstance(values, list) or not all(isinstance(x, dict) for x in values):
            raise ValueError("Normalize JSON to an array of flat event objects.")
        return values, [], [], []
    return rows(src.read_bytes()), [], [], []


def identity(row):
    return field(row, "Name", "Title", "title", "name"), field(row, "Year", "release_year", "year")


def catalog(row):
    title, year = identity(row)
    return {
        "title": title,
        "release_year": year,
        "film_id": field(row, "Letterboxd URI", "film_id", "imdb_id"),
    }


def prepare(src, year=None, scale=None):
    history, watched, watchlist, likes = read_history(src)
    if not history:
        raise ValueError("No diary entries. Ask for dated views or agree on a collection recap.")
    event_dates = ("Watched Date", "watched_date", "watched_on", "viewed_on")
    if not any(any(k in r for k in event_dates) for r in history):
        raise ValueError(
            "No explicit viewing date. Map the source to watched_date or ask for dated history."
        )
    catalog_by_name = defaultdict(set)
    catalog_ids = set()
    for row in watched:
        if uri := field(row, "Letterboxd URI"):
            catalog_by_name[identity(row)].add(uri)
            catalog_ids.add(uri)
    liked = {field(r, "Letterboxd URI") for r in likes} - {""}
    letterboxd = "Watched Date" in history[0] and "Letterboxd URI" in history[0]
    if letterboxd:
        if scale not in (None, 5):
            raise ValueError("A Letterboxd diary uses a five-star scale.")
        scale = 5
    events, issues, seen = [], [], {}
    years = Counter()
    for ordinal, row in enumerate(history, 1):
        raw = field(row, *event_dates)
        try:
            day = date.fromisoformat(raw)
            if raw != day.isoformat():
                raise ValueError
        except ValueError:
            issues.append([ordinal, "missing or invalid viewing date"])
            continue
        title, release = identity(row)
        if not title:
            issues.append([ordinal, "missing title"])
            continue
        eid = field(row, "event_id", "diary_id")
        # Some exports link the film itself in the diary. Never deduplicate by a film ID.
        uri = field(row, "Letterboxd URI") if letterboxd else ""
        if not eid and uri not in catalog_ids:
            eid = uri
        film = field(row, "film_id", "imdb_id")
        if uri in catalog_ids and not film:
            film = uri
        if not film and letterboxd:
            matches = catalog_by_name.get((title, release), set())
            if len(matches) == 1:
                film = next(iter(matches))
            elif len(matches) > 1:
                issues.append([ordinal, "ambiguous catalog match"])
        rating = None
        score = field(row, "Rating", "rating", "score")
        if score:
            try:
                rating = float(score)
                minimum = 0.5 if letterboxd else 0
                if (
                    not math.isfinite(rating)
                    or rating < minimum
                    or (scale is not None and rating > scale)
                    or (letterboxd and (rating * 2) % 1)
                ):
                    raise ValueError
            except ValueError:
                issues.append([ordinal, "invalid score retained as unrated"])
                rating = None
        flag = field(row, "Rewatch", "rewatch").lower()
        event = {
            "title": title,
            "release_year": release,
            "watched_date": day.isoformat(),
            "event_id": eid,
            "film_id": film,
            "rating": rating,
            "rewatch": flag in {"true", "yes", "1"},
            "liked": film in liked if film and likes else None,
        }
        if eid and eid in seen:
            if seen[eid] != event:
                raise ValueError(
                    f"Conflicting rows for one event at record {ordinal}. Reconcile before counting."
                )
            issues.append([ordinal, "identical event ID repeated"])
            continue
        if eid:
            seen[eid] = event
        years[day.year] += 1
        if year is None or day.year == year:
            events.append(event)
    events.sort(key=lambda e: e["watched_date"])
    if not events:
        raise ValueError(f"No usable viewings in this period. Counts by year: {dict(years)}")
    scores = [e["rating"] for e in events if e["rating"] is not None]
    days = Counter(e["watched_date"] for e in events)
    return {
        "input_rows": len(history),
        "available_years": dict(sorted(years.items())),
        "issues_by_input_record": issues,
        "rating_max": scale,
        "stats": {
            "views": len(events),
            "days": len(days),
            "rated": len(scores),
            "mean": sum(scores) / len(scores) if scores else None,
            "marked_rewatches": sum(e["rewatch"] for e in events),
            "monthly": dict(Counter(e["watched_date"][:7] for e in events)),
            "daily": dict(days),
        },
        "events": events,
        "watched_catalog": list(map(catalog, watched)),
        "watchlist": list(map(catalog, watchlist)),
    }


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("source", type=Path)
    cli.add_argument("--year", type=int)
    cli.add_argument("--rating-max", type=float)
    cli.add_argument("--output", type=Path, help="New private staging JSON file outside the app")
    opts = cli.parse_args()
    if opts.rating_max is not None and not (0 < opts.rating_max < math.inf):
        cli.error("Provide a positive rating maximum.")
    try:
        batch = prepare(opts.source, opts.year, opts.rating_max)
        if opts.output:

            def private_file(path, flags):
                return os.open(path, flags, 0o600)

            with open(opts.output, "x", encoding="utf-8", opener=private_file) as dest:
                json.dump(batch, dest, ensure_ascii=False, indent=2, allow_nan=False)
        print(
            json.dumps(
                {
                    "years": batch["available_years"],
                    "issues": len(batch["issues_by_input_record"]),
                    **{k: v for k, v in batch["stats"].items() if k not in ("daily", "monthly")},
                }
            )
        )
    except (OSError, ValueError, csv.Error, zipfile.BadZipFile) as err:
        cli.error(str(err))


if __name__ == "__main__":
    main()
