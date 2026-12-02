# Thinko research brief

**Can an AI tutor ask a question that helps a student spot the weak step in their own argument?** Thinko is designed to help learners form an idea, examine it, and explain their reasoning so an educator can see how their thinking develops. Thinko Eval isolates one teaching move within that journey: the tutor’s first follow-up question. The public baseline uses fictional student statements and an open model.

### What the baseline revealed

On 12 fictional statements, 11 replies invited the student to reason, but only 4 addressed the specific gap in the claim. Nine preserved the stated facts. Three met all three criteria. In one case, a student took three blogs repeating a meteor story as independent confirmation. The tutor asked which blog to trust. That invited reflection while missing the central question: could all three blogs be repeating one report? [Read the original responses](https://github.com/dopenerds/thinko-eval/blob/v0.1.0/results/baseline.json) and [inspect the reviewed scores](https://github.com/dopenerds/thinko-eval/blob/v0.1.0/results/ratings.json).

### What we would change

A proposed follow-up would compare the original tutor instruction with one that directs the model to ask about the unsupported step. Both would receive the same new fictional statements. Holding the model and generation settings fixed would let us examine the effect of changing the instruction.

### How we would judge improvement

Reviewers would score paired replies without seeing which instruction produced each one. The main measure would be how often a reply addresses the specific reasoning gap. We would also report whether it invites the student to think and preserves the facts, including cases where a more relevant question introduces an error. The baseline measures tutor responses on a small fictional set. Whether students learn from those questions remains an open research question.

[Try the library mystery in the browser demo](https://dopenerds.github.io/thinko-eval/). Compare your first guess with your final explanation. The educator example uses fictional excerpts; it illustrates how reflection could work across sessions. The browser demo uses a separate instruction and smaller model than the scored baseline.
