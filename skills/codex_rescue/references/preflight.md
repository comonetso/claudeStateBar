# §2-1 Pre-run confirmation — check Codex's state and ask every time

Ask before every CONSULT · EDIT · FOLLOWUP · REVIEW · RESUME run, and before the first `--start` turn of a CHAT (not for `--resume-stamp` or `--close-stamp`). One run can use a large share of a limited plan's 5-hour window (real case: 52% → 96%), so starting half-used means being cut off midway. Never quote usage numbers from memory — query every time.

🔴 `send.sh` refuses those runs without `CR_CONFIRMED=1`. **Add it only after the user has answered** — adding it is the statement "I asked and got an answer" (the same idea as the EDIT gate).

## ① Query (synchronous, a few seconds; calls no model and spends no tokens)

```
node "${CLAUDE_SKILL_DIR}/scripts/codex-status.mjs" --cwd <project root>
```

It shows the current model and reasoning level (Codex's own config), 5-hour and weekly limits, the selectable models and reasoning levels **with their official descriptions**, the **limit baseline** (by limit shape), the per-turn usage of request-based runs over the last 21 days (overall and **per combination**, checked against the baseline), and the last 5 turns' task name, duration and tool-call count.

- Past usage is **per turn** (a follow-up turn may switch models). Usage is recorded in 1% steps; on weekly-only plans one turn shows as +0–2% and combinations blur.
- Some plans have no 5-hour window (e.g. Pro Lite — the output shows `plan: prolite`, weekly only). The tool tells windows apart **by length (300 / 10080 minutes), not by position**, prints `5-hour limit: none on this plan`, and past usage switches to the same plan's weekly window (those lines are marked `weekly window`). A reset date days away means it is the weekly window.
- Also check the install style here (see "Old install notice" below).

## ② Prepare the questions — model, reasoning, depth

🔴 **The model's first slot is Codex's official default — always the latest — and the reasoning level starts from Codex's own config** (user decisions 2026-09-30 and 2026-12-06: the config had stayed on a previous-generation model, so the recommendation kept being an old one). The query output's `model button slots` and `reasoning first slot` lines give the first slots. Don't recommend a different combination by difficulty and don't lower it for limits — other values are the user's choice. **Depth is the one thing you judge.**

Which runs get which questions:

| Run | Questions |
|---|---|
| CONSULT · EDIT · REVIEW · FOLLOWUP | model · reasoning · depth |
| RESUME · CHAT `--start` | model · reasoning only — a RESUME reruns the original request as it is, and a CHAT has exploration blocked by default, so depth means nothing there |

1. **Model — 4 slots: exactly the query output's `model button slots`, in that order.** Slot 1 is Codex's official default (`isDefault`, the latest), `(recommended)`. Slot 2 is your Codex config only when it differs **and is not previous generation** — its description says "your Codex config". A previous-generation config is left out (the user kept pressing it by mistake next to the latest, 2026-12-06); the query prints a line saying so — repeat it in one short line at the top of the model question so the user knows it is still reachable through "Other". The rest are the most capable and the fast, affordable model, taken only from models whose official description doesn't start with "Previous generation" or "Legacy". 🔴 Don't swap in a model of your own choosing and never place a previous-generation model yourself — other models go through "Other". Each option's description is the slot line's role and official description. Only if the query has no slot line (the model list lookup failed) fall back to: the config model first, then the selectable models by their official descriptions, skipping previous-generation and retiring (⚠️) ones.
2. **Reasoning — 4 slots.** First: the query output's `reasoning first slot` (your Codex config; the model's own default only when slot 1 doesn't offer that level), `(recommended)`. Then one level lower, one higher, two lower, in the query output's listed order. At an end of the list, fill from the other side (current `low` ⇒ low / medium / high / xhigh). 🔴 **Never put `ultra` in a slot** (maximum reasoning with automatic task delegation) — it is reachable only through "Other". Descriptions are the official ones.
3. **Depth — shallow / normal / deep.** Put your judgement first, `(recommended)`, with a one-line reason in the question:
   - **shallow**: confirmation questions · the files to look at can be named · a narrow diff review
   - **normal**: everything else. EDIT is normal by default. A **목록 반증** (a list you built, Codex finds what's missing or wrong) and a **변경 전 검증** are normal too, with the scope named in the request — you gather the facts yourself; Codex checks them. A 목록 반증 over a wide scope — reading a whole plan or design document for contradictions — may be deep (it found 15 contradicting sentences in one plan, another repository)
   - **deep**: unknown cause · the previous turn went in circles · design trade-offs · a pre-release check · the user asked for care ("꼼꼼히", "확실히", "검증", "놓치지 말고", "carefully", "make sure")

   (2026-12-20 user decision: "refutation" used to be on the deep list, so a full-audit refutation ran deep — Codex kept reopening the same crontab, processes and access logs for over 20 minutes after the list was done, and weighted its findings heavier than the user would. What made deep worth it stays in the deep text: "refute your own conclusion and confirm only what survives" checks Codex's conclusion and your hypothesis — it found 14,000 fraudulent calls behind a "harmless, zero registrations" hypothesis in another repository. Only guarding against edge cases was narrowed.)

   Each description says what that depth makes Codex do (the texts are in request-template.md "조사 깊이 문안").
4. **Limit warning, never an automatic change.** If the line of the combination about to run shows `→ over the baseline` in the query output, put one warning line at the top of the model question (e.g. "this combination once used +5%, more than today's share of 3.1%"). Limit already reached ⇒ say so at the top of the model question. No record, query failed, or no windows ⇒ no warning line.
5. **Formal verification line.** If the run includes formal verification (consult.md §2-2), put one line at the top of the depth question: "this run also model-checks the code with agent-formal-verify (TLA+) — it may take longer". Otherwise no line.

Limit baseline by **which windows exist**, not by plan name (the tool computes it under `── limit baseline`):

| Limit shape | Check |
|---|---|
| 5-hour + weekly (Plus etc.) | ① 5-hour headroom vs the 5-hour window's largest past single use · ② weekly daily share vs the weekly window's largest past single use — exceeding either counts |
| Weekly only (Pro Lite etc.) | weekly daily share vs the same plan's weekly largest past single use |
| No windows · query failed | no warning |

Daily share = weekly headroom ÷ days until reset (less than a day counts as 1). Only past records from the same plan count.

## ③ Ask the user once

`CR_NET_POST`가 설정되면 ③ 질문 맨 위에 **"이번 실행 POST 허용: <정규화된 목록>"** 한 줄을 넣는다. 선택 UI가 위 설명을 숨기면 첫 질문 본문 맨 위에도 넣어 사용자가 목록을 확인하도록 한다. 설정이 비면 이 줄을 표시하지 않는다. `CR_NETWORK=false`, 고정 read-only 경로와 함께 지정하면 실행은 거부된다.

Use the host's choice UI (`AskUserQuestion`): **all questions in one call**, `multiSelect: false`, in the user's language. A choice UI hides the text above it, so everything needed to decide goes **inside** the questions and option descriptions. There is no "stop" slot — the user types it in "Other".

```
Q1  header "Model"      "Which Codex model? [⚠️ limit warning line, if any]"
    <slot 1> (recommended)    Codex default (latest) · <official description>
    <slot 2>                  your Codex config · <official description>   (only when not previous generation; else the next slot moves up)
    <slot 3>                  most capable · <official description>
    <slot 4>                  fast, affordable · <official description>
Q2  header "Reasoning"  "Which reasoning level?"
    <first slot> (recommended)  your Codex config · <official description>
    <one lower · one higher · two lower>  (official descriptions)
Q3  header "Depth"      "How deep should Codex dig? Recommended normal — <one-line reason>"
    normal (recommended)      reads the core of the relevant sources, cites file and line, marks low confidence
    shallow                   one or two sources, a short conclusion; stops and names what is missing if unresolved
    deep                      follows call paths and edge cases, tries to refute its own conclusions
```

(Placeholders on purpose — never write model names from memory or from an old example; copy the query output's slot lines. The 2026-12-06 change came from an example name pulling in a previous-generation model.)

- Without a choice UI, ask the same questions as text, one line per question with numbered options.
- Ask even if the query failed. A failed query never blocks the run.
- If the sensory-observation question (consult.md) also applies, **put both in the same message.** Never make two round trips.
- Old install ⇒ append the notice below on the first run of the conversation.

## ④ Apply the answer

🔴 **No answer ⇒ don't run. Never proceed on a guess — ask again.** The same when the answer is off-topic or it's unclear which option was meant. Go on without a pick only when the user **said** so — "up to you" / "알아서" = every recommended value · "keep it" / "그대로" = the config values and the recommended depth.

| Answer | Apply |
|---|---|
| Model and reasoning — any answer, the config values included | `CR_MODEL=<model>` · `CR_EFFORT=<level>` — **both, always**, even when they equal the config |
| Depth | CONSULT · EDIT: put that depth's `## 조사 깊이 — …` section into the request (request-template.md) · FOLLOWUP: into the follow-up file (followup.md) · REVIEW: append that depth's line to the focus instruction (review.md) |
| "stop" / "중단" in Other | write no request; end |

Both variables work on the live-steer path (passed as `--model` / `--effort`) and the old exec path (`-m` / `-c`).

🔴 **Why both, always** (1.18.2): on a follow-up, a value left out does not mean "the config" — Codex keeps the value stored in that conversation. A follow-up whose first turn ran on another model then runs on that model, and the run looked like the config (real case: the user picked the config value, the turn ran on the first turn's model, and a quality comparison came out wrong). The live path now fills a missing value from the config before the turn, but pass what the user picked. The report's `ran with` line is what this turn actually ran on; `requested` is only what was asked.

## Old install notice

The skill folder is `${CLAUDE_SKILL_DIR}`. It is an old-style install (a copied folder) when **both** hold:

- the path ends with `/.claude/skills/codex_rescue` (plugin installs live under `/.claude/plugins/`)
- `test -f "${CLAUDE_SKILL_DIR}/.no_plugin_notice"` is false (that file marks the machine where the skill is edited)

Then, **only on the first run of this conversation**, append this (in the user's language) at the end of the ③ question; in HELP mode, at the end of the help output. Plugin install or marker file present ⇒ say nothing.

```
⚠️ This skill is installed the old way (a copied folder), so updates don't arrive automatically. Switching to the plugin is strongly recommended.
   /plugin marketplace add comonetso/claudeStateBar
   /plugin install codex-rescue@comonetso
   After installing, the old copy isn't needed: delete ~/.claude/skills/codex_rescue/ and reopen Claude Code (two skills with the same name get confused).
```

🔴 **Never delete the old folder yourself** — the skill that is running is that folder. Tell the user; they do it.
