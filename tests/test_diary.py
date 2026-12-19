"""Behavioral tests for the portable Film Wrapped skill. All records are fictional."""

import json
import subprocess
import sys
import unittest
import zipfile
from pathlib import Path
from tempfile import TemporaryDirectory

SCRIPTS = Path(__file__).resolve().parents[1] / "skills/film-wrapped/scripts"
sys.path.insert(0, str(SCRIPTS))
from diary import prepare

HEADER = "Date,Name,Year,Letterboxd URI,Rating,Rewatch,Watched Date,Tags\n"


class DiaryTest(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.folder = Path(folder.name)

    def write(self, name, text):
        path = self.folder / name
        path.write_text(text, encoding="utf-8")
        return path

    def test_archive_year_filter_and_private_fields(self):
        src = self.folder / "history.zip"
        with zipfile.ZipFile(src, "w") as z:
            z.writestr(
                "account/diary.csv",
                HEADER + '2025-01-01,"One, Two",1977,event-a,4.5,,2024-12-31,private-tag\n'
                '2025-01-01,"One, Two",1977,event-b,,Yes,2024-12-31,\n'
                "2025-01-01,Three,2024,event-c,4,,2025-01-01,\n",
            )
            z.writestr("account/orphaned/diary.csv", "private-record")
            z.writestr("account/profile.csv", "private-record")
            z.writestr("account/watched.csv", 'Name,Year,Letterboxd URI\n"One, Two",1977,film-a\n')
            z.writestr("account/likes/films.csv", "Letterboxd URI\nfilm-a\n")
            z.writestr("account/watchlist.csv", "Name,Year,Letterboxd URI\nFour,2020,film-d\n")
        data = prepare(src, 2024)
        self.assertEqual(data["available_years"], {2024: 2, 2025: 1})
        self.assertEqual(data["rating_max"], 5)
        self.assertEqual(data["stats"]["days"], 1)
        self.assertEqual(data["stats"]["views"], 2)
        self.assertEqual(data["stats"]["rated"], 1)
        self.assertEqual(data["stats"]["mean"], 4.5)
        self.assertEqual(data["stats"]["marked_rewatches"], 1)
        self.assertTrue(all(e["liked"] and e["film_id"] == "film-a" for e in data["events"]))
        self.assertEqual(data["watchlist"][0]["title"], "Four")
        self.assertNotIn("private-", json.dumps(data))

    def test_folder_handles_film_links_and_invalid_half_stars(self):
        self.write("watched.csv", "Name,Year,Letterboxd URI\nTest,1986,film\n")
        self.write(
            "diary.csv",
            HEADER + ",Test,1986,film,4.2,,2023-02-02,\n,Test,1986,film,4,Yes,2023-02-03,\n",
        )
        data = prepare(self.folder)
        self.assertEqual(data["stats"]["views"], 2)
        self.assertEqual(data["stats"]["rated"], 1)
        self.assertEqual(len(data["issues_by_input_record"]), 1)

    def test_csv_keeps_zero_and_duplicate_titles_with_no_event_ids(self):
        src = self.write(
            "other.csv",
            "\ufefftitle;watched_date;release_year;rating\n"
            "Üç;2024-02-29;2020;0\nÜç;2024-02-29;2020;8\n"
            "Four;2024-03-01;2019;13\nFive;2024-02-30;2000;7\n",
        )
        data = prepare(src, 2024, 10)
        self.assertEqual(data["stats"]["monthly"], {"2024-02": 2, "2024-03": 1})
        self.assertEqual(data["stats"]["mean"], 4)
        self.assertEqual([i[0] for i in data["issues_by_input_record"]], [3, 4])
        with self.assertRaises(ValueError):
            prepare(src, 2022)

    def test_json_deduplicates_only_matching_event_ids(self):
        item = {"title": "Test", "watched_date": "2020-01-01", "event_id": 12, "film_id": 23}
        src = self.write("data.json", json.dumps({"events": [item, item]}))
        data = prepare(src)
        self.assertEqual(data["stats"]["views"], 1)
        self.assertIsNone(data["stats"]["mean"])
        self.assertEqual(len(data["issues_by_input_record"]), 1)
        src.write_text(json.dumps([item, {**item, "title": "Another film"}]))
        with self.assertRaisesRegex(ValueError, "Conflicting"):
            prepare(src)

    def test_rating_dates_and_ambiguous_archives_cannot_be_counted(self):
        with self.assertRaises(ValueError):
            prepare(self.write("ratings.csv", "Date,Name,Year,Rating\n2026-03-04,Test,2000,5\n"))
        src = self.folder / "many.zip"
        with zipfile.ZipFile(src, "w") as z:
            for person in ("a", "b"):
                z.writestr(person + "/diary.csv", HEADER)
        with self.assertRaises(ValueError):
            prepare(src)

    def test_cli_outputs_counts_and_refuses_to_overwrite_private_staging(self):
        src = self.write("input.csv", "title,watched_date\nSensitive,2024-02-01\n")
        dest = self.folder / "views.json"
        command = [sys.executable, str(SCRIPTS / "diary.py"), str(src), "--output", str(dest)]
        run = subprocess.run(command, capture_output=True, text=True, check=True)
        self.assertEqual(json.loads(run.stdout)["views"], 1)
        self.assertNotIn("Sensitive", run.stdout)
        self.assertEqual(json.loads(dest.read_text())["events"][0]["title"], "Sensitive")
        if sys.platform != "win32":
            self.assertEqual(dest.stat().st_mode & 0o077, 0)
        self.assertNotEqual(subprocess.run(command, capture_output=True, check=False).returncode, 0)


if __name__ == "__main__":
    unittest.main()
