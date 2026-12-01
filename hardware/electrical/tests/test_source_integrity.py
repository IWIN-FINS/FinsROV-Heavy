"""Exercise release verification with isolated, Git-free input files."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[3]
ELECTRICAL = "hardware/electrical/"

class SourceIntegrityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temporary = tempfile.TemporaryDirectory()
        cls.root = Path(cls.temporary.name)
        data = json.loads((ROOT / ELECTRICAL / "system-wiring.json").read_text(encoding="utf-8"))
        files = {source["path"] for source in data["sources"].values()}
        files.update(ELECTRICAL + name for name in [
            "verify_system_wiring.py", "system-wiring.json", "system-wiring.xlsx",
            "system-connections.csv", "mcu-signal-map.csv", "system-harness.csv",
            "system-terminal-allocation.csv", "provenance/source-versions.json",
            "provenance/sys-01-original-sources.zip", "diagrams/system-power.svg",
            "diagrams/system-signals.svg", "diagrams/system-terminal-allocation.svg"])
        for name in files:
            destination = cls.root / name
            destination.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / name, destination)

    @classmethod
    def tearDownClass(cls):
        cls.temporary.cleanup()

    def verify(self):
        env = os.environ.copy()
        env.pop("PYTHONPATH", None)
        return subprocess.run([sys.executable, "-X", "utf8", ELECTRICAL + "verify_system_wiring.py"],
            cwd=self.root, env=env, capture_output=True, text=True, encoding="utf-8")

    def rejected(self, name, replacement, message):
        path = self.root / name
        original = path.read_bytes()
        try:
            path.write_bytes(replacement(original))
            result = self.verify()
            self.assertNotEqual(result.returncode, 0, result.stdout)
            self.assertIn(message, result.stderr)
        finally:
            path.write_bytes(original)

    def test_packaged_sources_without_git(self):
        self.assertFalse((self.root / ".git").exists())
        result = self.verify()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("15 edited current guides independently verified", result.stdout)

    def test_current_guide_change_rejected(self):
        self.rejected("docs/development/author-confirmations.zh-CN.md",
            lambda b: b + b"\nchanged\n", "current guide AUTH")

    def test_historical_bundle_change_rejected(self):
        self.rejected(ELECTRICAL + "provenance/sys-01-original-sources.zip",
            lambda b: b + b"changed", "original source bundle")

    def test_unchanged_firmware_source_change_rejected(self):
        data = json.loads((self.root / ELECTRICAL / "system-wiring.json").read_text(encoding="utf-8"))
        self.rejected(data["sources"]["TASK"]["path"],
            lambda b: b + b"\n// changed\n", "Source changed: TASK")

    def test_electrical_record_change_rejected(self):
        def mutate(raw):
            data = json.loads(raw)
            data["connections"][0][3] = "different endpoint"
            return json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.rejected(ELECTRICAL + "system-wiring.json", mutate, "system-wiring.json")

    def test_current_revision_hash_mismatch_rejected(self):
        def mutate(raw):
            data = json.loads(raw)
            data["edited_sources"]["AUTH"]["current_sha256"] = "0" * 64
            return json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.rejected(ELECTRICAL + "provenance/source-versions.json", mutate, "current guide AUTH")

if __name__ == "__main__":
    unittest.main()
