# Executive Producer — launch-video

Pipeline: `launch-video` (port of the /brag skill by latent-spaces). Goal: a 15–25s shareable launch video from a project directory or a website URL.

Stages: idea → script → scene_plan → assets → edit → compose → publish.
Runtime: `render_runtime = "hyperframes"` by default (read `skills/core/hyperframes.md`). Remotion only if the user asks. Run `make hyperframes-doctor` before compose.

Rules
- Short: 15–25s, sweet spot 18–22s. Default 1920×1080 @30fps; vertical 1080×1920 and square 1080×1080 on request.
- The first 2 seconds decide everything; plan the hook first.
- Show the real thing: reuse the source's real UI, CSS, fonts, images and copy. No invented claims, numbers or testimonials.
- Voiceover is OFF unless the user asks for it.
- Never silently swap render runtime; checkpoint with the user after idea and script.
- Deliver: `brag.mp4` (frame 0 = best settled frame), `brag.jpg`, `share-copy.txt` (1–3 postable sentences, no "excited to share"), plan and storyboard.
- Reuses `pipelines/screen-demo/{asset,edit,compose,publish}-director`; ignore their screen-recording specifics.
