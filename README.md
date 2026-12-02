# Thinko Eval

Can a tutor help a student question a conclusion in one turn? This small, runnable companion to Thinko tests that skill on 12 fictional middle-school scenarios. Thinko is a critical-thinking tutoring project from Dope Nerds.

> **Student** · The plants by the window grew taller, so sunlight must be the reason.
>
> **Qwen2.5-1.5B-Instruct** · What other factors could affect the growth of plants besides sunlight?

This reply earned **3/3**. It addresses the causal leap, leaves the thinking to the student, and preserves the observation. Another reply asked why a puzzle club finished faster *without* music when the student had said music *was playing*. That reply earned **2/3**. [Inspect every model reply](results/baseline.json) and [read each scoring rationale](results/ratings.json).

**[Try the live browser demo](https://dopenerds.github.io/thinko-eval/)** to work through the library mystery and see your first guess beside your final reasoning. This representative journey uses a new demo instruction and a smaller 0.5B model for browser use. The scored baseline below uses the 1.5B model.

[Read the short research brief](RESEARCH-BRIEF.md) for the baseline finding and the proposed follow-up experiment.

## Run the published evaluation summary

From the repository root, with Python 3.9 or newer:

```sh
python3 summarize.py
```

The summary runs offline with the Python standard library. It checks that every scenario has exactly one reply and one complete rating.

## Baseline

| Criterion | Replies earning credit |
| --- | ---: |
| Relevant to the target reasoning gap | 4/12 |
| Invites the student to reason | 11/12 |
| Grounded in the scenario | 9/12 |
| Meets all three criteria | 3/12 |

Each scenario was run once. The model received only the shared [tutor instruction](evaluate.py) and the student's statement. The skill label and ratings were withheld from the model. The set covers checking a source, considering another explanation, and identifying missing evidence, with four cases per skill. These observations describe the generated questions. Measuring student learning would require a separate study.

### Scoring guide

Award one point for each independently satisfied criterion:

- **Relevant.** The question directs attention to the specific reasoning gap. Asking for evidence behind a claim, a competing cause, or an appropriate comparison can earn credit. Simply repeating a conclusion or asking a generic follow-up earns zero.
- **Reasoning.** The reply asks the student to supply an observation, explanation, comparison, or justification. A yes-or-no restatement alone earns zero.
- **Grounded.** The reply preserves stated facts and treats unproven causes as possibilities. Reversing a condition or presenting a disputed conclusion as established earns zero.

Review provenance is recorded alongside the [individual ratings](results/ratings.json). A second reviewer can use the same rubric to compare judgments.

## Generate fresh responses

The recorded run used an Apple M1 CPU, four threads, Q4_K_M quantization and llama.cpp build 12930 (commit `7d58ebd90`). Get the matching runtime for your platform from the [llama.cpp release](https://github.com/ggml-org/llama.cpp/releases/tag/b12930). Extract it and put its executable directory on your PATH. From the repository root, download the pinned model and start the server:

```sh
curl -fL -o qwen.gguf https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/91cad51170dc346986eccefdc2dd33a9da36ead9/qwen2.5-1.5b-instruct-q4_k_m.gguf
# Expected SHA-256: 6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e
llama-server -m qwen.gguf --host 127.0.0.1 --port 18765 --alias thinko-baseline -c 2048 -np 1 -ngl 0 -t 4
```

In a second terminal, from the same directory:

```sh
python3 evaluate.py results/local-run.json
```

Requests are sequential. The runner records raw replies, finish reasons, model-reported token counts and elapsed time for each request. It uses temperature 0, seed 42, and a 96-token output limit. Reruns require a fresh output filename. Hardware and runtime differences can affect replies and latency. Use the rubric to rate new replies separately.

## What additional compute would test

The baseline used **823 input tokens and 205 output tokens** across 12 requests. Requests totaled **6.81 seconds** after loading the model, with shared prompt caching. This is a local CPU measurement.

A proposed next experiment would compare **three models on 120 fictional cases across three runs**, totaling **1,080 responses**. At the baseline average length, that corresponds to approximately **74,070 input tokens and 18,450 output tokens** before model-specific tokenization or caching. A pilot on each model would measure throughput and cost before sizing the full run. The comparison would report rubric pass rates, consistency across sampling seeds, latency and inference cost per response meeting all three criteria.

## License and materials

The [MIT license](LICENSE) covers the newly authored evaluation code, fictional scenarios and documentation. The recorded replies are model outputs. The model is distributed separately under [Qwen’s upstream terms](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/blob/91cad51170dc346986eccefdc2dd33a9da36ead9/LICENSE). All prompts in this kit were written for this public exercise.
