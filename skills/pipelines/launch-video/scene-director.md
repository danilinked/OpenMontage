# Scene Director — launch-video

Turn the script into `scene_plan` for a HyperFrames HTML composition (see `skills/core/hyperframes.md`).

- Each scene: duration, on-screen text, which real component/asset/CSS is reused, motion (things appearing one by one, simulated clicks, typing), transition.
- Every frame is a pure function of time; wait for fonts and images before capture.
- Transitions: never a plain crossfade between two busy layouts (muddy double exposure) — stagger (old out, then new in) or dip through the background.
- Sound: music and SFX as one piece, same key/space; SFX soft under music, nothing harsh, repeated sounds stay in the background. Basic proper mix.
- QA before full render: stills of every scene AND mid-transition; fix overflow, collisions, low contrast. Poster: strongest settled frame, baked as frame 0.
