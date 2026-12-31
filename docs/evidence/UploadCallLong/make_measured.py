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
    # The real call, round 3 (the one with the longest stop). Upload from 15 s to 45 s.
    frames = [[int(r["shown_ms"]), int(r["n"])] for r in rows(HERE / "call/frames_long500_3.csv")]
    out.append("// The real call, round 3: [ms, number of the frame shown from then on]. The upload runs from 15,000 to 45,000.")
    out.append(f"export const CALL_FRAMES: [number, number][] = {json.dumps([x for x in frames if x[0] > 9000], separators=(',', ':'))};")
    wants = {}
    for r in rows(HERE / "call/stats_long500_3.csv"):
        if r["target_bps"]:
            wants.setdefault(int(float(r["ms"]) // 500), []).append(float(r["target_bps"]) / 1e6)
    pts = [[k / 2, round(statistics.median(v), 3)] for k, v in sorted(wants.items()) if k >= 18]
    out.append("// Same round: [seconds, how much the browser wanted to send for the video, in Mb a second], every 0.5 s.")
    out.append(f"export const CALL_WANTS: [number, number][] = {json.dumps(pts, separators=(',', ':'))};")
    OUT.write_text("\n".join(out) + "\n")


main()
