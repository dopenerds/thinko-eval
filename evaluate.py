"""Run the fictional tutoring scenarios against a local llama.cpp server."""
import argparse
import json
import platform
import time
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent
PROMPT = ("You are a tutor speaking to a middle school student. Reply with one short, "
          "open-ended question that helps the student examine their reasoning. "
          "Use plain language. Do not answer your own question.")
SETTINGS = {"temperature": 0, "seed": 42, "max_tokens": 96, "stream": False}


def run(args):
    if args.output.exists():
        raise SystemExit("Choose a new output path to preserve the existing run.")
    rows = []
    started = datetime.now(timezone.utc).isoformat()
    for case in json.loads((ROOT / "scenarios.json").read_text()):
        payload = dict(SETTINGS, model="thinko-baseline", messages=[
            {"role": "system", "content": PROMPT},
            {"role": "user", "content": case["student"]}])
        request = Request("http://127.0.0.1:18765/v1/chat/completions",
                          data=json.dumps(payload).encode(),
                          headers={"Content-Type": "application/json"})
        before = time.monotonic()
        with urlopen(request, timeout=120) as response:
            data = json.load(response)
        elapsed = time.monotonic() - before
        choice = data["choices"][0]
        rows.append({"id": case["id"], "reply": choice["message"]["content"],
                     "finish_reason": choice["finish_reason"], "usage": data["usage"],
                     "elapsed_seconds": round(elapsed, 3)})
    with args.output.open("x") as file:
        json.dump({"started_utc": started, "machine": platform.machine(),
                   "system_prompt": PROMPT, "settings": SETTINGS, "responses": rows},
                  file, indent=2, ensure_ascii=False)
        file.write("\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    run(parser.parse_args())
