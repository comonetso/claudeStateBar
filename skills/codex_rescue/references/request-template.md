# Request templates — CONSULT (readonly) and EDIT

🔴 **Keep these templates exactly as they are, in Korean.** `send.sh` and `scripts/live-consult.mjs` write and refer to the same section names (`## 0. 조사 계획`, `## 1. 내가 직접 연 원본`, `## Codex 원문`, `## Claude 검토`, …); translating the template would break that link. Fill every `<…>` with real values — above all, put the **complete real path** in `response_path`.

🔴 **Never reorder the sections.** Codex reads top-down and **anchors on what it reads first**, so observation → sources → investigation instructions come first and your hypothesis comes late. (An older template put prohibitions and storage rules first, and Codex imprinted the format before the investigation.)

Always include `## 조사 깊이 — <얕게|보통|깊게>` for the depth chosen in §2-1 (preflight.md): copy exactly one block from "조사 깊이 문안" at the end of this file, in the place marked in the template.

Always include `## 이 요청의 성격 — <…>`: copy exactly one block from "요청 성격 문안" at the end of this file (2026-12-20 user decision — one "I'm stuck, dig freely" premise for every job made Codex dig wide and deep even when only a design rebuttal, a list check or a pre-change check was wanted):
- **막힌 문제 조사** — a cause you can't find (the old default)
- **설계 반박** — you have a plan and want it attacked before acting
- **목록 반증** — you built a list from the sources yourself; Codex finds only what is missing or wrong
- **변경 전 검증** — a change you are about to apply; Codex checks it changes only what is intended

For 설계 반박 · 목록 반증 · 변경 전 검증, fold the sections that don't fit (계측치와의 대조 · 대표 사례와 대조군 · 완료 게이트 G2·G3) into one `해당 없음` line each.

EDIT requests (and `edit: yes` follow-ups) have `## 정해진 것 — 줄마다 출처`: every decided behaviour carries its source — the user's words, your own judgement, or a Codex recommendation with its response file and section. 🔴 **A new limit (an input check, a rejection condition, a rate or count cap, a threshold, a retry, a block) that came from a Codex recommendation or your own judgement goes in only with the user's confirmation quoted on that line.** Without it, leave it out. Real case (2026-12-20, reported by another repository): a CONSULT answer ranked signup abuse limits as "a condition before opening signup"; Claude wrote "IP 5 per hour, phone 3 per day, 429" into the next EDIT request's "decided" section, Codex built it and it went live — the user hit it while testing signup three months later and had it removed. Codex only ranked it; the decision slot had no place for where a decision came from.

`## 사용자가 정한 원칙` — copy, **verbatim**, the principles and policies the user has set that bear on this job: from this conversation, the project CLAUDE.md and memory (e.g. "keep it simple", "port the legacy as it is", "add no new checks or guards"). Don't paraphrase and don't invent; give the source. None ⇒ one `없음` line. It sits near the top on purpose: Codex anchors on what it reads first, and a request with the user's principles at the top came back with a design of no server code and no restart where the one without them proposed a new server branch and a restart (2026-12-20).

## readonly (default)

```markdown
---
type: codex_request
mode: readonly
stamp: <260726_014119>
slug: <mms-jar-encoding>
subject: <MMS 첨부 파일명이 깨진다>
response_path: docs/codex_rescue/<260726_014119>_response_<mms-jar-encoding>.md
---

# Codex 요청 — <한 줄 제목>

## 이 요청의 성격 — <막힌 문제 조사|설계 반박|목록 반증|변경 전 검증>     ← 맨 아래 "요청 성격 문안"에서 고른 하나를 그대로 넣는다

## 사용자가 정한 원칙     ← 이 일에 걸린 사용자의 원칙·정책 원문. 네 제안은 이 안에서 한다
> "<사용자 원칙 원문 그대로>"

- 출처: <이 대화 / CLAUDE.md / 메모리 — 어디서 옮겼나>
- 🔴 이 원칙과 부딪히는 안을 내야 한다면 **부딪힌다고 밝히고 따로** 적어라. 원칙을 조용히 넘지 마라.

(정한 원칙이 없으면 `없음` 한 줄)

## 사용자가 직접 관측한 것     ← 코드·로그·DB 어디에도 없다. 가장 강한 증거다
아래는 **사용자가 자기 감각으로 확인해 말한 것**을 원문 그대로 옮긴 것이다.
내 해석도 가설도 섞이지 않았다. **이 관측은 계측치보다 먼저다.**

> "<사용자 발화 원문 그대로>"
> "<사용자 발화 원문 그대로>"

- 관측 조건: <언제 / 어느 기기 / 어느 경로로 확인했는지>
- 🔴 **사용자가 이미 해봤고 기각한 방향:** <있으면 적는다. **다시 제안하지 마라**>
- 아직 확인하지 못한 것: <미확인 항목. 추측으로 메우지 마라>

(관측 증상이 없는 건 — 빌드 실패·컴파일 에러 등 — 은 이 섹션과 아래 둘을 `해당 없음` 한 줄로 접는다)

## 계측치와의 대조     ← 어긋나면 그것이 단서다
- 계측 결과: <지표 · 값 · 산출 방법>
- 사용자 체감: <위 관측의 빈도·강도>
- 🔴 **둘이 어긋나면 사용자의 관측을 먼저 기각하지 마라.** 계측 범위·제외 조건·집계 모수·
  샘플링 지점의 **사각지대**를 먼저 의심해라. "계측에 적게 잡혔다"는 "실제로 적다"가 아니다.

## 대표 사례와 대조군
- **문제 사례(golden case):** <ID / 시각 / 식별자>  ← 이 한 건을 끝까지 파고들어라
- **정상 대조군:** <ID / 시각 / 식별자>  ← 같은 방법으로 비교해라
- 요약 통계 전체를 훑는 것보다 **이 두 건을 원본으로 대조하는 쪽이 낫다.**

## 지금 바로 열 수 있는 원본     ← 요구하지 말고 열어라
아래는 **지금 이 순간 실재하는 파일·테이블이다.** "요청하면 줄 수 있는 것"이 아니라
**이미 네 손이 닿는 곳에 있는 것**이다. 읽기 전용으로 직접 열어서 조사해라.

| 무엇 | 절대경로 / 접근 명령 | 왜 중요한가 |
|---|---|---|
| <원본> | `<절대경로>` | <...> |
| <로그> | `<절대경로>` | <타임스탬프 대조> |
| <DB>  | `<실행 가능한 조회 명령 그대로>` | <상태 확인> |

- 계산·정렬·재집계·파형 비교가 필요하면 **직접 해라.** inline python/node/셸로 충분하다.
  임시 파일은 `docs/codex_rescue/.scratch/<스탬프>/` 안에서 자유롭게 만들어라.
- 🔴 **위 표에 있는 것을 "제공해 달라"고 답변에 적지 마라.** 그건 이미 열 수 있다.
- 🔴 **`ls`·`find` 로 목록만 확인한 것은 연 것이 아니다.** 내용을 읽고 계산까지 해야 연 것이다.

## 먼저 할 것 — 추론보다 관측이 앞선다
1. 위 표의 원본을 **실제로 열어라.** 무엇을 어떤 명령으로 열었는지 답변 1번에 적어라.
2. 대표 사례와 정상 대조군을 **같은 방법으로** 대조해라.
3. 요약 지표와 원본이 어긋나면 **원본을 믿고**, 지표가 왜 못 잡았는지 밝혀라.
4. 🔴 **`사용자가 직접 관측한 것` 이 설명되기 전에는 수정안을 쓰지 마라.**
   설명되지 않은 채 "추가 계측을 넣자"로 끝내는 답변은 이 요청의 실패다.
5. **확인한 사실은 그때마다 응답 문서에 적어라.** 이 실행은 사용량 한도로 도중에 끊길 수 있다.
   적는 순서는 맨 아래 `응답 저장 위치` 에 있다 — 첫 원본을 열기 전에 그것만 먼저 읽어라.

## 조사 깊이 — <얕게|보통|깊게>     ← 실행 전 확인(§ 2-1)에서 고른 깊이의 문안 하나를 그대로 넣는다 (맨 아래 "조사 깊이 문안")

## 환경
- 언어/프레임워크/버전, 기기, 빌드·툴 체인 (구체적으로)

## 문제 — 증상
- 무엇이 어떻게 어긋나는지. "안 된다"가 아니라 관측된 차이로.

## 현재 코드
- 문제 지점의 실제 코드 인용(핵심 함수·호출부·시그니처) + **원본 파일 경로와 라인.**
  인용은 시작점이고 원본이 정본이다. 인용 밖이 궁금하면 파일을 열어라.

## 내(Claude)가 세운 가설     ← 증거가 아니다. 검토 대상일 뿐이다
- 나는 원인을 <X>라고 본다. 근거: <...>. 그래서 <Y>를 시도했다.
- 🔴 **이건 증거가 아니라 해석이다. 틀렸으면 버려라.**
  이 가설을 검증하는 데 시간을 다 쓰지 마라 — 통째로 무의미할 수 있다.
  **원본이 다른 곳을 가리키면 그쪽으로 가라.** 그게 내가 원하는 다른 시선이다.

## 실패 이력 — 무엇이 죽었고 무엇이 살아 있나
| 분류 | 내용 | 그 원본을 다시 봐도 되나 |
|---|---|---|
| ① 가설이 반증됨 | <...> → <반증 근거> | — 가설만 폐기. **반복 금지** |
| ② 데이터는 유효한데 분석법이 실패 | <...> → <어떻게 실패했나> | ✅ **데이터는 살아 있다. 다른 방법으로 다시 분석해라** |
| ③ 자료·계측이 부족해 결론 못 냄 | <...> | ✅ 더 정확한 접근이 있으면 재시도해라 |

🔴 **"이건 해봤는데 안 됐다"는 그 방법을 버리라는 뜻이지 그 데이터를 버리라는 뜻이 아니다.**
②·③ 의 원본은 위 `지금 바로 열 수 있는 원본` 표에 **그대로 다시 올려 뒀다** — 다른 각도로 열어라.

## 완료 게이트 — 무엇이 설명돼야 "풀렸다"고 할 수 있나
이 건은 아래가 전부 설명될 때 끝난다. 하나라도 비면 내가 되묻는다.
- G1 증상의 **인과 경로** (상관이 아니라 "A→B→C" 가 코드/로그로 이어지는가)
- G2 **조건 특이성** — 왜 이 조건에서만 나는가 (또는 왜 지금까지는 안 났는가)
- G3 **과거 실패의 설명** — 이미 실패한 시도들이 왜 안 먹혔는지 같은 원인으로 설명되는가
- G4 **반증 가능한 예측**이 하나 이상 있고 확인 방법이 있는가
- G5 수정안이 그 인과의 **어느 고리를 끊는지** 명시됐는가
- G6 남은 불확실성이 **열거**됐는가 (0일 필요는 없다. 열거만 되면 된다)

🔴 **특히 아래 증상은 반드시 설명돼야 한다** (이 건 고유):
- <증상 A> · <증상 B>

G3 가 핵심 판별식이다 — 원인 가설이 맞으면 **과거의 실패도 설명해야 한다.**

## 되물을 수 있다 — 이건 단발이 아니다
네 답변을 내가 검토한 뒤, **내 해석이 맞는지 다시 물을 수 있다.**
그러니 이번 답에서 확신이 없는 부분을 감추지 마라 — 다음 턴에 좁히면 된다.

## 요청 — 조사를 부탁한다
1. **원본부터 직접 열어봐.** 위 경로의 자료를 네 방법으로 다시 읽어라.
2. 원본에서 실제로 확인한 것과, 그것으로 무엇이 설명되는지.
3. **현재 계측이 이 증상을 포착하고 있나?** 사각지대가 있으면 그것부터.
4. 네가 보는 근본 원인. 그리고 내 가설과 어디서 갈라지는지.
5. 이 버전 기준 수정 방법을 before/after 코드로. (적용은 내가 한다)
   🔴 수정안은 **원본·현재 동작을 그대로 두는 것**이 기본이다. 새 입력 검사·거절 조건·임계값·재시도·차단·형식 제한은
   수정 코드에 섞지 말고 답변 `이 안이 새로 들이는 제한` 칸에만 따로 적어라 — 그것은 코드 품질이 아니라 업무 동작을 바꾸는 정책이고, 정하는 사람은 사용자다.
6. 대안이 여럿이면 장단점 비교 + 이 케이스 추천. 관련 함정·주의점.
7. **확신도** — 추측과 확인을 구분해서.
   ⚠️ **"확신이 없다"는 조사를 멈출 이유가 아니다.** 확신을 올릴 읽기 전용 검증이
   남아 있으면 그걸 먼저 해라.

## 답변 형식 — Claude 가 읽고 바로 적용 판단한다
아래 순서로 써라. **1·2 를 건너뛰고 3부터 쓰지 마라** — 조사 없는 추론은 이 요청의 목적이 아니다.

0. `조사 계획` — 무엇을 어떤 순서로 열지. **첫 원본을 열기 전에** 먼저 저장한다.
1. `내가 직접 연 원본` — 어떤 파일·테이블을 **어떤 명령으로** 열었고 무엇이 나왔나. **열 때마다 바로** 덧붙인다.
   🔴 **비워두지 마라.** 목록만 본 것(`ls`·`find`)은 여기 쓸 수 없다.
   (`docs/codex_rescue/.scratch/<스탬프>/` 에 남긴 스크립트 경로를 적어 주면 내가 재현할 수 있어 더 좋다)
2. `사용자 관측 증상에 대한 설명` — 위 관측의 **각 항목이** 설명되나.
   설명 안 되는 항목은 **그렇다고 적어라.** 얼버무리지 마라 — 그게 정보다.
3. `네가 보는 근본 원인` — 원본 증거를 근거로.
4. `내 가설에 대한 판정` — 동의 / 부분 동의 / 기각 + 이유. **짧게.**
5. `수정 방법 (before → after)` · `대안 비교와 추천` · `함정·주의점`
5-1. `이 안이 새로 들이는 제한` — 원본·현재 동작과 달라지는 입력 검사·거절 조건·임계값·재시도·차단·형식 제한을 **하나씩**:
   무엇을 · 어디서 · 실제로 얼마나 자주 생기는 경우를 막는지(근거 — 모르면 "모름"), 안 넣으면 무슨 손해인지. 없으면 "없음".
6. `완료 게이트 자기판정` — G1~G6 각각 **충족 / 미충족 + 한 줄 근거**
7. `확신도와 남은 불확실성` — 원인이 미확정이면 **무엇이 미확정인지** 정확히 갈라 적어라.
8. `이 머신에서 접근 불가한 자료` — 없으면 "없음".
   🔴 위 `지금 바로 열 수 있는 원본` 에 적힌 항목은 **여기 쓸 수 없다.**
   여기에 쓰려면 접근을 먼저 시도하고 **실패한 명령과 에러 메시지를 그대로** 함께 적어라.
9. `사용자가 정할 것` — 네가 정할 수 없는 정책·우선순위·중요도(무엇을 꼭 옮길지, 무엇을 막을지)는 여기에 따로 모아라.
   "반드시"·"위험" 같은 무게는 근거(실제로 쓰는 곳·빈도)가 있을 때만 붙이고, 근거를 함께 적어라. 없으면 "없음".

## 작업 규칙 — 경계선은 하나다
- **프로덕션 파일을 고치지 마라.** 소스·설정·데이터는 읽기만 한다.
  실제 수정은 내가 사용자 승인을 받아 한다. 저장소 상태를 바꾸는 명령도 금지다
  (git commit·checkout·stash·reset, 패키지 설치, 빌드).
- 네가 쓰는 곳은 **정확히 두 곳**이다 — 아래 응답 문서와 `docs/codex_rescue/.scratch/<스탬프>/`.
  **스크래치 안에서는 마음껏 만들고 지워라.** 그게 전부다.
- 디스크 읽기와 네트워크 조회는 자유다. 단 **네트워크는 조회 전용** — 어디에도 올리지 마라.

## 응답 저장 위치 (배관 — 첫 원본을 열기 전에 이것만 먼저 읽어라)
아래 경로에 **그 이름 그대로** 저장해라.

    docs/codex_rescue/<260726_014119>_response_<mms-jar-encoding>.md

- 경로·파일명을 바꾸지 마라. 스탬프와 슬러그는 이 요청서와 짝을 이룬다.
- 파일 첫머리에 아래 frontmatter를 그대로 넣어라:

      ---
      type: codex_response
      mode: readonly
      stamp: <260726_014119>
      slug: <mms-jar-encoding>
      author: codex
      ---

- **쓰기가 막히면 거기서 멈추지 말고, 같은 내용을 최종 메시지로 그대로 출력해라.** 자동으로 회수해 저장한다. 저장 실패를 이유로 분석을 생략하지 마라.
- **조사하면서 채워 나가라.** 이 실행은 사용량 한도로 도중에 끊길 수 있고, 끝에 한 번만 쓰면 그때까지의 조사가 통째로 사라진다.
  1. 첫 원본을 열기 전에 위 frontmatter 와 `## 0. 조사 계획`(무엇을 어떤 순서로 열지)을 먼저 저장한다
  2. 원본을 하나 열어 확인할 때마다 `## 1. 내가 직접 연 원본` 에 **바로** 덧붙인다
  3. 조사가 끝나면 `답변 형식` 의 2번부터 이어 쓴다. 결론을 확인한 사실보다 먼저 쓰지 마라
```

## edit (only when explicitly requested)

```markdown
---
type: codex_request
mode: edit
stamp: <스탬프>
slug: <슬러그>
subject: <한 줄 제목 20자 이내>
response_path: docs/codex_rescue/<스탬프>_response_<슬러그>.md
---

# Codex 작업 지시 — <한 줄 제목>

## 환경 / 문제 / 대상 파일 / 맥락 코드 / 시도했고 실패한 것
(readonly 템플릿과 동일하게 채운다)

## 정해진 것 — 줄마다 출처
- <정한 내용> — 출처: <사용자 원문 "…" / Claude 판단 / Codex 권고(응답 파일·절) + 사용자 확인 "…">
- 🔴 이 칸에 없는 동작은 원본대로 둔다. 여기 적힌 것만 정해진 것이다.

## 조사 깊이 — <얕게|보통|깊게>     ← readonly 와 같은 문안 (맨 아래 "조사 깊이 문안")

## 작업 — 직접 수정할 것
1. 근본 원인을 진단하고 위 대상 파일을 직접 수정해줘.
2. **최소 변경**만. 문제와 무관한 리팩터·포맷 변경 금지.
3. 대상 파일 외의 **프로덕션 파일**은 건드리지 마. 검증용 임시 파일은 `docs/codex_rescue/.scratch/<스탬프>/` 안에 만들어라.
4. 확신이 안 서면 **수정하지 말고** 보고서에 "왜 확신이 안 서는지"를 적어라.
   🔴 이 실행에는 승인을 눌러 줄 사람이 없다(approval_policy=never) — "먼저 물어봐"는 성립하지 않는다.
5. 원본·현재 동작과 달라지는 **새 제한**(입력 검사·거절 조건·임계값·재시도·차단·형식 제한)은 넣지 마라.
   필요해 보이면 고치지 말고 보고서 5번에 적어라 — 넣을지는 사용자가 정한다.

## 보고 — 아래 경로에 저장할 것
    docs/codex_rescue/<스탬프>_response_<슬러그>.md
    (frontmatter: type: codex_response / mode: edit / stamp / slug / author: codex)
    쓰기가 막히면 같은 내용을 최종 메시지로 그대로 출력해라. 자동으로 회수해 저장한다.
    🔴 **파일을 하나 고칠 때마다 1번에 바로 적어라.** 사용량 한도로 도중에 끊기면 무엇을 고쳤는지가
    이 기록에만 남는다. 수정 전에 frontmatter 와 빈 1번 섹션부터 만들어라.

1. 변경한 파일·라인 요약     ← 고칠 때마다 덧붙인다
2. 무엇을 왜 바꿨나 (before → after)
3. 빌드·검증 방법
4. 남은 리스크·확신도
5. 넣지 않은 새 제한 제안 — 무엇을 · 어디서 · 얼마나 자주 생기는 경우를 막는지(근거). 없으면 "없음"
```

In EDIT mode, after the run always check the actual changes yourself with `git diff` and record them in the response file.

## 조사 깊이 문안 — depth texts

Copy the block for the depth chosen in §2-1 as it is, heading included. In **얕게**, fill `<…>` with real values. Follow-up files use the same blocks (followup.md).

**얕게**
```markdown
## 조사 깊이 — 얕게
이번 건은 좁고 빠르게 확인한다.
- 우선 볼 원본: <위 표에서 1~2개>
- 이번엔 하지 않는 것: <넓은 탐색 · 서버/DB 조회 · 대조군 전수 비교 중 해당하는 것>
- 결론과 근거 파일 경로만 짧게 적어라.
- 아래 완료 게이트는 이 범위에서 확인한 것만 채우고, 못 채운 항목은 미충족으로 적어라.
- 이 범위로 결론이 안 나면 거기서 멈추고 무엇을 더 봐야 하는지만 적어라. 되물어서 이어간다.
```

**보통**
```markdown
## 조사 깊이 — 보통
관련 원본의 핵심부를 읽고 결론을 내라. 근거는 파일 경로와 줄 번호로 적어라.
확신이 낮은 부분은 낮다고 적어라.
```

**깊게**
```markdown
## 조사 깊이 — 깊게
호출 관계와 엣지 케이스까지 따라가라. 대표 사례와 대조군은 원본으로 끝까지 대조해라.
찾은 결론을 스스로 반증해 보고, 반증에 실패한 것만 확정으로 적어라. 근거는 파일 경로와 줄 번호로 적어라.
엣지 케이스는 찾아서 **보고만** 해라. 그것을 막는 방어(검사·재시도·거절)는 그 경우가 실제로 얼마나 자주 생기는지
근거가 있을 때만 제안하고, 그 근거를 함께 적어라.
```

## 요청 성격 문안 — request nature texts

Copy one block as it is, heading included (see the top of this file for which one).

**막힌 문제 조사**
```markdown
## 이 요청의 성격 — 막힌 문제 조사
나(Claude)는 이 문제에서 막혔다. 너에게 **이 사건을 직접 조사해 달라**고 부탁한다.

이 문서는 사건 개요서지 정답의 범위가 아니다. 내가 정리한 자료 안에서만 답을 찾을 이유가 없다 —
**나는 이미 그 안에서 답을 못 찾았다.** 같은 자료를 같은 방식으로 읽으면 같은 결론에 도달한다.
아래에 원본 경로를 적어 두었으니 **직접 열어서 네 방법으로 다시 봐라.**

- **원본이 내 요약과 충돌하면 원본이 이긴다.**
- 내 가설은 검토 대상일 뿐 **분석의 출발점도 경계도 아니다.**
- 필요한 계산·정렬·파싱은 직접 실행해라. 산출물은 `docs/codex_rescue/.scratch/<스탬프>/` 에
  마음껏 만들어라 — 개수·크기 제한 없고 지우지 않아도 된다.
- 조사는 넓게 해도 되지만, 고치는 안은 **원인을 끊는 데까지만** 내라. 원인과 무관한 방어를 덧붙이지 마라.
```

**설계 반박**
```markdown
## 이 요청의 성격 — 설계 반박
나(Claude)는 아래 설계안을 세웠고, 실행하기 전에 다른 시선의 반박을 받고 싶다.
- 할 일: 이 안이 틀리거나 위험한 곳, 더 단순한 길을 찾아라. 원본을 직접 열어 근거로 말해라.
- 🔴 위 `사용자가 정한 원칙` 안에서 반박해라. 원칙보다 무거운 안(새 서버 코드·재시작·새 계층)은 원칙과 부딪힌다고 밝힐 때만 내라.
- 드문 경우의 방어는 "얼마나 드문가 · 생기면 무슨 손해인가"를 근거와 함께 적을 때만 제안해라.
- 안을 통째로 다시 설계하지 마라 — 고칠 곳만 짚어라.
```

**목록 반증**
```markdown
## 이 요청의 성격 — 목록 반증
나(Claude)는 아래 목록을 원본에서 직접 만들었다. 너는 이 목록에서 **빠진 것과 틀린 것만** 찾아라.
- 목록에 이미 맞게 있는 항목은 다시 설명하지 마라.
- 빠지거나 틀린 항목마다 원본 근거(경로·명령·값)를 적어라.
- 항목의 중요도·우선순위("반드시 옮길 것" 같은 무게)는 매기지 마라 — 사용자가 정한다. 실제로 쓰는 곳이 있는지만 근거로 적어라.
- 같은 원본을 다시 훑어 새로 나오는 것이 없으면 거기서 멈춰라.
```

**변경 전 검증**
```markdown
## 이 요청의 성격 — 변경 전 검증
나(Claude)는 아래 변경을 곧 적용한다. 그 전에 이 변경이 **의도한 것만** 바꾸는지 확인해 달라.
- 할 일: 의도와 다르게 동작이 바뀌는 곳 · 빠뜨린 곳 · 되돌리기 어려운 곳을 원본 근거로 찾아라.
- 변경 범위를 넓히는 제안(새 검사·방어·리팩터)은 하지 마라. 필요해 보이면 `이 안이 새로 들이는 제한` 칸에 따로만 적어라.
- 문제가 없으면 "없음"과 본 범위를 적어라.
```

## 형식 검증 문안 — formal verification block (optional)

Only when consult.md §2-2 applies — never by default. Put this block **right after** `## 조사 깊이` in a CONSULT · EDIT request — 🔴 **never in a follow-up file**: follow-up turns are read-only (followup.md), so Codex reads the skill but can't write the model and reports it unchecked (2026-10-29, a Mesa case). When a follow-up needs it, launch a new CONSULT alongside. Fill `<…>` with what you checked on this machine — except `<스킬 폴더>`: keep it as written, because the lookup line has Codex resolve it at run time (consult.md §2-2). Fill `<홈>` with the home folder (`/root`, `C:/Users/<name>`).

```markdown
## 형식 검증 — 순서가 꼬일 수 있는 코드
이 건은 여러 실행 흐름이 같은 상태를 다투거나 재시작·재시도·보류가 얽힌 코드다. 시험으로는 드문 순서까지 보려고
형식 검증 스킬 `agent-formal-verify` 로 모형을 만들어 모든 순서를 검사해 달라.
- 스킬 폴더 찾기: 판 번호 폴더는 Codex 가 시작할 때 바뀔 수 있다. 먼저 `<홈>/.codex/plugins/cache/agent-formal-verify/agent-formal-verify/` 아래 판 번호 폴더 중 가장 큰 판의 `skills/formal-verify` 를 찾고, 아래 `<스킬 폴더>` 는 그 경로로 읽어라
- 방법: `<스킬 폴더>/SKILL.md` 와 `<스킬 폴더>/references/tla-brief.md`(산술·경계 성질이면 `lean-brief.md`)를 끝까지 읽고 그 절차를 따라라
- 대상 표 → 모형 → 순서표 → TLC → 반례를 코드 줄로 읽기 → 버그 심기까지 한다. 스킬이 말하는 하위 에이전트는 띄우지 말고 네가 직접 모형을 써라
- 스킬의 고치기 단계는 하지 마라 — 반례·재현·고칠 안까지만 적는다(이 요청의 작업 규칙이 스킬보다 우선한다)
- 모형·순서표·버그 목록·재현 시험은 `docs/codex_rescue/.scratch/<스탬프>/formal/` 에 LF 줄 끝으로 써라. 재현 시험은 저장소 시험 파일을 고치지 말고 그 안에 따로 만들어라
- 스킬의 검사·버그 심기 스크립트는 임시 폴더(`mktemp`)에 사본을 만든다 — 스크립트를 부를 때 `TMPDIR` 을 그 작업대 안 폴더로 잡아라
- 이 기계의 실행 방법(Claude 가 확인한 것): <예 — `PATH=<python 3.9 이상 폴더>:$PATH bash <스킬 폴더>/scripts/tlc-matrix.sh <순서표>`>
- 스킬의 셸 스크립트가 샌드박스에서 안 뜨면(Windows 에서 Git Bash 가 Win32 오류 5 로 멈춤) 같은 일을 하는 스크립트를 작업대에 만들어 `java -cp <TLC JAR> tlc2.TLC` 를 직접 불러라. 스킬 설치본은 고치지 마라
- 응답에는 성질마다 판정을 적어라 — TLC 통과면 검사한 크기와 상태 수, 반례면 단계마다 코드 줄. 반례마다 `reproduced` / `reachable at shipped settings` / `model-only` 라벨, 버그 심기에서 각 성질이 심은 버그를 잡았는지
```
