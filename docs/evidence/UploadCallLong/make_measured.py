"""Writes src/long/upload/measured.ts from the CSV files next to this script.

Per 0.1 s of round 1: the median one-way time of the video (ms), and the longest queue.
"""
import csv
import json
import statistics
from pathlib import Path

HERE = Path(__file__).parent
OUT = HERE.parents[2] / "src/long/upload/measured.ts"
RUNS = {
    "QUEUE100": ("", "main"),
    "QUEUE500": ("same_queue/", "long500"),
}


def rows(path):
    with open(path) as f:
        return list(csv.DictReader(f))


def main():
    out = ["// Made by docs/evidence/UploadCallLong/make_measured.py. Do not edit by hand.",
           "// [seconds, one-way time of the video in ms, longest queue in packets], every 0.1 s, round 1."]
    for name, (folder, run) in RUNS.items():
        bins = {}
        for r in rows(HERE / f"{folder}video_{run}_1.csv"):
            if r["one_way_ms"]:
                bins.setdefault(int(float(r["sent_s"]) * 10 + 1e-6), []).append(float(r["one_way_ms"]))
        queue = {round(float(r["t"]) * 10): int(r["queue_max"]) for r in rows(HERE / f"{folder}road_{run}_1.csv")}
        pts = [[k / 10, round(statistics.median(v)), queue.get(k, 0)] for k, v in sorted(bins.items())]
        out.append(f"export const {name}: [number, number, number][] = {json.dumps(pts, separators=(',', ':'))};")
    OUT.write_text("\n".join(out) + "\n")


main()
