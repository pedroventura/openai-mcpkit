import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from server.helpers import _load_trend_rows


class TrendHeaderTests(unittest.TestCase):
    def test_utf8_bom_preserves_first_column(self):
        with TemporaryDirectory() as directory:
            for suffix, delimiter in [("csv", ","), ("tsv", "\t")]:
                path = Path(directory) / f"trends.{suffix}"
                for prefix in ("", "\ufeff"):
                    with self.subTest(suffix=suffix, bom=bool(prefix)):
                        path.write_text(
                            f"{prefix}snapshot_date{delimiter}route\n"
                            f"2025-10-06{delimiter}JFK-LAX\n",
                            encoding="utf-8",
                        )
                        rows = _load_trend_rows(path)
                        self.assertEqual(len(rows), 1)
                        self.assertEqual(rows[0]["snapshot_date"], "2025-10-06")
