# REVIEW — "리뷰시켜" (review the changed code)

1. **Check it is a git repository.** If not, don't run — review works on a git diff, so only inside a repository (`send.sh` refuses too, but say so first). If they meant a problem they're stuck on, point them to CONSULT.

2. **Pick a slug** — English kebab-case, 2–4 words saying what is reviewed (`auth-refactor`, `mms-sender-fix`). The launcher makes the stamp (it passes it to `send.sh` as `CR_STAMP`) and prints it.

3. **Take the scope from context:**
   - "against main" · "the whole branch" → `--base main`
   - "just this commit" · a SHA is mentioned → `--commit <SHA>`
   - "my current work" · "before committing" → `--uncommitted`
   - nothing said → **pass nothing**; `send.sh` decides (the uncommitted changes if any, otherwise against the default branch)

4. **Do §2-1 (preflight.md), then launch it detached and watch it** (SKILL.md §3). Append the line for the chosen depth to the focus instruction (with no focus, the line alone is the focus). If consult.md §2-2 applies to the changed code and its machine checks pass, also append `바뀐 코드 중 실행 순서가 꼬일 수 있는 부분은 형식 검증 스킬(<홈>/.codex/plugins/cache/agent-formal-verify/agent-formal-verify/ 아래 가장 큰 판의 skills/formal-verify)의 SKILL.md 를 읽고 agent-formal-verify 로 그 부분만 모형 검사해, 반례와 고칠 안을 지적에 넣어라. 모형은 이번 실행의 작업대(.scratch) 안 formal/ 에 쓰고, 스킬 스크립트를 부를 때 TMPDIR 도 그 안으로 잡아라. 하위 에이전트는 띄우지 마라.` (fill `<홈>` only; never a version folder) — live-steer path only, since the old `codex exec review` is read-only — and say so in the pre-run question (preflight.md ② 5):
   - 얕게: `변경분 안에서 눈에 띄는 결함만 빠르게 짚어라. 변경분 밖 호출부는 따라가지 마라.`
   - 보통: `변경분과 직접 닿는 호출부까지 읽고, 지적마다 파일 경로와 줄 번호를 적어라.`
   - 깊게: `변경분이 닿는 호출 관계와 엣지 케이스까지 따라가고, 지적마다 스스로 반증해 본 뒤 남은 것만 적어라.`

   ```
   ① Bash (synchronous — returns within seconds):
     CR_CONFIRMED=1 CR_LIVE_STEER=1 node "${CLAUDE_SKILL_DIR}/scripts/launch.mjs" --bash "$BASH" --review --slug <slug> --subject "<one-line title, about 20 characters>" [--base X|--commit Y] [focus]
   ② Bash(run_in_background: true, timeout: 7200000):
     <the watch command ① printed, exactly as printed>
   ```

   The command time limit (30 minutes by default, 2 hours at most) ends only the watcher, never the run. If the watcher ends with `⏳ still running — re-arm: <command>`, run that same command again; never launch the review again. If ① says `send.sh ended right away`, nothing is running — that output is `send.sh`'s refusal (e.g. not a git repository).

   - 🔴 **Never drop `CR_LIVE_STEER=1`.** With it, `send.sh` **generates** the request `<stamp>_request_<slug>.md` (`mode: review`) and runs it through the request path — steering (steer.md), partial saves and follow-ups (followup.md) work exactly as in CONSULT. You don't write the request.
   - Without it, the old dedicated review (`codex exec review`) runs — **only when the user asked for "the old way"**. That path can't be steered, loses everything if a limit cuts it, and can't be followed up.
   - The verdict criteria are Codex's official review rubric (`prompts/review_rubric.md`), put into the prompt. Scope and focus **can be combined** (the CLI limit below applies to the old path only).
   - `--subject` is the progress-card title; **don't confuse it with `--title`**, which goes to `codex exec review` as is.

5. **Automatic wake-up (the watcher ends with `send.sh`'s report) → review.** The result is saved to `docs/codex_rescue/<stamp>_response_<slug>.md` (old path: `<stamp>_review_<slug>.md`).
   1. Read it — `## 1. 지적` (priority [P0]–[P3] · location · confidence) and `## 2. 전체 판정`
   2. **Never edit Codex's text.** Append `## Claude 검토` — adopt / hold / reject for each point, with reasons. A fix that would add a new limit (a check, rejection, threshold, retry or block) goes to the user as a decision, not adopted (results.md §9 step 4)
   3. 🔴 **Never fix every point automatically.** Reviews mix false positives and matters of taste. If you judge a point false, write the code-based counter-evidence. What to fix is the user's call
   4. If you couldn't confirm a rejection with code, follow up (results.md §10, followup.md) — the same rule as CONSULT

REVIEW needs no EDIT-style confirmation (it is read-only), but §2-1 still applies.
"Review it and fix it" ⇒ run REVIEW, then **you** fix it — Codex doesn't fix in a review, and you are the one doing the work.

## Old dedicated review only — scope and focus can't be combined

`codex exec review` treats the scope flags and `[PROMPT]` as mutually exclusive:

```
error: the argument '--uncommitted' cannot be used with '[PROMPT]'
```

`--base` and `--commit` behave the same. So `send.sh`:

- **no focus** → uses the scope flag (exact)
- **focus given** → drops the flag and **writes the scope into the prompt as a sentence**

The second is less exact. The `send.sh` report says which way it went, and the result frontmatter records `scope_via: flag|prompt`. **With `prompt`, check that the review really covered that scope**; if not, rerun without the focus (flag mode).
