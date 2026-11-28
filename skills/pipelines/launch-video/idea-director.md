# Idea Director — launch-video

Decide input type: no input + project dir → `project`; `http(s)://` or bare domain → `website`; otherwise ask.

Gather
- project: README, main page, styles (exact colors, fonts), routes, key components. Find the 2–3 beats of the product in use: entry → key action → result.
- website: render in a headless browser (JS sites return empty shells), dismiss overlays, scroll section by section. Harvest headline, tagline, features, CTAs, title/meta/OG tags, CSS colors, loaded fonts, logo, screenshots, demo videos. Download used assets locally.

Answer in the brief: what it is (1 sentence), who it's for and what it does for them, what sets it apart, most impressive/funny claim, visual hook, real UI/flow to show, tone, one-line share caption.

Tones: default | polished | yc-parody | chaotic | deadpan | cinematic | app-store (or freeform, e.g. "fake Series A launch from 2016"). Funny must come from the project's own absurdity.
If the user names a feature/version/angle, make it the focus.
Produce `brief` + `decision_log`.

## Runtime selection (render_runtime)

Before the brief is approved, decide `render_runtime` and record it as a `render_runtime_selection` decision in `decision_log`. Read `skills/core/hyperframes.md`.
- Default for this pipeline: `hyperframes` (HTML authored from the source's real UI, CSS and fonts).
- Alternative: `remotion` (React scenes, e.g. when the source is already a Remotion project).
Present both to the user with one line of trade-off each, and record the choice. Never swap runtime silently later; compose must match the approved `render_runtime`.
