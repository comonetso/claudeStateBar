# Changelog

## [1.17.3] - 2026-11-03

The Codex progress and Codex chat tabs of the Activity panel, and the Codex counts in the session menu's
Activity entry, now show when codex-rescue was installed from the public plugin list `comonetso/blueming`
too. The extension recognised the plugin only under this repository's own list `comonetso`, so an install
from the public list, which fetches the same plugin folder, counted as not installed and both Codex tabs
stayed hidden. The auto-update notice and its menu entry still cover the `comonetso` list only; on the public
list auto-update is turned on in Claude Code under `/plugin` → Marketplaces.

browser-check 0.2.3 (2026-10-26) captures pages opened in a minimized ego window, closes live pages
after a run and restarts an ego that stopped answering. A tab opened in a minimized window that had
never been shown got a 0×0 page: nothing painted, the page text read only `root` and the capture had
no frame. `look` and `bc.run` now give such a page the size of its window, and `bc.shot` does the same
for pages a script opened itself; the window is left as it is. A page that keeps only read requests
open, as live pages such as Paseo web always do, is now blanked and closed after the wait instead of
staying open as `leftOpen`; a page with a write still in flight is still left open. On the PC relay,
three timed-out runs in a row make it probe ego, and it restarts ego only if the probe fails too: a
polite close first, force only if ego stays, the profile and its logins kept, at most once every 15
minutes. Until now an ego that stopped answering had to be restarted by hand; on 2026-10-25 every run
timed out for two and a half hours.

browser-check 0.2.4 (2026-11-02) sees page errors again on ego lite 0.6.2. That release hides console
messages and call stacks from agents by default, so a page throwing errors reported none and looked
clean. `bc.watch` now turns the hiding off and checks that a probe line arrives, and
`problems.consoleState` says whether the counts can be trusted; when they cannot, they are `null`
rather than 0. `--no-console` keeps the hiding, for a site that reacts to automation. Two results
change: a failed `look` step now gives the status `step-failed` and exit code 1 where it gave `ok` and
0, and `look` refuses `@12` references before it starts, because a reference from an earlier run means
nothing in a new one. A window opened by a click now gets the write guard, and its text, capture,
problems and sent requests are in the result; a POST sent while that window is still loading cannot be
stopped, so the result reports that it may have gone out. A script stops itself at its time limit and
closes its space, because stopping the caller does not stop a script. `--width` now gives the width
asked for, where the page zoom turned 1280 into 1164, full-page captures work while ego is minimized,
`retentionDays` now removes old run folders, and the ego update notice reaches `hints`.

browser-check 0.2.5 (2026-11-02) reads better outside the setup it was built in. Its instructions,
recipes and comments no longer assume a particular everyday browser or name the sites it was tried on,
and the comments in the in-page check scripts are now in English; nothing it does has changed. Both
READMEs now say where it has been tested: Windows 11 only, the PC and three Linux servers through the
relay. It has not been tried on macOS, and the relay and the reopening of a closed ego window are
Windows-only. The safety summary also says now that the write guard cannot stop a POST that a newly
opened window sends in its first moments.

codex-rescue 1.18.2 (2026-11-03) runs a follow-up on the model and reasoning level you pick. When you
picked Codex's own settings, the instructions said to pass nothing, and on a follow-up an omitted value
does not mean the settings: Codex keeps what that conversation last ran on. A conversation started on
another model therefore went on with it, while the report showed `(codex config)` (seen on a server,
where a quality comparison between two models came out wrong because of it). Claude now passes both
values every time, the live path fills a missing one from Codex's settings before the turn and stops
if it cannot, and a short back-and-forth carries the pair from its first turn to the next ones. The
report now separates `requested` from `ran with`, the model and reasoning level read from Codex's own
record of that turn, and warns when the two differ. The release also ships two earlier changes: an
optional block that asks Codex to check every execution order of code with the formal-verification
skill, and cleanup scripts that run correctly when called through a junction folder. The README says
where it has been tested: Windows 11 and three Linux servers, not a real Mac.

browser-check 0.2.6 (2026-11-03) tells a first-time user's Claude when to stop. On a machine with no
config, `setup` that finds something only a person can do (install the relay on the PC, add an ssh Host
for it) writes nothing, so `look` and `doctor` kept saying "run setup" and Claude could go back and
forth between them. Both now say that when setup answers not-ready, its `!` lines are for a person, so
Claude tells the user and stops. Nothing else changed.

codex-rescue 1.18.3 (2026-11-03) says how to sign in when Codex is not signed in on the machine. The
limit lookup reported only "authentication required"; it now adds that a person runs `codex login` in
a terminal, because a run started then would fail the same way.

android-check 0.2.0 (2026-11-10) keeps a flow that ARTEMIS found and runs it again without a model.
After an ARTEMIS task succeeds, `flow save <name> --session <trace_id>` keeps the steps that changed the
screen, and `flow run <name>` taps them again by their exact names through phone-harness, an optional
tool installed with `uv tool install`. When a name is not on screen the run stops at that step without
tapping anything and says which step it was, so ARTEMIS can take over from there; `flow show`, `flow
script` and `flow list` read the saved flows. Saving accepts only a completed run, takes the starting app
from the run's app-lock log and drops a tap that was repeated at once because the screen did not change.
Replay checks the starting app and the foreground app before each action, reads typed text back, and
stops rather than type non-ASCII text such as Korean, which `adb input text` cannot deliver. A name is
matched before a resource id, because every title in Android's Settings list shares one id, and after
a swipe the run waits for the screen to settle. `doctor` now also says whether phone-harness is
installed and whether its usage reporting is off. On a Galaxy Z Flip6 three saved flows ran again in
19 to 27 seconds each.

codex-rescue 1.18.4 (2026-12-06) lets Codex make the fix in the same conversation after a consult or a
review. A follow-up with `edit: yes` was accepted only when the case had started as an edit, so when
Codex had analysed a problem and the user then wanted it to apply the result, Claude had to write a new
edit request: a new Codex conversation that no longer had the analysis and paid for the investigation
again. `edit: yes` now also works on a consult or review case. That turn's instructions tell Codex that
it only analysed until now, that the user approved edits from this turn and that the earlier no-edit
rule does not apply to it. As before, every such turn needs the user's approval and `CR_ALLOW_EDIT=1`,
and it cannot be combined with `net: yes`. When a consult or review finishes, the report now suggests
this follow-up instead of a new edit request. Edit cases work as before.

codex-rescue 1.18.5 (2026-12-06) recommends Codex's latest model before a run. The model question put
the machine's Codex setting first as the recommendation, and that setting had stayed on a
previous-generation model, so the recommendation kept being an old one; the other choices were picked
by Claude from the models' descriptions, and an example in the instructions could pull in an old name.
The status script now fixes the four choices itself: Codex's official default model first, your own
setting second when it differs (marked as previous generation when it is), then the most capable and
the fast, affordable model, leaving out every model whose description starts with "Previous
generation" or "Legacy". The reasoning level still starts from your setting, or from the first model's
own default when that model does not offer it. `--json` output gains a `buttons` field.

codex-rescue 1.18.6 (2026-12-06) also leaves a previous-generation Codex setting out of the model
choices. In 1.18.5 it still sat second, right next to the latest model, and was pressed by mistake. Now
your setting is offered only when it is not previous generation; otherwise the next model moves up and
the question says the setting can still be typed in. The reasoning level still starts from your setting.

codex-rescue 1.18.7 (2026-12-12) fixes a Windows case where Codex refused every shell command with
"cannot enforce split writable root sets". It happened when the project folder was opened in a letter
case different from its real name on disk (for example `MyApp` for a folder named `myApp`): Codex's
sandbox compares its writable folders case-sensitively (openai/codex#61714). The skill now hands Codex
the folder's real case, and says so in one line when it does. Only a case-only difference is changed.

codex-rescue 1.19.0 (2026-12-13) runs consultations, fixes and their follow-ups without a sandbox, so
build tools work: Flutter, Gradle and the like write SDK locks and caches outside the project, and the
`workspace-write` sandbox blocked them completely (Flutter hung retrying its lock file). On Windows and
as a normal user Codex now has your own rights — Windows still refuses writes to system folders. As root
on Linux it runs under a permission profile that keeps system, credential and AI-tool settings folders
read-only; an elevated Windows session stays in `workspace-write`. Reviews and ping-pong keep their old
limits, and `CR_SANDBOX` still overrides. In place of the sandbox: the request names what Codex may
change and has it run git commands and deletes on their own, Codex refuses forced deletes by itself, an
optional rules file (`references/codex_rescue_guard.rules` → `~/.codex/rules/`) refuses root deletes,
git history rewrites and disk, registry, service and elevation commands, and a git restore point of the
whole working tree is saved before each run with the command to bring a file back.

codex-rescue 1.20.0 (2026-12-20) keeps Codex's suggestions from quietly adding limits you never chose.
Input checks, rejection conditions, thresholds, retries, blocks and format restrictions change how the
system behaves, so Codex now lists them apart under "new limits this proposal adds", and Claude's review
puts each one in a fourth group, your decision, with what it blocks, how often that really happens and
what leaving it out would cost — adopted code goes in without them until you choose. In one real case such
checks went live inside an adopted page although only a number entry screen had been decided. The request
also says what kind of job it is — a stuck problem, a design to attack, a list to check for what is missing
or wrong, or a change about to go in — instead of telling Codex to dig freely every time, and carries your
own principles for the job ("keep it simple", "port the legacy as it is") word for word near the top.
Claude checks where Codex's "must" items are really used before raising them, asks you before spending
another turn on a rare case, and recommends deep only for unknown causes, design trade-offs and
pre-release checks; edge cases found at deep are reported, and guards against them are proposed only with
evidence of how often they occur.

codex-rescue 1.20.1 (2026-12-20) closes the path such a limit actually took in another project: a signup
rate limit that a consultation had only ranked as "a condition before opening signup" was written by
Claude into the next fix request as decided, built and shipped, and the user found it months later while
testing. Fix requests (and follow-ups that let Codex edit) now give every decided behaviour its source —
your words, Claude's judgement, or a Codex recommendation — and a new limit from a recommendation goes in
only with your confirmation quoted. Claude also drops findings that only matter to a feature you decided
not to use, checks that a "nothing to fix" answer names the code that builds the flow and that a
"reproduced it" claim has commands behind it, and offers to narrow or stop when the number of findings
starts growing again between turns. A list check over a whole plan can still run deep, and deep keeps
"refute your own conclusion", which is where its biggest finds came from.

android-check 0.2.1 (2026-12-29) stops collected device logs from filling the disk. `logwatch start`
writes a new logcat file every time and nothing ever removed the old ones; in three months they had
grown to about 11 GB. `logwatch start` now also deletes the collected logs in that folder last written
more than 7 days ago and says how many it removed. A log that is still being recorded is kept, for any
connected device, and so are all logs of a device whose state file cannot be read; only files with the
names `logwatch` gives are touched. `logwatch read` now says that the last collected file is gone
instead of ending in a traceback. The size of a single log is still not limited, so stop a collector
you no longer need with `logwatch stop`.

browser-check 0.2.7 (2026-12-30) recovers by itself when ego stops answering, and closes what a script
leaves behind. The PC relay now tells a stuck ego from a slow page: while ego is stuck, new runs are sent
back at once with `stalled` instead of piling up, it checks again every minute, and after recovery it
closes only the task spaces opened while ego was stuck. Restarting ego could stop halfway, before it
reached the forced close, because an ordinary line from Windows' `taskkill` was taken as an error; that
is fixed. The closing step now cancels a leftover alert or confirm box first, which had kept a space open.
A result that held one of two rare line-separator characters (U+2028, U+2029) was lost and now arrives.
Captures and hints follow ego lite 0.6.3.12 and later, which refuses the acknowledgement of screencast
frames. The notes match ego lite 0.6.6.28: a capture with every ego window closed takes 0.1 s, a script
stops at once when its process on the PC ends, and a run stopped on a server still runs on. If a server
uses your PC's ego, run `browser-check relay install` on the PC again to get the new relay.

## [1.17.2] - 2026-10-22

The workflow, background-task, Codex progress and Codex chat panels are now tabs of one panel, Claude
Activity, and the session menu lists a single Activity entry where it used to list four. A tab with
something running shows a spinning icon and a count, in the colour of its status-bar dot. For
workflows the count is the number of agents running, sub-agents included, so three sub-agents
launched together read 3 where the menu used to say 1. The menu entry sums up the same counts and
opens the first tab with something running, or else the tab last looked at in that workspace.
`claudeStateBar: Show Claude Activity` does the same from the command palette; the older commands and
the status-bar dots open their own tab. The Codex tabs appear only when `codex_rescue` is installed,
as their menu entries did. "Clean up stale/zombie items" moved to the bottom of the menu.

Only the tab on screen is re-read, which keeps Remote-SSH windows light. The workflow, background and
chat lists refresh while their tab is showing and the panel is not behind another editor tab, and a
tab is read the moment you switch to it or the panel comes back into view. Codex progress is read
either way, for its completion beep. The counts on the other tabs keep updating without reading their
lists. The background tab's 2-second output refresh runs only while that tab is on screen. No beep
depends on these reads.

With the panel in front, Ctrl+Tab and Ctrl+Shift+Tab switch to the next and previous tab, also when
keybindings.json binds Ctrl+Tab to something else, as long as the focus is in the panel's content;
elsewhere Ctrl+Tab still switches editors. In the Codex chat tab, conversations with no turn since this
session began fold into one "from earlier sessions" row, and the conversation that opens by default is
the newest one of this session. A chat document does not record which Claude conversation wrote it, so
this session is taken to start with the earliest Claude conversation the status bar shows for the
workspace.

A card on the Codex progress tab now has a small line under its title, visible with the card folded,
with the model, the reasoning effort and the tokens the run used, as in `gpt-6.1-sol - max · 7.1M`,
and the exact count on hover. The count is the thread's running total with cached input included, the
figure the expanded card already had. With codex-rescue 1.17.3 or later, a run on the live-steering
route updates it after every model call; before that, and on the old route, it appears when the run
ends. Runs Claude starts together under one batch name, which the plugin records from 1.17.3, share a
group card. Its head shows the batch name, how many are done out of how many, any failures, the time
from the first start to the last end and the state of the worst run, with the combined tokens in small
print below. The group is open while anything in it runs and folds when all are over; clicking its head
opens or folds it, and that choice sticks. A finished group moves into the finished list as a whole.
Runs from another Claude conversation stay apart even under the same name.

In a project that commits its codex_rescue request documents, the completion beep could sound every
two seconds. A worktree created after a run started carries a copy of its request, which the progress
tab read as a finished documents-only run with the same stamp as the live one, and the two overwrote
each other on every poll. Runs are now told apart by working tree as well as stamp. A run held by
several trees is listed once, from the tree with its records or else the tree the window has open, and
one trashed there stays hidden in the other trees, where git keeps the documents. 🗑 on a card only
ever touches that card's own tree; before, a refusal there could fall through to another tree's run of the same
stamp. On the Codex progress and workflow tabs 🗑 now sits left of the status badge, so the badge keeps
the right edge whether a card is finished or not.

The Codex progress tab reads only the newest 20 runs of each working tree, and nothing said so: in a
busy project the previous night's runs were simply missing. A `Show N earlier runs` row now closes the
list when there are more on disk. Clicking it reads them once, opens the finished group and keeps them
listed until the window reloads; they are not re-read on the 2-second refresh, so a Remote-SSH window
costs no more than before.

The workflow scan transferred every sub-agent log of every live session in full on each status-bar
pass, and a workflow agent's log twice. In a busy Remote-SSH project that was 47MB a pass and about
five of the seven seconds each pass took. A log is now read once and its result kept while its size and
modification time stay the same, which a finished agent's log always does. A sub-agent that has just
ended on a text reply is still re-read until it has been quiet for the four seconds that mark it done,
so its chime is not lost. The results were compared against the previous build on 20 local
conversations with 238 agents and came out identical. Opening the workflow tab in a new window also
used to wait out that window's first full read, 29 seconds in the same project; it now shows the list
from the last window meanwhile, under a "Last list · reading again…" line. The badges, the session menu
and the chime never use that saved list.

With codex-rescue 1.17.3 or later, the Codex progress tab also lists runs that this window's Claude
conversations started in another folder, such as another repository or a folder outside any
repository. The plugin records which conversation started each run and where, under
`~/.claude/codex_rescue/runs/` on the machine it ran on, and the tab reads that record on the machine
the window points at. A conversation counts as this window's when it belongs to the window's project
and was active within `hideAfter`, including ones hidden from the status bar, cleared or replaced by a
newer one; runs another conversation started elsewhere stay out. Such a card carries the folder chip
other working trees' cards have, chimes when it finishes, is always listed in full, and goes to that
folder's own trash. The trash now also takes the plugin's new launch and watch files with a run
(`_launch.out`, `_launch.err`, `_launch.exit`, `_reported` and their per-turn copies).

The settings panel has a new Codex — Run History Retention section. It is not a VS Code setting: it
edits the codex-rescue plugin's own retention file, `~/.claude/codex_rescue/settings.json`, on the
machine the window points at, because the plugin does the cleaning and also runs without VS Code.
From plugin 1.17.3 that file keeps work folders for 1 day and run records for 7 by default, and the
run-record period also covers Codex's own session logs of the conversations codex_rescue started on
the live-steering route, which the plugin removes with Codex's official delete command. 0 turns a cleanup off. A broken file is
reported and left as it is until you change a value, and the section notes that `CR_KEEP_DAYS`, when
set where Codex runs, replaces both periods.

With plugin 1.17.3 or later, the Codex progress tab shows under its toolbar how much the project's
codex_rescue records take up, as measured at the last run: work folders, run records, the trash and
the Codex conversations. Clean up beside it removes the ones you tick, whatever their age. It asks once
more, then runs the plugin's cleanup command in a terminal opened in the project. Runs still in
progress, and runs whose result Claude has not picked up yet, keep their files. It only runs a cleanup
program the plugin recorded under `~/.claude` for that project, and refuses a record copied from
another folder.

The codex-rescue plugin moved to 1.17.2 on 2026-09-30. Before a run it now asks three things at once:
the model, the reasoning effort and how deep Codex should dig. The model and the effort start from
your own Codex setting, which is always the first and recommended choice; the other choices are picked
by the descriptions Codex gives them, and `ultra` is offered only if you type it. Claude recommends a
depth (shallow, normal or deep) from the task, and the depth goes into the request as a short
instruction to Codex; the old "narrow the investigation" choice became "shallow". Limits no longer
lower the recommendation. When the combination about to run once used more than the day's share, the
question opens with a warning and the choice stays yours. Reruns and ping-pong ask only the model and
the effort. Three spots in the plugin's scripts that failed on a stock Mac were fixed: an empty list
under bash 3.2, a checksum tool macOS doesn't have, and GNU-style `sed -i`. They were checked with the
bash and sed versions macOS ships, not on a Mac itself.

The repository's plugin marketplace (`comonetso`) has a fourth plugin, `android_check` (0.1.0). It lets
Claude Code tap a real Android device or emulator by element name, capture the screen at the same
moment, read that moment's logcat for the app alone (errors, frame-skip warnings, and whether the
touch reached the app), measure the response time, and re-run the app after a fix: hot reload for a
Flutter app, a Gradle reinstall for a native one. Multi-step flows can go to the ARTEMIS MCP. Like the
others it is a separate install, not part of the extension; setup is in `skills/android_check/README.md`.
The auto-update notice now recognises it as well, so it also appears when android_check is the only
plugin from the marketplace on that machine.

Conversations started from Paseo, a desktop and mobile front end for Claude Code and Codex, no longer
get the completion, question, warning and danger sounds twice. Where this repository's Paseo plugin
`claude-state-bar` is installed and enabled, it plays those four inside the Paseo app, and the
extension now skips them for Paseo's conversations. It tells them apart by the session ids in Paseo's
records under `~/.paseo/agents/`, read on the machine the window points at and only when a sound is
due. The workflow sound is unchanged: the extension still plays it for Paseo's conversations, so with
the plugin installed it can sound in both. Without Paseo or the plugin nothing changes.

The sound gain settings now say 50–300%, which is what has always been applied: the settings and the
README offered up to 5000%, but any value above 300 was played at 300. Nothing sounds different. The
README also named `Ring01.wav` and `Ring02.wav` as the default warning and danger sounds; the defaults
are `Windows Notify.wav` and `Windows Critical Stop.wav`, as they have been.

A workflow agent whose instructions quoted Claude Code's interruption marker, `[Request interrupted by
user]`, was shown as stopped from its first second, because the marker was looked for anywhere in the
agent's messages, its first prompt included. Only a text block that begins with the marker counts now,
which is the form Claude Code writes when an agent is actually interrupted.

Trashing a Codex run or chat again could destroy files for good. A restore that finds a name already
taken leaves that file in the trash, and pressing 🗑 on the card afterwards cleared the run's trash
entry before moving the new files in, so the file the restore had kept was deleted. The trash entry is
now left alone when it still holds files: nothing is moved, and a notice asks you to restore or delete
that entry first. An entry holding only its record file is replaced as before.

Two plugins were updated on 2026-10-14 (codex-rescue 1.17.3, browser-check 0.1.5). codex_rescue used
to run Codex inside one of Claude's own background commands, which Claude ends after 30 minutes by
default and 2 hours at most, and which a window reload ends too, so a long run went down with its
command; one was cut off exactly at the 2-hour mark. Every run except ping-pong now starts detached
from Claude's command and is followed by a separate watch command, so the time limit and a reload end
only the watcher. The watcher stops by itself after 110 minutes and Claude starts it again; the run is
never started twice. A new session-start hook tells Claude, after a reload, a resumed conversation or a
compaction, which runs of that conversation it has not received the result of yet, so it can watch them
again; with nothing to pick up it prints nothing. A Codex turn that started sub-agents could be taken as
finished when a sub-agent's turn ended, cutting the answer short; only the main turn's own
notifications end it now. A run stopped by a signal records which signal, how long it had run and
whether that falls within 15 seconds of Claude's 30-minute or 2-hour limit, and keeps Codex's stderr,
which used to be deleted with the run's temporary folder. The release is also the plugin side of the
Codex tab changes described above: the retention file, the cleanup of the Codex conversations
codex_rescue started, the usage figures behind Clean up, the record of which conversation started each
run, the running token count and batch names.

browser_check's direct CDP connection (transport C) was documented as stalling whenever the PC's Aside
window was covered. Measured again on Windows, it stalls only once every Aside window is covered, and an
Aside started with `--disable-backgrounding-occluded-windows` and
`--disable-features=CalculateNativeWinOcclusion` keeps capturing even then. A minimized window stopped
it with or without those two; `--enable-features=CDPScreenshotNewSurface`, Chromium's screenshot path
that copies a fresh surface instead of waiting for the next presented frame, let captures and real
clicks and key presses through while minimized in a test browser. A new `launch-flags` command (Windows
only) checks whether the running Aside has all three flags; `--apply` adds them to the Aside shortcuts after saving their old
arguments, and `--undo` puts those back. It never restarts Aside, so the flags take effect once Aside is
fully closed and started again from a shortcut, and Claude runs `--apply` only with the user's OK.
Aside's own Start-menu shortcuts can't be written by the user and are reported as failed; a shortcut
pinned to the taskbar or made by the user takes the flags. `doctor` and `setup` print a one-line warning
when the running Aside lacks them.

codex-rescue moved to 1.18.0 on 2026-10-20. A request could ask Codex to measure something by sending
a test request to a staging server, but the plugin's own prompt said the network was read-only and Codex
followed the plugin. A new setting, `CR_NET_POST="host[,host:port]"`, allows write requests (POST, PUT and
the like) to exactly those hosts and nowhere else; an entry without a port covers only the default HTTP
and HTTPS ports. Without it, every prompt and every argument handed to Codex is byte for byte what 1.17.3
sent, apart from one added line asking Codex not to leave or send personal data such as phone numbers,
names or addresses. With it, the run report and the pre-run question show the allowed hosts, and only the
read-only clause of each mode's network rule is replaced, so the rest of the instructions stays as it was.
Every run report now opens with a POST audit. It reads the commands of that turn and the scripts on the
run's workbench, parses curl, wget and the PowerShell web cmdlets with their real option syntax, and
flags in red any write request to a host off the list or one whose target it cannot pin down. It is a
static check and says so on every report: an address assembled in variables, a call inside an SDK or a
host read from another file can slip past it, and a count is a count of traces, not of requests sent. A
CONSULT follow-up can be a measurement turn: `net: yes` in the follow-up file, confirmed with
`CR_ALLOW_NET=1` on every turn, lets Codex write on its workbench and to a measurement log while the
response document stays the script's to write, and any change outside those two is reported. The release
also carries the fix for a run that died when another run removed a folder it was scanning, leaving its
progress card stuck.

browser-check moved to 0.2.0 on 2026-10-21 and now works in ego lite instead of Aside. ego lite is a
Chromium browser kept on the user's PC for agents: the user signs in to the sites there once, and each
check opens them signed in, in a task space of its own that never touches the user's tabs. ego opens no
network port and refuses an elevated caller, and an administrator's ssh session on Windows is always
elevated, so a server reaches it through a small relay that runs in the user's own logon session on the
PC and listens on localhost only (`browser-check relay install` adds it to Task Scheduler). ego refuses an
ordinary screenshot while its window is minimized, so captures fall back to screencast frames, which keep
coming then; when every ego window was closed with X, ego is started again and its window minimized at
once. The write guard now works inside the page, because browser-level request interception deadlocks in
ego, and on a logged-in site it also stops the token refresh unless that path is allowed. The Aside
transports, the tunnel, tab borrowing and the `launch-flags` command are gone; a tab the user has open in
Aside is now for the assistant inside Aside. An old config is reported, and `setup --migrate` rewrites it
with its site rules kept.

The plugin is also much easier to call. In earlier session records agents read the plugin's own source
152 times looking for function names, typed paths with a version number in them, and failed twelve times
because the Bash tool has no `CLAUDE_PLUGIN_DATA`. The plugin now puts a `browser-check` command on the
Bash tool's path that finds its own folder and data folder. `browser-check look <url>` opens a page, runs
the steps it is given in order (click, fill, select, press a key, wait) and returns the page text with
references to click next, a capture, console errors and failed requests, and every request other than
GET the page sent, so a click that saved or sent something shows in the result; `--width`, `--dark` and
`--full` cover mobile widths, dark mode and whole pages. `browser-check api click` answers what a function
takes, from ego's own help, and `run` takes a script from a file or from stdin. A machine that is not set
up answers "not-ready" with the next step, so there is no check to run first. Asked to check a page, a
fresh session called the skill, ran one `look` and looked at the capture: three tool calls, 28 seconds.

browser-check 0.2.1 (the same day) makes the write guard easier to keep on for a logged-in site. On such a
site the guard also refuses the POST a page sends to refresh its login, so the page falls to its login
screen. `--allow-write <path>` lets only that path through, but nothing in the result pointed to it, and an
agent kept the guard off on a real account instead. When the guard now refuses a request whose path looks
like a login or session refresh, the result's hints name it with the exact `--allow-write` to add. They also
report writes that went out with the guard off, and an allowed path that worked but is not yet in the site
rule. Refusals made before the page moved to a login page stay in the list. On Windows, an `--allow-write`
path that Git Bash rewrote into a folder under Git (`C:/Program Files/Git/api/…`) is put back; until now it
allowed nothing.

codex-rescue 1.18.1, peer-req 0.2.4, browser-check 0.2.2 and android-check 0.1.1 (2026-10-22) show up in
the skill list again. Their `SKILL.md` description sat on one unquoted line holding a colon followed by a
space and double quotes, which YAML does not allow. From 2026-10-14 the four were missing from the
skill list: Claude Code reports `Failed to parse YAML frontmatter` for such a file and loads the skill
without its name and description, so none of them could be picked or called by name. The description is now a folded block (`>-`) with
the same text, and nothing else changed.

Background tasks that ended when Claude Code restarted no longer stay "running". On restart Claude Code
reports every task the old process left behind in a single notification that names several tasks, and
only the first one was read, so the rest kept running in the background tab for good. A monitor that
expired, timed out or was stopped now ends too; it says so only as its last event, without a status.
In the workflow tab, a run resumed under the same id that has since finished no longer keeps the
cut-off agent of the earlier attempt running: an agent whose log stopped before the run's end
notification counts as stopped, while one still writing after it is left running. The same fixes are in
the Paseo plugin.

A workflow cut off when Claude restarted under it no longer reads as running for hours. The new process
does not always report the runs it lost: after a team rotation on a Paseo host it reported a background
shell but not the two workflows beside it, which stayed "running" for six hours. An agent whose log stopped
before the conversation shows a restart, and that wrote no result, now counts as stopped. A restart is read
from a "didn't finish before the previous session ended" notification for any task, or from the line the
Paseo relay types into the conversation after an account rotation, in either wording the relay has used
since personal seats joined the rotation. The other way round, a run resumed under the
same id after a restart keeps its new agents running even though a stopped notification names the run. The
rule for resumed runs above also failed for workflows until now, since their agents carried no time of
last entry.

Three statements in the documentation were wrong and are corrected. The READMEs listed a thinking
marker (💭) next to the effort level, which the extension has never shown. The Codex privacy note said
`auth.json` is never accessed; monitoring indeed never opens it, but the optional Codex auto-start reads
it to confirm a ChatGPT-plan login before firing, and the note now says so. The codex_rescue guide sent
readers to a `Codex runs (N)` menu entry that the Activity entry replaced. `LICENSE` now carries the
maintainer's copyright line above the original author's, which is kept as it was, and the credits link
to the original Claude Context Bar repository instead of a profile that no longer exists.

## [1.17.1] - 2026-09-30

Sub-agents launched with the Agent tool are now handled the same way as workflows. The orange dot
lights while one runs, and its tooltip lists each running batch by the name the workflow panel gives
it. A sub-agent the conversation reports as stopped, killed or failed now shows as stopped instead of
running for ever, unless it has written more since. 🗑 on a finished batch moves it to the workflow
trash, where it can be restored or deleted for good; it used to ask, then delete the finished agents'
logs outright.

The status-bar dots now have their own colours for dark, light and high-contrast themes, so they
stand out on every default theme, and each can be changed in `workbench.colorCustomizations`
(`claudeContextBar.workflowDot`, `claudeContextBar.backgroundDot`, `claudeContextBar.codexDot`).

The standalone Codex usage item no longer looks like a warning: below 70% its text has the same
resting colour as a session item, and its glyph the light blue of a Codex session.

A workflow whose end notice arrived while Claude was answering could stay listed as running in the
workflow panel. That kind of notice is now read too.

A background command that Claude stopped with TaskStop stayed listed as running in the background-task
panel, and kept the grey status-bar dot lit, because Claude Code sends no end notice for a stopped task.
The stop itself is now read: a successful TaskStop ends the task at that moment and shows it as completed,
without the finish chime (it is mostly a dev server Claude stops to start again); a failed one changes
nothing.

An ordinary command that Claude Code moved to the background after its time limit was shown as finished
at that moment, under the long-running commands, though it went on running. It now moves to the
background group, keeps its start time, and ends like any background task.

A running agent's time in the workflow panel stood still while the agent waited on a command or was
thinking, because it was measured to the agent's last log entry. It now counts from the agent's start
to now and ticks every second. Finished agents still show how long they took.

In the Codex panel, a run with follow-ups was timed by its last turn only: the card clock restarted with
every follow-up, so a six-turn run that took 43 minutes showed 1:20. The card clock now runs from the
first turn to the end of the last, with Codex's own working time beside it, and each turn header shows
when that turn started and how long it took. Single-turn cards are unchanged. A follow-up card also
shows how many turns it took, in a chip beside its mode, so it reads with the card folded.

The Codex panels now also list runs and conversations from the other working trees of the open
repository. codex_rescue writes its records under the tree it ran in, so a run started in a
`git worktree` never showed in a window opened on the main folder, and the other way round. A card from
a tree other than the window's own carries a `⎇` chip with that tree's folder name. The status-bar
Codex dot and the finish chime follow those runs too.

In a Remote-SSH window the session menu could take 16–21 seconds to appear, most of all right after the
window started, and the workflow panel could be slow to open. The menu and the workflow, background-task
and both Codex panels now open at once with what is already known and fill in as the reads finish: a
count not read yet shows as `checking…`, and a panel shows `Loading…` until its first list arrives.
Separately, each refresh used to re-read every Claude conversation touched in the last 24 hours, so a
window kept open while sessions were started and closed moved more on every refresh (roughly
70–220 MB a minute measured over SSH). A conversation whose size and modification time have not
changed is now read once.

The API-rate conversion in Claude Status priced several models wrongly. Opus 5.5 was charged at
$5/$25 instead of $4/$20 with $0.20 cache reads, Opus 4 and 4.1 at a third of their $15/$75, and
Fable 5 and Mythos 5 cache reads at the $0.25 that applies only from 5.1 (they are $1); Sonnet 4 and
4.5 and Haiku 3.5 had no rate at all. Every cache write was charged at the 5-minute rate, 1.25× input,
though Claude Code writes nearly all of them to the 1-hour cache, which costs 2×. Rates now come from
the official price list model by model, a session prices each cache write by the cache its log records,
and the Stats tab, whose totals don't record it, uses the 1-hour rate. A model that isn't on the list,
such as one released later, now shows as unpriced instead of borrowing an older model's rate. Most
totals go up; those for Opus 5.5 go down.

The repository's plugin marketplace (`comonetso`) has a third plugin, `browser_check`. It lets
Claude Code open the user's real browser (Aside) from a server or the PC and check the screen, console,
network, CSS, responsive layout, accessibility and performance itself, behind a policy layer. Like the
other two it is a separate install, not part of the extension; setup is in
`skills/browser_check/README.md`. The auto-update notice now recognises it as well, so it also appears
when browser_check is the only plugin from the marketplace on that machine.

The three plugins were updated on 2026-09-29 (codex-rescue 1.17.1, peer-req 0.2.3, browser-check
0.1.4). Their instructions to Claude, and the script output only Claude reads, are now in English;
Claude still answers in the user's language, and the text people read stays as it was: conversation
records, response headings, request templates, the first line of a peer message. codex_rescue's
instructions were split into a short core and per-mode reference files that Claude reads only when it
needs them, so invoking it loads far less, about 21k tokens for a consultation and 5.6k for help, down
from about 76k. peer_req's message header was reworded (header version 2); an older install still
accepts it. Instructions that described things the scripts don't do were corrected on the way.

## [1.17.0] - 2026-09-22

A background task panel lists, for the sessions on the status bar, the commands and monitors Claude
Code runs in the background, and in a second group the ordinary commands that ran for more than
2 minutes. A running task shows its command and output; finished ones fold away, the latest 10 per
group, and a completed background task plays the workflow sound. Open it from the session menu or
with `claudeStateBar: Show Claude Background Tasks`.

Dots at the front of the status bar show what is still running behind the conversation: orange for
a workflow, grey for a background task, blue for a Codex run. Hover one to see what is running, and
click it to open that panel.

The workflow panel lists a run's agents in the order they were started, as the phone's
remote-control view does, instead of a shuffled order, and keeps their names and phases even when the
run's script can't be found.

## [1.16.9] - 2026-09-22

The workflow panel could lose a run's name, description, phases and agent names — showing the run
id and "Agent 1, Agent 2…" instead — while the remote-control view on the phone still showed them.
Two things caused it. A session that changed its working directory before launching a workflow (a
`cd gateway`, say) has the workflow's script saved under that folder's project directory, apart
from the agent logs, and the panel only looked beside the logs; it now also looks for the same
session under the other project directories. And since Claude Code 2.1.278 every workflow agent's
prompt arrives wrapped in a harness notice, and some runs first hand each agent a copy of the user's
request that started them, the same for all of them, so the panel could no longer tell the agents
apart or match them to the script. It now reads the task past that wrapping, as before.

The status bar now shows the weekly limit next to the 5-hour one, without a countdown:
`2% (4h 49m) - 24%` in compact mode, `Session 2% (in 4h 49m) · Weekly 24%` otherwise. It used to
appear only in the tooltip, or on the standalone item shown when no session is open. Codex follows
the same pattern on accounts with a 5-hour limit; a weekly-only account keeps showing its weekly
figure with the countdown, as before.

## [1.16.8] - 2026-09-19

The workflow panel now works like the Codex progress panel. It used to show the workflows of one
session — the one you clicked in the menu — so anything from an earlier conversation was gone. It
now lists every session of the project, newest first, up to the same 20 cards the Codex panel
shows, and it can be opened from the command palette (`claudeStateBar: Show Claude Workflows`) as
well as the menu. Cards start folded, show the start date as well as the time, and finished ones go
into a single "N finished" row that starts folded and names any that were stopped; one you watched
while it ran stays outside until you close the panel. Opening an agent now shows what it did as
rows — commands, file reads, edits, searches, what it said — each marked done or failed with how
long it took, with runs of successful ones folded into a line and failures left in view, and its
final report last. Those rows are read only when you open the agent. Phases are drawn like a Codex
turn header, start open, and are no longer remembered after the panel closes. 🗑 appears on
finished cards only, and the trash covers the whole project. An agent left marked as running in a
session idle past `hideAfter` is shown as stopped.

The Codex progress panel folds its finished runs the same way: one row, closed when the panel
opens, with failures and stops named on it, and a run you watched finish stays in view.

The codex_rescue plugin's cleanup no longer touches `.scratch/` while another run in the same
project is alive (a heartbeat within the last 30 seconds, the Codex panel's own "no response"
threshold, or an open ping-pong lock). `.scratch/` is shared between runs, so the older files a live
run was still using could be deleted from under it. The plugin version moves to 1.16.8.

The question codex_rescue asks before each run now recommends a model and reasoning effort instead of
offering the current setting first. Claude judges how hard the task is, picks the combination whose
Codex description fits, and lowers it a step (or narrows the investigation) when that combination has
used more in a single run than the limits allow: what is left of the 5-hour window on plans that have
one, and the weekly headroom divided by the days until reset. Which of these applies is decided by the
limits the account actually has rather than the plan's name. The lookup script now counts past usage
per turn and per combination, shows the task name, duration and tool calls of recent runs, and prints
Codex's own descriptions of each model and effort level.

## [1.16.7] - 2026-09-19

The `codex_rescue` plugin now cleans up its own old records. Nothing did this unless you had turned
on the extension's automatic cleanup, which was off by default and only ran while VS Code was open,
so records piled up — one project on a server had reached 211 MB. Each time the skill runs, it now
removes from that project the app-server transcript of runs that finished successfully (the largest
file a run writes, often several MB, and read only when the run finishes) and anything in `.log/`
and `.scratch/` last touched more than 7 days ago. Request/response documents, the trash and a run
still holding its lock are left alone. `CR_KEEP_DAYS` changes the 7 days, and `0` turns cleanup
off. The plugin version moves to 1.16.7.

The same pass catches files nothing could remove before. Deleting a run from the panel before
1.15.2 left its app-server transcript behind in `.log/`, and because the extension finds runs by
their event file, those leftovers never showed up anywhere again.

The extension's `codexRunAutoCleanup`, `codexRunRetentionDays` and `codexRunDeleteDocs` settings
are removed, along with their rows in the settings panel, so cleanup lives in one place and does
not depend on VS Code. The 🗑 button and the trash are unchanged.

## [1.16.6] - 2026-09-19

The repository's plugin marketplace (`comonetso`) has a second plugin, `peer_req`. It lets open
Claude Code sessions ask and notify each other directly — two repositories on the same PC, a PC and
a server, or two servers — with a request ID, an acknowledgement and a record on both sides. It
needs Remote Control on in every session involved. Like codex_rescue it is a separate install, not
part of the extension; setup is in `skills/peer_req/README.md`.

The auto-update notice from 1.16.5 now covers it. It used to appear only when codex_rescue was
installed; it now appears when either plugin is, and names the ones it found. The switch is per
marketplace, so turning it on keeps both plugins current.

## [1.16.5] - 2026-09-17

The extension can now turn on auto-update for the `codex_rescue` plugin. Claude Code leaves
auto-update off for marketplaces outside Anthropic's own, so the plugin never updated unless you
changed a setting yourself. When a window opens, the extension checks the machine it points at:
this PC in a local window, the server in a Remote-SSH window. If the plugin is installed there and
auto-update is off, a notice offers **Turn on**. It backs up that machine's
`~/.claude/settings.json`, adds `"autoUpdate": true` to the `comonetso` marketplace entry (creating
the entry if it is missing), and reads the file back; if that check fails, the backup is put back.
A settings file that isn't plain JSON is left alone. **Don't show again here** is remembered per
machine, and while auto-update stays off the session menu's Codex section has an entry that does
the same thing. The change takes effect when Claude Code restarts.

## [1.16.4] - 2026-09-17

Codex conversations started by the `codex_rescue` skill now have names. Every run used to open with
the same prompt ("read the request file below…"), and the Codex app and `codex resume` show an
unnamed conversation by its first prompt, so the list filled with identical lines. Each new
conversation is now named `rescue · <mode> · <subject>`, where the mode is 분석 (consult), 수정 (edit),
리뷰 (review) or 핑퐁 (chat) and the subject comes from the request. Follow-up turns keep the name
of their first turn, and conversations from earlier runs are left as they are. If naming fails,
the run goes on and the reason is logged.

The installation guide and READMEs now explain how to let the plugin update itself: marketplaces
outside Anthropic's own have auto-update off by default, and you can turn it on for `comonetso`
once. The plugin version moves to 1.16.4.

## [1.16.3] - 2026-09-17

The session menu has a **Refresh now** item, directly below Settings. It re-reads Claude and Codex
usage at once. The settings panel's Refresh now button used to re-read Claude only, and now does the
same as the menu item. Codex normally reuses a reading another VS Code window has taken within the
refresh interval, so pressing Refresh left the Codex figure unchanged. A manual refresh now asks
Codex directly. With a fresh number one click away, a long refresh interval no longer costs you
anything.

The `codex_rescue` skill no longer mistakes a Pro Lite account's weekly limit for a 5-hour one.
Before each run the skill checks the account's limits, and that check read them by position, the
same mistake 1.16.1 fixed in the extension. On Pro Lite it reported the weekly usage as
"5-hour limit 1%" and showed no weekly figure. It now tells the limits apart by length. For an account
with no 5-hour window it says that no 5-hour cap applies, and its past usage per run is then measured against
the weekly window, counting only runs made on the same plan. The plugin version moves to 1.16.3.

## [1.16.2] - 2026-09-17

The README now points to claudeState, a small Windows widget that shows your Claude and Codex limits
next to the taskbar, even with VS Code closed. It only shows limits; everything else stays in this
extension.

1.16.1 never reached the Marketplace or Open VSX: both services failed during publishing (a
timeout and a 503). This release carries its changes, listed below.

## [1.16.1] - 2026-09-17

Codex usage now tells its limits apart by how long each window is, not by where it sits in the
account data. A Plus account sends the 5-hour window first and the weekly one second, but a Pro Lite
account sends only the weekly window, in the first place. The extension took that for a 5-hour
limit: the tooltip called the weekly figure "5-hour limit", the Telegram message showed the weekly
usage as `?`, and switching plans set off a false "Codex session reset" alert and an auto-start run.
A 300-minute window is now the 5-hour limit and a 10080-minute one the weekly limit. An account
with no 300-minute window shows only the weekly figure and gets no Codex reset alert or auto-start.

The `codex_rescue` skill copy in this repository caught up with the skill: follow-up questions now
accept interruptions as well, by resuming the same conversation in a new turn. Ping-pong still does
not. The plugin version moves to 1.16.1 with the extension, so `claude plugin update` picks this up.

## [1.16.0] - 2026-09-16

The `codex_rescue` skill can now be installed as a Claude Code plugin, and that is the recommended
way from here on: run `/plugin marketplace add comonetso/claudeStateBar`, then
`/plugin install codex-rescue@comonetso`. A plugin install can be updated with
`claude plugin update`; a copy placed in `~/.claude/skills/codex_rescue/` never updates by itself.
You still call the skill the same way, by asking in plain language or with `/codex_rescue`.

The extension recognizes the plugin install. Before this version, the Codex panels and menu items
appeared only when the skill sat in `~/.claude/skills/codex_rescue/`, so they would have stayed
hidden for a plugin install.

If only that old copy is there, each new window now shows a notice recommending the switch, until
you choose "Don't show again". An old copy you leave in place keeps working. The skill gives the
same recommendation in the chat, once per conversation.

If the plugin is installed and the old copy is still there too, the copy is no longer needed, and
the notice offers to delete it. The "Delete old copy" button moves the folder to the trash; restart
Claude Code afterwards. The extension offers this only when the plugin is present, and it never
installs the plugin for you.

The setup message for people without the skill now gives the plugin commands, and the guide's
install section leads with the plugin. The manual file list is still there, marked as not
recommended, and now also fetches `.claude-plugin/plugin.json`.

## [1.15.2] - 2026-09-16

Deleting a Codex run, sending it to the trash, or letting automatic cleanup remove it now takes
everything the run wrote. Three kinds of file used to stay behind: the app-server transcript and the
list of messages Claude cut in with, both written by runs that accept interruptions, and the record
of what each follow-up turn of a fix changed. The transcript is the largest file a run writes —
between 0.3 and 3 MB in the runs measured — so each delete could leave megabytes on disk. None of
these files showed in the panel, which is why the leftovers went unnoticed.

## [1.15.1] - 2026-09-16

Workflows that had stopped — because the session ended while they ran, or because they were
killed or failed — kept showing as running in the workflow panel, and so did an agent that
failed. They now show as stopped, going by the notice Claude Code leaves in the conversation and
the failure it records for the agent.

Status-bar refreshes could pile up on top of each other; they now run one at a time. The session
menu also no longer scans the disk for workflows and Codex runs before opening — it uses what the
latest refresh found, so those counts can trail by one refresh.

The output log no longer writes a line for every project folder and conversation file on each
refresh; a window left open for a day could collect tens of megabytes of it. In its place is one
line a minute with refresh timings, to help track down a slow session menu in Remote-SSH windows.

The copy of the `codex_rescue` skill in this repository, and its guide, caught up with the skill.
Reviews and fixes can now be interrupted while they run, not only consultations; a review is written
up as a request and can be followed up; the skill asks once before each run, showing the Codex model,
reasoning effort and remaining limit; and a run cut off partway keeps what it had written, marked as
partial. The install instructions now fetch two more files, and a review refuses to start without
one of them. The guide also no longer describes the follow-up display problems fixed in 1.14.0 as
open. The extension itself needed no change for any of this.

## [1.15.0] - 2026-09-08

> **What a session is costing you, while it is still running.**
> Time spent, lines changed, tokens used and what they would cost at API rates, in a panel beside
> your code.

`Claude Status`, in the session menu just above Settings, opens a panel with two tabs. **Usage**
starts with a card for each live conversation: how long it has run, how much of that went into
actual work, lines changed, requests made, and tokens used — with what those tokens would have cost
at Anthropic's published API rates. It is an estimate, not your bill.

Below that is the plan itself, the 5-hour window and the weekly caps with the time each one resets,
and then what has been eating them over the last day: how much of your usage happened in long
contexts, and which skills it went to.

**Stats** is the lifetime view: an activity heatmap, total tokens and what they convert to, session
count, longest session, active days and streaks, and each model's share.

### Workflows

A workflow card used to be one flat list of agents. Agents are now grouped under the phase they ran
in, each group counting how many of its agents have completed, and every row shows the model that ran
it and the tokens it used. Click a phase to fold it; phases with no running agents start folded, and what
you fold is remembered after the panel is closed. Where a workflow script named its agents, those
names are used instead of a guess from the prompt. Elapsed times read in Korean when the panel is in Korean.

### Codex runs

Each run card now shows the model and reasoning effort Codex actually ran with, next to the stamp
and thread id. After a follow-up, it shows the latest turn's.

### Fixes

- Opus 5 sessions could show a context percentage up to five times too high. Some older Sonnet
  models were held to the wrong limit too.
- Model names came out wrong in a few places: a version could go missing, a release date could
  appear in its place, and an internal placeholder id reached the status bar as-is.

## [1.14.1] - 2026-08-27

Documentation only. The 1.14.0 notes had grown into a development diary — how each problem was
found, what the measurements said, which function changed. None of that is what you need in order
to use the extension, so the entry below has been rewritten around what actually changed for you.
The READMEs got the same treatment.

## [1.14.0] - 2026-08-27

> **You can cut in while Codex is still working.**
> A consultation used to be a throw and a wait: you sent the request, Codex went away for several
> minutes, and if it started down the wrong path there was nothing to do but watch it finish.

Say something while a consultation is running and it reaches Codex mid-task. Codex keeps what it
was doing and folds your point in rather than starting over. The panel shows those interruptions
inline, marked with a **Claude** chip so they are not mistaken for the notices the CLI prints on
its own. Cutting in needs Node 20 or newer; the skill handles the setup, and if the runtime can't
support it you are told before the run starts rather than after.

### Follow-up turns are readable

Asking Codex a second question keeps both turns in one card. Until now the second turn's activities
quietly overwrote the first's — twenty activities came out as twelve, and a row that had been a
file change could come back as a command. Each turn now keeps its own activities, with a header
where one turn ends and the next begins. Click a header to fold that turn away.

Each turn also carries its own documents: the request that opened it and the result it produced sit
under that turn's header, so a three-turn consultation no longer leaves you guessing which result
belongs to which question. Single-turn runs look exactly as they did before.

### Codex 5-hour resets

Codex's 5-hour window anchors to your first request rather than cycling on a schedule, so a window
that closed while you were away used to stay closed until you next ran Codex. It now gets what the
Claude side has had for a while, with a setting for each half so that running only one of the two
CLIs never forces the other's behaviour on you:

- `claudeState.codexTelegramNotifyOnReset` (on) — a Telegram alert when the window resets
- `claudeState.codexAutoStartBlockOnReset` (off) — opens the next window for you

Accounts without a 5-hour limit are left out of both, and their status bar leads with the weekly
figure instead of leaving a blank. Before firing, the extension confirms the login is a plan login
rather than an API key, so auto-start can never quietly spend API credit.

### Fixes

- Reset alerts no longer fire on a window that is still running. Usage sitting at 0% was being read
  as "finished", but a window nobody is using also reads 0%.
- Auto-start no longer switches itself off when it can't read the Codex login file. Only an actual
  API key disables it now.
- A window left closed with nothing to trigger on now reopens on its own after ten minutes, and
  keeps trying while it stays shut. No alert is sent for that — it isn't a reset.
- Deleting a run from the panel removes the whole run. Documents from other turns used to be left
  behind.
- The usage limits in the tooltip were labelled backwards: the 5-hour figure was shown as weekly
  and the weekly one as 5-hour. The numbers were right, the names were swapped.
- Reset alerts are shorter, and say how long the weekly window has left rather than giving a date.
- The context tooltip reads more clearly.
- A quoting bug was emptying part of the request sent to Codex, including the list of things it is
  told never to include.

## [1.13.0] - 2026-08-23

> **The chat panel keeps one turn open at a time.**
> Folding turns arrived in 1.12.0 as something you did by hand. In actual use that was the wrong
> default: every turn stayed open, so a conversation a few exchanges long meant scrolling past
> answers already read to reach the one that just landed.

So the panel now decides which turn is the current one, and folds the rest down to the first line
of their question. Which turn that is depends on why you are looking at the conversation, and the
two cases pull in opposite directions.

Opening the panel, or opening a conversation you have not looked at this session, opens its
**first** turn — a past conversation is read from the top. A turn arriving in a conversation you
are already watching opens that **last** turn instead. Anything you opened or folded yourself is
left alone from then on, so reading an older turn while an answer lands elsewhere no longer costs
you your place.

Opening the panel also no longer jumps to the bottom. That was reasonable when everything was
expanded; with the first turn open it would have pointed you away from the turn just opened.
Following new answers down is unchanged.

## [1.12.0] - 2026-08-22

> **The chat panel shows the question before the answer arrives.**
> A ping-pong turn takes seven to thirteen seconds. Until now the panel showed nothing at all during
> that window — the line Claude threw appeared only once Codex had answered, so the panel sat there
> looking stuck on the one occasion you were actually watching it.

The reason was in the plumbing, not the panel. `send.sh` writes a turn to the conversation document
only after it has the answer in hand, and the panel reads that document. So the fix went into the
marker the script already drops before calling Codex: it now carries the question itself, along with
the conversation's stamp and slug. The panel reads that and draws a **waiting for an answer** turn
straight away. The document is still left alone until the answer is real — a failed turn should not
leave half a turn in the record.

This also covers the case that looked worst: the very first turn of a conversation, where no document
existed yet and the panel had nothing at all to show. That now gets a card too.

### Following the conversation, and folding it

The panel never touched the scroll position, so a long exchange simply ran off the bottom. It now
follows new turns down **when you are already at the bottom**. If you have scrolled up to reread
something it leaves the page where it is and raises a **New reply ↓** button instead — losing your
place is worse than missing a notification.

Turns fold. Click a turn's number line and it collapses to one line that keeps the first line of the
question, so a conversation with several long answers can be skimmed like a table of contents.
Everything starts expanded; folding is something you reach for, not a state to undo.

### Requires the updated `codex_rescue` skill

The waiting turn is drawn from the marker, so it needs the `send.sh` that writes the question into
it. An older skill will simply behave as before — the panel stays blank during a turn. Nothing breaks.

## [1.11.0] - 2026-08-22

> **A second Codex panel, for the conversations that are too short for the first one.**
> `codex_rescue` gained a ping-pong mode: instead of writing a request and waiting minutes, you
> throw one line at Codex and get an answer in about ten seconds. Those answers land in the Claude
> Code chat window, where a few turns quickly scatter between everything else that was said.

The new **Codex chat panel** puts one conversation back on one screen. It sits directly below the
progress panel in the status-bar menu, and appears under the same condition — the `codex_rescue`
skill installed on this machine.

One conversation is one card, newest expanded, because re-reading almost always means the exchange
that just happened. Claude's lines are orange and Codex's are blue, matching the provider glyphs in
the status bar, so who spoke reads as colour before it reads as a label.

Two things the panel deliberately shows rather than hides. **Breaks** — where a run died and the
thread was discarded, or where a new conversation replaced the old one — because otherwise there is
no way to tell why the context suddenly changed halfway down. And the **machine a conversation
started on**: these documents travel through git, but Codex sessions do not, so a conversation
begun on another PC cannot be continued here.

While a turn is in flight the card shows **talking**. That lasts seven to thirteen seconds, which is
brief but is also the only window in which the panel would look frozen.

Ping-pong turns never appear in the progress panel. That one exists to watch work that takes
minutes; ten-second exchanges accumulating there would only get in the way.

### The chat trash is a separate can

It uses its own directory rather than sharing the progress panel's. Neither panel can list or
destroy the other's items, and a conversation and a run may carry the same stamp without colliding.

Deleting from a card goes to the trash with no prompt — it is reversible, so a question there only
stands between you and something you can undo. The confirmation is at **delete-for-good** and
**empty**, the one point of no return. There is no automatic cleanup: run logs are bulk and worth
reclaiming, but a conversation is the record itself, and age is not a reason to destroy it.

### The status-bar menu is one line per item again

Every entry had grown a second line of explanatory text, and with workflows, Codex runs and the
cleanup entry all carrying one, the menu had become something to read rather than something to pick
from. The second lines are gone. Where an entry needed its detail to make sense, it moved into the
label — "View workflows" is now "Workflow panel", so it says what it opens without a caption
underneath. The stale-item entry keeps one short note that it reloads the window, since a window
reloading unannounced is worth a warning.

## [1.10.1] - 2026-08-21

> **The "documents too?" question moved to the end.** 1.10.0 asked it on the way into the trash,
> where it protected nothing — whatever you chose, you could take it back. It now asks at the
> point of no return instead.

Clicking 🗑 on a card takes the whole run — raw logs and the request/response documents together —
straight to the trash. No question, no confirmation dialog. The workflow panel behaves the same way.

Deleting an item out of the trash, or emptying it, is where you now choose: **logs only**, or
**logs and documents**. Keeping the documents leaves them sitting in the trash on their own, with
no run behind them, and the list says so — a row reads `logs + documents`, `logs only` or
`documents only` depending on what is actually left. That orphan is the point: the logs are bulk,
while the documents are the record of what was asked and answered.

When there is nothing to choose between it stops offering a choice, which is what made the old
version feel like it was asking twice. With only documents left the dialog says so plainly:
this click ends the last of that run.

How much is at stake is now visible before you click. The **Delete for good** button is red when
documents are all that remain, amber when the logs are still there to give up first, and neutral
when only logs are left. The contents label on the row is coloured to match.

### A run with documents but no log is now a card

Keeping the documents while purging the logs used to make a run vanish from the panel entirely.
The files were on disk and restoring them worked, but the list is built from event logs, so
there was nothing left to draw — and "Restore" looked like it had failed.

Those runs now appear as cards marked **documents only**. There is no activity list, because
there is no log to build one from; the card exists to open the request and response. Its mode
chip is left off rather than guessed, since the mode lived in the status file that went with the
logs — a purged `edit` run would otherwise have been labelled `READONLY`.

This also covers a case that never worked: `docs/codex_rescue/` documents committed by someone
else and pulled in through git. There were no logs on your machine, so the panel showed nothing.
Now they are listed.

Automatic cleanup is unchanged, and `claudeContextBar.codexRunDeleteDocs` still governs whether it
takes documents along. Manual deletion always does, but only as far as the trash.

## [1.10.0] - 2026-08-21

> **Deleting a run or a workflow no longer destroys it.** Both panels now delete into a trash you
> can open and take things back out of. Until now the 🗑 button unlinked the files immediately —
> not even to the OS recycle bin — and a modal confirmation was the only thing between a misclick
> and a permanently lost record.

### The trash

Open it with 🗑 at the top of either panel. Each entry shows what it was, how much it holds, and
when you deleted it, with **Restore** and **Delete for good** beside it. Nothing leaves on a timer;
the trash keeps what you put in it until you empty it.

Deleted files move next to where they came from — `docs/codex_rescue/.trash/` for Codex runs, and
a `.trash/` inside the session's workflow directory for workflows. They are moved, not copied, so
this stays cheap on a Remote-SSH workspace: nothing crosses the wire. The Codex trash writes its
own `.gitignore`, the same way the skill does for `.log/`, so trashed documents never show up as
something to commit.

Two behaviours are worth knowing about.

- **Automatic cleanup still deletes outright.** It exists to reclaim disk, and a trash that fills
  up as fast as cleanup empties the log directory would defeat the point of running it.
- **Restoring never overwrites.** codex_rescue re-runs a dead request under the same stamp, so a
  name a trashed file wants can legitimately belong to newer work. Those files stay in the trash
  and are reported instead of replacing anything.

A run that still holds its lock is refused, as before — send.sh may be mid-write, and moving a
file out from under it would corrupt the record rather than preserve it.

### Documentation

Codex audited the READMEs and the codex_rescue guide against the actual source, and most of what
it found was real. The corrections that matter to what you'd do differently:

- The skill was described as running everything with workspace write access. Review mode doesn't —
  `codex exec review` is read-only by CLI design and doesn't even accept the flag, and the review
  document is written by the skill's own script rather than by Codex.
- The auto-cleanup settings were written without their `claudeContextBar.` prefix, so copying them
  into settings.json produced keys that do nothing.
- "Fires within seconds of the reset" was wrong for the block primer: it runs on the next
  successful plan-usage poll, which is every 5 minutes by default.
- "Nothing to install on the server" conflated two things. The extension doesn't go on the server;
  starting a run there still needs Codex CLI and the skill installed on that machine.
- The 1.9.3 expand-a-clipped-row feature was described as showing the full text. The parser keeps
  4,000 characters of a message and 600 of a command, and the raw event log is the rest.
- Size figures were presented as typical when they came from single samples, and the panel's
  20-runs-per-folder display limit wasn't documented anywhere.

## [1.9.3] - 2026-08-21

> **Rows that were cut off now open where they are.** A message wider than the panel ended in an
> ellipsis and stayed there. Reading it meant spotting a separate "show full text" line
> underneath — and rows that weren't messages didn't get one at all.

### Click the row

Any activity row whose label doesn't fit opens in place, wrapped across as many lines as it
needs. Messages and reasoning open onto the whole message. A command opens onto the form that
actually ran, shell wrapper and all, which is what you would paste to reproduce it.

Rows that already fit don't respond to the click and their cursor doesn't change. Whether a
label is cut depends on how wide the panel happens to be, so it's measured once the list is laid
out, and measured again when you resize the window or change the font size.

Only one row stays open at a time — opening a second closes the first. An expanded message runs
a paragraph or more, and two of them at once leave no list to navigate by. Command groups are
not affected; they hold rows rather than text.

The separate "show full text" line is gone.

## [1.9.2] - 2026-08-19

> **The Codex progress panel works over Remote-SSH.** Since 1.9.0 it had been telling every
> remote window there was nothing to show, while the runs it was looking for sat on the server
> the whole time.

### Remote workspaces

Open a folder over Remote-SSH, run `codex_rescue` there, and the panel lists those runs — live,
with the same activity feed and completion chime as a local run. Until now every remote window
reported "no runs recorded in this workspace" no matter how many there were.

The logs were never the problem; they were on the server all along. The extension runs on your
own machine and was reading them with Node's file calls, which have no way to reach a path that
lives on the server. It now reads them the way it already read Claude and Codex session files.
Nothing has to be installed on the server.

### What a live run costs over SSH

Reading a remote file through VS Code cannot fetch just the new bytes, so a running Codex run's
event file comes across whole each time instead of as a delta. Three things keep that in check.

- Status and the completion chime still poll every 2 seconds. They read a 220-byte status file,
  not the event log, so the chime is as prompt as it ever was.
- The activity list refreshes at most every 5 seconds on a remote workspace. Local workspaces
  are unchanged at 2 seconds.
- A finished run is read once and then cached, and the retention scan never reads event bodies
  at all.

### Opening a run's documents

The request and response links on a card open the real file on the server. They used to build a
local path, which pointed nowhere when the document lived on a remote host.

### Which project, and which day

The tab now names the project it is showing — `Codex Runs · CCB` — and the full folder path sits
under the heading. With two windows open, both tabs used to read `Codex Runs` and nothing told
you which was which. The abbreviation follows the same rule as the status bar, including any
`shortNames` overrides you have set, so a project reads the same in both places.

Cards carry the date as well. A card read `17:46:27`, which looks like this morning even when
the run was two days ago, and logs are kept for a week. It now reads `08/19 17:46` — no year,
since a week rarely spans one, and no seconds, since the elapsed time beside it is where that
detail belongs.

### Cards say what the run was about

A card was headed by its slug — `poi-cache-namespace-latency` — which is a filename fragment
rather than a sentence, and in a list of four it told you very little. The request's new
`subject` line heads the card instead, with the slug moved to the hover since that is still
what the files are named. Runs recorded before this keep showing the slug.

The subject travels in the status sidecar the panel already reads every couple of seconds, so
it costs no extra transfer, not even over SSH. It does mean the **`codex_rescue` skill has to
be updated alongside the extension** — the skill is what writes the field, and on a remote host
it is the server's copy that writes it.

### Routine tool calls fold away

An expanded run was mostly noise. In one measured run 76% of the rows were commands — greps and
file reads nobody inspects — and a research-heavy one added a dozen searches on top. Runs of
consecutive successful calls of the same kind now collapse to one line, `commands 10` or
`searches 6`, with an expand control on the row. That run went from 57 rows to 30.

**A failure never folds.** Those are the rows worth reading, and a group ends the moment one
appears, so a failed command still sits in the list at full width with its exit code.

Commands also read as commands now. Codex runs everything through a shell, so every row began
with the same 48 characters — `"C:\Program Files\PowerShell\7\pwsh.exe" -Command "` on Windows,
`/bin/bash -lc "` on Linux — which pushed the actual command off the end of the line. The
wrapper is stripped for display and kept on hover, since that is what you would need to
reproduce the call by hand.

### Renamed on the marketplace

The extension is now listed as **Claude Code & Codex Status Bar**. Searching `claude code` did
not turn it up: it ranked 347th, below extensions with three installs sitting in the top 40,
because the old name never contained the phrase people search for. Long-tail queries like
`claude token` and `codex usage` were already matching, so the tags were doing their job — the
title wasn't.

Only the display name changed. The extension id is the same, so updates and settings carry over
untouched.

## [1.9.1] - 2026-08-19

The marketplace icon now shows both tools. The extension is Claude-first and the icon said
only that, even though it has read Codex sessions for several releases. The Claude star is
still the subject; OpenAI's mark sits in the bottom-right corner as a badge.

Icon only. No code, settings or behaviour changed.

## [1.9.0] - 2026-08-19

> **Codex is no longer a black box while it works.** When Claude Code sends a problem to Codex
> for a second opinion, that run could take twenty minutes, and the only sign it was still
> alive was that Claude hadn't come back yet. A new panel shows what Codex is doing as it
> happens, and a chime tells you when it's finished.

### ⬢ Codex progress panel

Open it from the status-bar menu or `claudeStateBar: Show Codex Runs`. Each run is one card.

- **What Codex just said** is the headline of a running card — its own narration of what it's about to do next. That turned out to be far more informative than any spinner.
- Commands, searches, file changes and MCP calls are listed as they happen, colour-coded by kind, commands with their exit code.
- A plan appears as `2/5` when Codex produced one. It doesn't always, so it's shown only when present.
- **No percentage.** Codex never declares how many tool calls are left, so a progress bar would be an invented number. Elapsed time and activity count are shown instead.
- A run ends with the **workflow completion chime**, using the existing `claudeContextBar.workflowCompleteBeep` setting.

A run passes through `starting → running → finalizing → done / failed / stopped / unresponsive`. `finalizing` exists because Codex finishing its turn is not the run finishing — bookkeeping continues afterwards, and reporting "done" during that window would be wrong. A killed run settles on `unresponsive` rather than being promoted to done.

### The skill it reads is not bundled

The panel reads records left by **`codex_rescue`**, a skill for Claude Code. That skill is **not shipped inside the extension**: it runs `codex exec` with write access to your workspace, which shouldn't arrive as a side effect of installing a status-bar extension. It lives in this repository under `skills/codex_rescue/`, with a full guide in [English](docs/codex-rescue-guide.md) and [Korean](docs/codex-rescue-guide.ko.md).

Nothing changes for anyone who doesn't use it. Without the skill installed there is no panel and no menu entry — only a single command that points at the guide.

### Run records, and clearing them

The first run creates `docs/codex_rescue/` in your project. The request and response documents there are meant to be committed; the raw logs under `.log/` are not, and the skill now writes its own `.gitignore` there so they can't be committed by accident. They hold full command output and run roughly 300 KB per run.

Nothing is deleted unless you ask for it.

- The 🗑 button on a finished card removes one run, **asking each time** whether to delete its documents as well as its logs. Running cards don't have the button.
- `claudeContextBar.codexRunAutoCleanup` (off by default) clears old runs once per startup, keeping `claudeContextBar.codexRunRetentionDays` (7) days. Live or still-locked runs are never touched.
- `claudeContextBar.codexRunDeleteDocs` (off) controls whether *automatic* cleanup also removes the documents. Manual deletion ignores it and asks.

### Note

Not available over Remote-SSH: the extension runs on the local host, so it can't read a remote workspace's files.

## [1.8.3] - 2026-08-03

> **Numbers and colours now mean one thing each.** Three separate ways the status bar could be
> misread are fixed: usage running in opposite directions, colour that looked like a warning
> but wasn't, and another project's conversation quietly posing as this one's.

### Codex account usage reads the same direction as Claude's

It used to show how much was *left*, right next to a Claude figure showing how much was *used* — two adjacent numbers running opposite ways.

- Codex weekly and secondary limits now show the **consumed** percentage. A bigger number means closer to the limit, on both providers.
- Applies everywhere the figure appears: the status bar item, its tooltip, and the standalone `⬢ Codex` item shown when no session is resolved.
- Labels follow: `Remaining` → `Weekly` (`남음` → `주간한도`).
- **Heads up:** the ChatGPT usage screen still states the amount remaining. What it calls *42% remaining* now appears here as *58%*.

### Colour now means one thing: the usage threshold

**Removed: `claudeContextBar.autoColor` (per-project rainbow).** Every session item rests at your `baseColor`, and colour changes only for **idle**, **warning (50%)** and **danger (75%)**.

The palette overlapped the warning colours, so colour was unreadable in both directions: a healthy 28% session rendered in dusty rose and looked like a warning, and a genuine 78% one could be waved off as "that project's colour". Sessions are told apart by name, providers by their icon colour.

- The **Auto color** checkbox is gone from the settings panel; the colour picker is now labelled *Session text colour*.
- If you had `"claudeContextBar.autoColor"` in your settings.json, the line no longer does anything and can be deleted. VS Code will flag it as an unknown setting until you do.

### A conversation from another project is now marked

Codex lists conversations **per device, not per project**, so reopening VS Code restores whatever chat you last viewed — often one from a different repository. Its context was reported as if it belonged to the folder you have open, with only an abbreviated project name as the clue.

- When the conversation's `cwd` is not a folder open in this window, the **`⬢` glyph turns warning-coloured** and an **`↗`** follows the project name.
- The tooltip spells out the conversation's full path.
- Starting a new conversation clears the mark.

## [1.8.2] - 2026-08-02

Marketplace metadata only — **no functional change**. Identical behaviour to 1.8.1.

- Search tags reworked so the extension is findable by what it actually does — queries like `claude token usage` or `codex context usage` now match directly.
- Added to the **AI** category.

## [1.8.1] - 2026-08-01

Documentation only — no code changes. Identical behaviour to 1.8.0.

- **The 1.8.0 changelog is rewritten to be readable.** It had grown into dense paragraphs of implementation detail; it is now grouped under headings, one line per change, with internals removed.
- README feature list and "How it works" reworded to match, in both English and Korean.

## [1.8.0] - 2026-08-01

> **OpenAI Codex support.** Claude and Codex now sit side by side in the status bar with the same
> context monitoring, completion beeps, and idle behaviour. The extension is renamed to
> **Claude & Codex State Bar** — your existing install updates in place and keeps all settings.

### Added

#### ⬢ Codex sessions in the status bar

Claude and Codex are told apart by an icon prefix — **✳ Claude** / **⬢ Codex**.

- Codex sessions get everything Claude sessions get: context %, model and effort, idle dimming, `hideAfter` hiding, hide/restore, threshold colours, and the completion beep.
- Thresholds and sounds are **shared** — there is nothing Codex-specific to configure.
- Read from your local rollout logs only (`~/.codex/sessions/`). No network calls.
- The completion beep uses Codex's own `task_complete` event rather than guessing.

#### Codex account usage — the same number in every window

- Weekly limit, plan type and reset time are read live from the Codex app-server.
- **One window runs the probe; every other window reads a shared cache**, so all windows agree.
- Falls back to the newest rollout snapshot when the live reading is unavailable. Context monitoring never depends on it.

#### Codex spawned-agent completion sound

- The workflow sound fires **once**, only after every spawned agent *and* the parent turn have finished. Sequential batches can no longer beep early.

#### Remote-SSH support for Codex

- Works like Claude's: the extension runs locally and reads the remote host's files. The remote Codex home is auto-detected.
- Remote reads are skipped entirely when the file's mtime and size are unchanged. Rollouts over 32MB are skipped.

#### Three new settings

| Setting | Default |
|---|---|
| `codex.enabled` | on — a no-op when Codex isn't installed |
| `codex.home` | empty = auto-detect |
| `codex.scanDays` | 3 |

All three are editable from the settings panel.

### Changed

- **Renamed to "Claude & Codex State Bar."**
  Only the display name, README titles and description changed. The extension ID (`blueming.claude-state-bar`), every command ID, and all `claudeContextBar.*` setting keys are untouched — existing installs update in place and keep their configuration.
- **Marketplace description rewritten** around both providers; `codex` / `openai` / `chatgpt` added to search keywords.
- **Command palette entries unified under the `claudeStateBar:` prefix.** One command used a different prefix and split the palette results.

### Fixed

#### Codex account usage

- **The percentage was backwards.** The app-server reports usage *consumed*; the ChatGPT usage screen shows what's *left*. The status bar now shows **remaining**, matching the web (58% used → **42% remaining**).
- **Sessions disagreed with each other.** Every rollout stores whatever the limit was when *that* session last ran, so five sessions reported five different weekly figures for one account. Usage is now account-scoped — one reading, shared by every Codex item.
- **Windows disagreed with each other.** Each window polled on its own schedule and kept its own copy. Windows now coordinate a single probe through a shared cache.
- **Reset time could read `2064963d 23h`.** An epoch-seconds value was converted to milliseconds twice.

#### Which conversation gets shown

- **Codex showed other windows' conversations.** Reopening one thread elsewhere could scatter `project`, `project-2`, `project-3` across every status bar. Each window now shows the thread it actually has open. `scope: all` keeps the old behaviour.
- **Codex vanished in a window with no matching session.** That window now shows a standalone `⬢ Codex` item with the account figure and swaps in the real session item once one appears. Model and context values are never borrowed from another workspace.

#### Display

- **Model names were unreadable in compact mode** — `G5.6s` now renders as `gpt 5.6 sol`.
- **Provider glyphs** no longer take their colour from context usage (`✳` stays orange, `⬢` stays blue), are larger, sit closer to their labels, and Claude always sorts left of Codex.
- **Multi-day reset times now show the date.** `PM 4:16 (Wed)` was ambiguous on a 7-day cycle; it now reads `8/5 (Wed) PM 4:16`. Also applies to Claude's weekly limit.
- **Plan usage could attach to the wrong provider.** Each provider's leading session now carries its own.
- **Windows extended-length paths** (`\\?\C:\...`, `\\?\UNC\...`) failed to match workspace folders. Now normalized.

### Known limitations

- A remote window lists the **remote host's** Codex sessions only, and a local window the local ones. Claude behaves the same way.
- **No Codex workflow/sub-agent viewer**, and no question-wait or stuck-tool beeps for Codex yet. Codex's own background-agent panel remains the viewer.
- Codex sub-agent threads aren't shown as separate status-bar items — they're only aggregated for the all-complete sound.
- No deletion of Codex logs.
- Sidebar thread detection relies on an OpenAI log marker. If a future Codex release changes it, that window falls back to account-only usage rather than showing an unrelated session.

### Privacy

Codex rollout logs contain full conversation text. **The parser reads only structural fields** — token and rate-limit counts, timestamps, model, effort, `cwd`, task lifecycle, and spawned-agent IDs. Message bodies are never stored or logged, and `auth.json` is never touched.

### Internal

- New `src/providers/codex/` (parser, discovery, dual-mode tail reader, session provider, display) plus a shared `src/core/sessionTypes.ts`. The parser has no VS Code dependency.
- Validated against all 20 real rollout files on the dev machine: 0 parse errors, 0 unknown record types, 14.1MB file parsed in ~4ms via head/tail windowing.
- Local (byte-range) and remote (whole-file) read paths were cross-checked on the same data and produce identical results, so remote isn't a separate behaviour.

## [1.7.48] - 2026-07-24

### Fixed
- **Workflow‑complete beep no longer fires once per batch.** A workflow that runs its agents in *sequential batches* (e.g. 4 agents, then 2, then a final verification pass) used to beep at the end of **every** batch. Cause: a workflow's `journal.jsonl` only records per‑agent `started` / `result` lines — there is no "the whole script finished" marker — so the lull between batches (batch 1 done, batch 2 not spawned yet) momentarily reads as "all agents done." The beep now gates on the real end‑of‑workflow signal — the run's result file `workflows/<wfId>.json` (top‑level `status: "completed"`), with the session‑log completion notice as a fallback — so it fires **exactly once, when the whole workflow actually finishes**. Failed/killed runs close the gate silently (no success beep). Running all agents at once was never affected — only the sequential‑batch pattern misfired. Task (Agent‑tool) pseudo‑workflows keep their existing behavior.

### Internal
- Extracted 13 pure‑function modules out of the monolithic `extension.ts` into `src/core/` and `src/providers/claude/` — a **behavior‑preserving refactor** and groundwork for multi‑provider support. No user‑facing change; cross‑verified for behavioral equivalence against the previous release.

## [1.7.43] - 2026-07-21

### Fixed
- **Primer verification no longer false-negatives.** The throwaway `claude -p` prompt is tiny, so session usage stays at 0% — the old %-based check wrongly reported "unverified" even when the block had actually opened. Verification now checks the real signal: **`sessionResetAt` jumping to ~now+5h** (away from the weekly-reset value that shows while idle), retried for up to ~75s since the move takes about a minute to land. This was confirmed against a live reset: the primer fired, resetAt moved to exactly +5h, but session% stayed 0.

### Added
- **Wake-from-sleep primer fire.** If polling was paused a long time (machine slept) and the block is closed (session 0%) on the first poll after waking, the primer now fires even without a live >0%→0% transition. Previously it only fired when the block was still open when you fell asleep; now a block that reset overnight is opened as soon as you wake, so "wake up to an already-started block" works regardless of the pre-sleep state.

### Notes
- Confirmed the 5-hour block is an **anchor model**: it starts from your first message (or the primer's fire) and resets exactly 5 hours later — it does not auto-cycle on a fixed grid. When awake, the primer fires within seconds of the reset, so the new block is anchored essentially at the reset time.

## [1.7.41] - 2026-07-21

### Added
- **Two reset-behavior toggles in the settings panel** (Telegram section, right above the Context Monitor):
  - **Send a Telegram alert on each 5-hour reset** (`claudeState.telegramNotifyOnReset`, default on) — previously the alert always fired whenever a bot was linked; it can now be turned off without unlinking the bot.
  - **Auto-start the next 5-hour block on reset — `claude -p`** (`claudeState.autoStartBlockOnReset`) — the block primer, now toggleable from the UI instead of only via `settings.json`.

## [1.7.40] - 2026-07-21

### Fixed
- **Block primer now actually fires — trigger switched from reset-time to session-usage.** Root cause, confirmed from the reset-moment trace: the primer keyed off `sessionResetAt` *changing*, but that value stays in the **future** even when the block is closed (it points at next-day midnight while idle), so `fireOnReset` always read "a block is already open" and skipped — 7 days, 0 fires. It now fires on the reliable signal: **active session usage falling to 0%** (= block closed).
  - The `>0% → 0%` transition is read from `lastSessionPercent` in globalState, so a reset that happens **while the machine is asleep** is still caught on the first wake poll (pre-sleep % vs 0%).
  - **Exactly one Telegram alert and one prime per reset**, even across multiple windows or a wake-from-sleep burst: an atomic per-event lock keyed to a coarse 10-minute bucket lets exactly one poll through (shared globalState is the first line of defense, the lock the second). This also fixes the duplicate reset alerts (e.g. 3 identical messages on wake).
  - Verification switched to **session usage rising above 0%** after the fire. If it can't be verified, auto-start is **no longer auto-disabled** unless an API key is present (the only real billing hazard) — sleep/lag false-negatives used to wrongly turn it off.

### Diagnostics
- diag.log now records `block-closed` / `primer-outcome` / `primer-verified` lines; the per-poll `sessionResetAt` logging from 1.7.39 is retained.

## [1.7.39] - 2026-07-20

### Diagnostics
- **The block primer has been silently skipping every reset — this release instruments why (firing logic unchanged).** Disk evidence shows 7 days with 0 fires while `autoStartBlockOnReset` stayed on: by the time a reset is *detected*, `sessionResetAt` has already moved into the future, which `fireOnReset` reads as "a block is already open" and skips. To confirm that against live API behavior **without waiting for a reset**:
  - Every usage poll now records the live `sessionResetAt` to a disk diag log (`<tmp>/claudeStateBar-primer/diag.log`) whenever it changes — `resetAt` / `future=Y|N` / `session%`. So the current block state (open = future, closed = past/null) is readable at any moment right after a reload, no reset event required.
  - Each reset also appends `before` / `now` / `future` / `autoStart` and the primer outcome with its reason (**including every `skipped`**). Unlike the output channel (memory-only, lost on reload), this file survives so the cause can be read back directly.
  - The Telegram reset alert carries the same one-shot `[diag]` line for at-a-glance confirmation on the phone.
  - Nothing about when or whether `claude -p` fires was changed. These additions are meant to be removed or tuned once the cause is confirmed.

## [1.7.36] - 2026-07-13

### Added
- **Auto-start the next 5-hour block on reset (`claudeState.autoStartBlockOnReset`, default off)** — a 5-hour block is anchored to your *first message*, not to the reset, so a 04:00 reset plus an 08:00 first prompt yields an 08:00–13:00 block. When enabled, a throwaway `claude -p` prompt is fired **from the same spot that sends the Telegram reset alert**, so the alert and the prime always agree. Anchors the new block to the reset instead of to whenever you next type.
  - The primer runs in its own temp working directory (`<tmp>/claudeStateBar-primer`), and `findActiveSessions()` filters out sessions from that directory — the dummy sessions never reach the status bar.
  - Multiple VS Code windows each run their own copy of the extension and would all fire for the same reset; an atomic `wx` lock file keyed to the reset timestamp lets exactly one window win.
  - Skips entirely when `sessionResetAt` is already in the future — a block is open, so there is nothing to prime (and firing would make the verification below misjudge).
  - Telegram reports the result when configured (`tg.primerFired` / `tg.primerFailed`), and the usage numbers are refreshed right after a successful fire.
  - Requires the `claude` CLI on PATH and VS Code running. ⚠️ The new window starts counting down immediately — including while you sleep.

### Safety (billing)
- **The primer never trusts `exit 0` as proof that a subscription block opened.** Anthropic has floated billing headless `claude -p` runs to the API rather than to the subscription. If that ever lands, the call would still succeed while opening no 5-hour window — a silent *charge*, not a silent failure. Three guards make that non-catastrophic:
  - **Pre-flight refusal** — if `ANTHROPIC_API_KEY` or `ANTHROPIC_AUTH_TOKEN` is present in the environment, the primer does not fire at all, since the call would draw on API credit instead of the plan window.
  - **Post-fire verification** — after the prompt returns, the extension re-reads claude.ai usage and confirms `sessionResetAt` actually moved into the future. That is what proves a subscription window opened; the CLI's exit code does not.
  - **Automatic self-disable** — if verification fails, `claudeState.autoStartBlockOnReset` is switched OFF (with a Telegram + VS Code warning) instead of retrying on every reset. Worst case is one stray call, not four a day forever.

---

## [1.7.33] - 2026-07-13

### Fixed
- **Per-model weekly usage gone from the tooltip (Fable missing, Sonnet/Opus blank)** — claude.ai moved per-model weekly caps out of the `seven_day_<model>` buckets (now all `null`) and into a new `limits` array, where each cap is a `weekly_scoped` entry naming its model in `scope.model.display_name` (e.g. `Fable`). The extension only read the old buckets, so the model breakdown silently disappeared. It now reads the `limits` array — rendering every `weekly_scoped` entry under whatever model name it carries — while still reading the legacy buckets as a fallback. No model name is hardcoded, so the tooltip follows the plan line-up as models come and go. Session/weekly totals also fall back to the `limits` array if the top-level buckets ever go null.
- **Session and weekly totals** now fall back to the `limits` array (`session` / `weekly_all`) when the legacy `five_hour` / `seven_day` buckets are absent.

### Added
- **Usage schema logging** — the `claudeStateBar` output channel now logs the usage response's top-level keys and the per-model buckets it found, plus the raw body when no per-model cap is detected. Makes the next claude.ai schema change diagnosable from the log instead of guesswork.

---

## [1.7.30] - 2026-07-03

### Fixed
- **Sonnet 5 / 4.6 context limit** — `claude-sonnet-5` and `claude-sonnet-4-6` now use the 1M token context limit instead of the default 200K (Sonnet 4.5 and earlier are unaffected and still default to 200K). Also recognizes `claude-mythos-5` (Fable-equivalent) as 1M.

---

## [1.7.29] - 2026-07-01

### Fixed
- **Killed agents stuck as "running"** — a TaskStop-killed workflow/Task agent kept showing as running forever, so the whole workflow stayed "N/M running" indefinitely. It's now detected via the `[Request interrupted]` marker left in the agent log (an explicit signal, not a time-based/stale heuristic) and shown as a distinct **stopped** state: gray dot, "stopped" tag, and an "N done · M stopped" badge. Applies to both Task subagents and journal-based (`wf_*`) workflows; stopped agents no longer count toward the "running" total.
- **Short final answers stuck as "running"** — a completed Task agent whose final reply was short (under ~1500 chars) and ended with `stop_reason:null` was never recognized as done and stayed "running" indefinitely. Completion detection is now settle-based (a text-only last assistant entry idle ≥4s counts as final) and size-agnostic, so short completions like "핑 완료" register as done.
- **Title elapsed clock never froze when an agent was stopped** — the workflow's title-row elapsed time kept counting up if any agent was `stopped`, because it only froze when *every* agent was `done`. It now freezes once nothing is running (done or stopped), showing the final "took" duration.

---

## [1.7.28] - 2026-06-10

### Fixed
- **Fable 5 context limit** — `claude-fable-5` now uses 1M token context limit instead of the default 200K.

---

## [1.7.27] - 2026-06-10

### Fixed
- **Fable 5 model name display** — model `claude-fable-5` now correctly shows as "Fable 5" (compact: "F5") in the status bar instead of just "5".

---

## [1.7.26] - 2026-06-09

### Changed
- **Publisher rebranding** — extension identifier changed from `ezoosk.claude-context-bar` to `blueming.claude-state-bar`; display name updated to "Claude State Bar".
- **README and changelog rewrite** — fork notice moved to a single Credits line at the bottom; pre-1.5.0 changelog entries collapsed to one line.
- **Configuration descriptions** — remaining Korean-language descriptions in `contributes.configuration` converted to English for Marketplace consistency.

---

## [1.7.25] - 2026-06-07

### Added
- **Live activity indicator in status bar** — a separate status-bar item shows elapsed seconds while Claude is actively thinking (🤔) or processing, giving a real-time "alive" signal without requiring a separate panel.

### Notes
- Attempted a full activity panel (timeline + current activity) and rolled it back after confirming it only mirrored the chat window output — the elapsed-seconds indicator is the genuine value-add since it shows information not visible in the chat.

---

## [1.7.24] - 2026-06-06

### Added
- **Status bar tooltip full i18n** — all tooltip labels (effort note, plan unavailable notice, model/context lines) now respect the EN/KO language toggle.

---

## [1.7.23] - 2026-06-06

### Added
- **Full i18n across all UI surfaces** — Workflow viewer panel, session QuickPick menu, toast messages, modals, and data labels all respect the EN/KO language toggle. Previously only the settings panel was bilingual.
- **Real-time language switching** — changing the language setting updates all UI immediately without requiring a panel reopen (config watcher added for `claudeState.language`).

### Fixed
- Modal confirmation buttons now compare against the same `planT()` result as the button label, preventing an "always cancel" bug when i18n keys are active.

---

## [1.7.22] - 2026-06-06

### Added
- **Agent label tooltips** — agent mission labels that overflow with `…` now show the full text on hover (`title` attribute). Completes the tooltip coverage started in v1.7.20.

---

## [1.7.21] - 2026-06-06

### Fixed
- **Workflow panel crash on `\n` in title** — newline characters inside a JS string literal within a backtick template literal compiled to real line breaks, breaking the webview script with a SyntaxError. Escaped to `\\n`. Same fix applies to regex special characters inside template literals.

---

## [1.7.20] - 2026-06-06

### Added
- **Workflow card title tooltip** — hovering the workflow name shows the full title + description as a floating tooltip.
- **Completed agent full step list** — finished agents now show every assistant step (tool calls + text) in chronological order. Running agents still show only the current step.

---

## [1.7.19] - 2026-06-04

### Added
- **Workflow card elapsed time** — start time and live elapsed counter displayed next to each workflow card title. Updates every second while the workflow is running.

---

## [1.7.16] - 2026-06-04

### Added
- README fully rewritten to reflect Claude State Bar feature set.

---

## [1.7.14] - 2026-06-02

### Added
- **ultracode display approximation** — status bar shows `xHigh⁺` when `effortLevel=xhigh` is detected on disk, with a tooltip note that ultracode's dynamic-workflows component is runtime-only and indistinguishable from plain xhigh.

---

## [1.7.11] - 2026-05-25

### Added
- **Zombie status-bar cleanup** — on activation, if the extension version changed since last run, a one-time "Reload window?" notice appears. The session QuickPick menu always includes a 🗑 cleanup option that reloads the extension host.
- **Ghost item cleanup command** — `claudeStateBar: 유령/오래된 상태바 항목 정리` available from the Command Palette.

---

## [1.7.7] - 2026-05-25

### Added
- **Workflow & Task Agent viewer panel** — WebView panel accessible from the session QuickPick menu showing live progress of all active Claude Code workflows and Task (Agent tool) sub-agents.
  - Workflow cards with phases, agent summaries, elapsed time, and live activity
  - Role labels auto-extracted from agent prompt headers
  - Task sub-agents grouped into batches by start time
  - Per-batch log cleanup while preserving running agents
  - `<details>` open-state persistence across live re-renders
  - `A−` / `A+` font size controls

---

## [1.7.3] - 2026-05-24

### Added
- **Sound alerts** — configurable WAV sounds for warning threshold, danger threshold, response completion (`end_turn`), question pause, and workflow/agent completion.
- Gain control (50–5000%) per event with in-memory amplification for WAV files.
- **`claudeStateBar: Test Beep Sound`** command for previewing sounds.
- **Stuck-tool-use heuristic** — optional beep if a `tool_use` entry has no follow-up activity for `stuckToolUseThresholdSec` seconds (off by default).

---

## [1.7.0] - 2026-05-21

### Added
- **Remote-SSH support** — extension now runs as a `ui`-kind (local) extension. Plan usage is fetched via Electron on the local machine (passes Cloudflare); token counts are read from the remote host's `~/.claude/projects` via `vscode.workspace.fs` (VS Code routes reads over SSH). Install once locally — all Remote-SSH windows update automatically.

### Changed
- All `~/.claude` access moved from synchronous Node `fs` to async `vscode.workspace.fs`. Remote home auto-detected (`/root`, else `/home/*` containing `.claude/projects`). File watching moved to `vscode.workspace.createFileSystemWatcher`.

---

## [1.6.1] - 2026-05-21

### Fixed
- **"Session Key expired" false alarm on Remote-SSH** — Cloudflare `403` (bot challenge) on a remote/headless host is now distinguished from a genuine auth failure. Shows a "plan usage unavailable here" notice instead.

---

## [1.6.0] - 2026-05-20

### Added
- **Claude.ai plan usage in status bar** — 5-hour session and weekly utilization, fetched from claude.ai (no SDK), merged into the first session item with tooltip breakdown.
- **Webview settings panel** with runtime EN/KO language toggle. Session Key / Org ID / Bot Token at the top; sensitive values stored encrypted via SecretStorage.
- **Telegram session-reset notifications**.
- **Cloudflare bypass via Electron `net`** — Chromium network stack passes the TLS-fingerprint challenge that blocks plain Node `https`.
- Display name unified to **Claude State Bar** (identifier and `claudeContextBar.*` setting keys kept for compatibility).

---

## [1.5.1] - 2026-05-03

### Fixed
- **Linux workspace matching** — added fallback path comparison for cases where Claude's directory encoding differs from the computed encoding.
- **Diagnostics output channel** — added `Claude State Bar` output channel with per-refresh logging.

---

## [1.5.0] - 2026-05-03

### Added
- **Context Menu (QuickPick)** — clicking a status-bar item opens a menu (hide / restore all / restore one / open settings) instead of hiding immediately.
- **Model display** — model name shown next to the percentage (e.g. `Opus 4.7 · 45%`).
- **Effort indicators** — ⚡ for `/fast` mode, 💭 when extended thinking is detected.
- **Two-tier idle** — sessions dim (`idleTimeout`, default 180s) before fully hiding (`hideAfter`).

---

## [Before 1.5.0]

Original context-monitoring core by Ed Zisk (@ezoosk) — real-time status-bar token usage, color-coded thresholds, ghost-session detection, compact mode, and auto-color. This fork begins at v1.5.0.
