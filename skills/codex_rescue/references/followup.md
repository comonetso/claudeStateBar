# 11. Follow-up (FOLLOWUP) — ask Codex again about its analysis

Only when results.md §10 says so, or when the user asks ("ask again", "push back on that"), and only for a case that has a response file.

```
① Bash (synchronous — returns within seconds):
  CR_CONFIRMED=1 CR_LIVE_STEER=1 node "${CLAUDE_SKILL_DIR}/scripts/launch.mjs" --bash "$BASH" --followup docs/codex_rescue/<stamp>_followup<N>_<slug>.md
② Bash(run_in_background: true, timeout: 7200000):
  <the watch command ① printed, exactly as printed — it carries --turn <N>>
```

Same detached launch as turn 1 (SKILL.md §3). The command time limit (30 minutes by default, 2 hours at most) ends only the watcher, never the turn. If the watcher ends with `⏳ still running — re-arm: <command>`, run that same command again; never launch the turn again. If ① says `send.sh ended right away`, nothing is running — that output is `send.sh`'s refusal (wrong `turn:`, the EDIT gate, …). This turn's launch files are `.log/<stamp>_t<N>_launch.*`.

- 🔴 **Never drop `CR_LIVE_STEER=1`** — same reason as turn 1: without it the old `codex exec resume` runs and nothing can be passed in mid-turn. Drop it only when the user asked for "the old way".
- The Codex conversation of a case older than `logDays` (default 7 days) may already be deleted by the automatic cleanup, or by the panel's clean-now (consult.md "Run logs"). Then the thread can't be resumed and that case can't be followed up — if the resume fails, say so to the user. The cleanup that runs at the start of this follow-up leaves the conversation being resumed out of its automatic deletion.
- Do §2-1 (preflight.md) before sending — model · reasoning · depth, every turn. Prefix `CR_MODEL` and `CR_EFFORT` with the two values chosen for this turn — **both, even when they equal Codex's config**: a value left out keeps what this conversation last ran on, not the config (preflight.md ④). Put the chosen depth's section into the follow-up file (template below).
- Write the follow-up file first (template below). `turn:` is the response's `turns` + 1 — `send.sh` refuses a wrong value.
- 🔴 **Never pass the follow-up text as an argument.** Write it in the file.
- Codex only **reads** in this turn (read-only is fixed) — unless the follow-up has `edit: yes` (the exception below). `send.sh` appends the turn to the response document.
- 🔴 **Never put the `## 형식 검증` block in a follow-up file.** Read-only means Codex can't write the model and reports it unchecked (2026-10-29, a Mesa case). Launch a new CONSULT alongside instead (consult.md §2-2).
- 🔴 **Never run a follow-up file through the request path** (as a RESUME). Both point to the same `response_path`, so every check passes, Codex runs with workspace-write and **overwrites the whole response document** — turn 1 and your review with it, N turns of conversation at once. `send.sh` blocks it both ways, but never send it that way.
- **Exception — edits in the same conversation.** When the follow-up frontmatter has **`edit: yes`**, Codex continues the same conversation and edits code. The original request may be an EDIT, a CONSULT or a REVIEW case (CONSULT and REVIEW since 2026-12-06, user decision — a new EDIT request is a new conversation and loses the analysis Codex already did).
  - 🔴 **To have Codex apply a CONSULT or REVIEW result, use this — not a new EDIT request.** The same conversation keeps what Codex read and concluded; a new request starts from nothing and costs the investigation again. Write a new EDIT request only when the conversation can't be resumed (its thread was cleaned up — see the cleanup note above) or the fix is unrelated to that analysis.
  - 🔴 **The EDIT gate applies every turn.** Turn 1's approval doesn't carry over — confirm with the user again and launch `CR_CONFIRMED=1 CR_ALLOW_EDIT=1 CR_LIVE_STEER=1 node … --followup <file>`. Without `CR_ALLOW_EDIT`, `send.sh` refuses
  - Under "이번 턴에 묻는 것", write **what to fix** (target files, expected behaviour)
  - Partial saves go to a per-turn edit record `docs/codex_rescue/<stamp>_edit<N>_<slug>.md`; `send.sh` still appends to the response document and moves the edit record under that turn at the end
  - Afterwards **check the actual changes yourself with `git diff`**, then review (same as a turn-1 EDIT)
  - On a CONSULT or REVIEW case `send.sh` tells Codex that turn 1 was analysis-only and that the user approved edits from this turn, so the earlier "do not write files" no longer holds for this turn. `edit: yes` can't be combined with `net: yes`
  - This turn can be steered as well (`CR_LIVE_STEER=1`); files already changed aren't undone
- Codex **reads your previous `## Claude 검토` directly** — the follow-up is only as good as that review. **Your review is the next turn's input.**
- When the answer comes, review it as in results.md §9, re-score the gate, and go back to the end table (results.md §10) to decide whether to end or ask once more.

## 자문 되묻기 측정 턴 (`net: yes`)

원 요청이 **`mode: readonly`(CONSULT)**인 대화에서만 반박서 frontmatter에 `net: yes`를 넣는다. `edit: yes`와 함께 쓸 수 없고 EDIT·REVIEW 원 요청에서는 거부한다. 매 턴 사용자에게 측정 및 POST 허용 목록을 확인받은 뒤 **`CR_CONFIRMED=1 CR_ALLOW_NET=1`**을 붙인다. 이전 턴 승인은 이어지지 않는다. `CR_NETWORK=false`와 충돌하면 거부한다.

```
CR_CONFIRMED=1 CR_ALLOW_NET=1 CR_NET_POST="127.0.0.1:18080" CR_LIVE_STEER=1 node "${CLAUDE_SKILL_DIR}/scripts/launch.mjs" --bash "$BASH" --followup <반박서>
```

반박서의 "너는 파일을 쓰지 않는다" 문장을 빼고, 이번 턴에 측정할 항목과 허용 작업대를 적는다. 샌드박스는 두 실행 경로 모두 workspace-write + 네트워크이고, 파일 쓰기는 **이번 건 `docs/codex_rescue/.scratch/<stamp>/`와 측정 기록 `docs/codex_rescue/<stamp>_net<N>_<slug>.md`만** 허용한다. 응답 문서는 Codex가 쓰지 않고 send.sh가 최종 답변과 측정 기록을 이어 붙인다. 기록 파일을 먼저 만들고 작업·측정마다 즉시 적는다.

네트워크는 조회 전용이며 `CR_NET_POST`에 지정한 시험 주소에만 쓰기 요청을 허용한다. 빈 목록이면 쓰기는 허용되지 않는다. 응답 1번 칸에 주소·방식·횟수를 적고 개인정보를 외부로 보내지 않고 자격증명 값을 요청 본문에 넣지 않는다. 실행 후 POST 감사와 작업대 밖 지문 변경 🔴를 먼저 검토한다. 지문은 cwd의 내용/경로·디렉터리 모드를 비교하며, 감시자가 직접 갱신하는 이번 턴 telemetry 파일만 정확한 이름으로 제외한다(events·status·heartbeat·appserver·steers·live·launch 출력·inflight 및 status 임시 파일). 다른 `.log` 파일도 감시한다. 심볼릭 링크·worktree `.git` 포인터는 따라가지 않고 그 자체만 비교한다. cwd 밖·일시 변경 후 복원은 관측하지 못하며 예방 격리는 아니다.

## Follow-up template

Write `docs/codex_rescue/<stamp>_followup<N>_<slug>.md`. 🔴 **Use the original case's stamp and slug.** `turn` = the response's `turns` + 1. Keep the template in Korean exactly as it is (same reason as request-template.md).

The `## 조사 깊이` section takes the block from request-template.md "조사 깊이 문안". A follow-up has no source table and its gate table sits above, so in **얕게** write `우선 볼 원본: <1~2개>` and `완료 게이트는 이 범위에서 …` (drop "위 표에서" and "아래").

To have Codex edit in this turn (an EDIT, CONSULT or REVIEW case), add one line `edit: yes` to the frontmatter, drop the sentence "너는 파일을 쓰지 않는다" from "## 이 턴의 성격", and write the **target files and expected behaviour** under "## 이번 턴에 묻는 것". Run it only after the user confirms, with `CR_ALLOW_EDIT=1`. Give each expected behaviour its source as in an EDIT request (request-template.md "정해진 것 — 줄마다 출처") — a new limit from a Codex recommendation or your own judgement needs the user's confirmation quoted, or it stays out.

```markdown
---
type: codex_followup
mode: followup
stamp: <260825_143012>
slug: <fcm-token-null>
turn: 2
response_path: docs/codex_rescue/<260825_143012>_response_<fcm-token-null>.md
---

# 되묻기 <N>턴 — <한 줄 제목>

## 이 턴의 성격
네 앞 턴 분석을 내가 검토했다. **내가 좁게 읽었을 수 있다.**
아래는 내가 무엇을 어떻게 판단했는지이고, 틀린 곳이 있으면 **그것부터 바로잡아 달라.**
너는 파일을 쓰지 않는다 — 읽고 답만 하면 된다. 답은 자동 회수돼 대화 문서에 이어 붙는다.

## 내가 네 분석을 이렇게 읽었다     ← 오해가 있으면 여기서 잡아라
- 너는 원인을 <X> 라고 했고, 나는 그것을 <이렇게> 이해했다.
- 네가 제시한 수정안 <Y> 를 나는 <이런 뜻> 으로 받았다.
- ⚠️ 내가 자신 없는 해석: <...>

## 항목별 판정과 근거
| 네 지적 | 내 판정 | 근거 (실측·코드·로그) |
|---|---|---|
| <지적 1> | 채택 | <...> |
| <지적 2> | **기각** | <파일:라인 / 로그 / 실험 결과> |
| <지적 3> | 보류 | <무엇이 확인 안 됐는지> |

🔴 기각한 것은 **근거를 보고 다시 판단해 달라.** 내 근거가 틀렸으면 왜 틀렸는지 반박해라.

## 내가 실제로 검증한 것과 결과
1. <네 가설대로 확인해 봤다> → <나온 값>

## 1턴 이후 새로 얻은 정보
- <로그 / 코드 / 재현 조건 / 버전 / **사용자가 새로 말해 준 관측** — 앞 턴에 없던 것만>

## 🔴 아직 설명되지 않은 증상     ← 이게 이 대화가 안 끝난 이유다
- <증상 A>: <왜 지금 가설로 설명이 안 되는지>

## 완료 게이트 현황 — 각 항목을 네가 직접 판정해라
| # | 게이트 | 내 판정 | 근거 |
|---|---|---|---|
| G1 | 증상이 **인과 경로**로 설명되는가 | ⬜ | |
| G2 | **왜 이 조건에서만** 나는가 | ⬜ | |
| G3 | **이미 실패한 시도들이 왜 안 먹혔는지** 같은 원인으로 설명되는가 | ⬜ | |
| G4 | **반증 가능한 예측**이 하나 이상 있는가 | ⬜ | |
| G5 | 수정안이 인과의 **어느 고리를 끊는지** 명시됐는가 | ⬜ | |
| G6 | 남은 불확실성이 **열거**됐는가 | ⬜ | |

G3 가 핵심 판별식이다 — 원인 가설이 맞으면 **과거의 실패도 설명해야 한다.**

## 이번 턴에 묻는 것
1. <구체적 질문 1>

## 조사 깊이 — <얕게|보통|깊게>     ← 이번 턴 실행 전 확인(§ 2-1)에서 고른 깊이의 문안 하나 (request-template.md "조사 깊이 문안")

## 답변 형식 — 이 순서로 답해라
1. `내 해석 교정` — 내가 네 말을 잘못 읽은 곳. 없으면 "없음"
2. `기각당한 지적에 대한 재판단` — 수용 / 재반박(+근거)
3. `아직 설명 안 된 증상에 대한 설명` — 못 하면 "못 한다 + 무엇이 있어야 하는지"
4. `완료 게이트 자기판정` — G1~G6 각각 **충족 / 미충족 + 한 줄 근거**
5. `수정된 근본 원인` — 앞 턴에서 바뀌었으면 무엇이 왜 바뀌었는지
6. `다음 턴에 필요한 자료` — 없으면 "없음"
7. `지금 종료해도 되는가` — **예/아니오 + 이유.** '더 물을 게 없다'가 아니라
   **'핵심 증상이 설명됐다'** 를 기준으로 판단해라
```
