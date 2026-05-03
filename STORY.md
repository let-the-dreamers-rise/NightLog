# NightLog — Story Kit (Buildathon Submission)

Everything you need to record the video, post the thread, and submit. Read top-to-bottom.

---

## 1. The 60-Second Pitch Video Script

**Format:** Talking-head intro (10s) → screen recording with voiceover (45s) → talking-head outro (5s).
**Tone:** Personal, not corporate. Talk like you're texting a friend.

### [0:00 – 0:10] FACE TO CAMERA

> "I lose every dream by the time I brush my teeth. So last night I built **NightLog** — it's like Spotify Wrapped, but for your subconscious."

*(Smile. One beat. Cut to screen.)*

### [0:10 – 0:25] SCREEN: Quick Capture demo

*(Record yourself pressing `N`, speaking a 5-second dream into the mic, watching it transcribe and analyze in real time.)*

> "I press `N` anywhere in the app, talk for ten seconds, and Claude pulls out the symbols, the archetype, the emotional tone — and GPT-Image-1 paints it. From mumble to artwork in under thirty seconds."

### [0:25 – 0:40] SCREEN: Dream Cinema

*(Open a dream → click **Play in Cinema**. Let it play for 10 seconds with sound on — Ken Burns + ambient drone + typewriter narration.)*

> "Then any dream becomes a cinematic — Ken Burns on the artwork, an ambient drone tuned to the mood, your own words typing themselves out. It's the closest thing to actually re-entering the dream."

### [0:40 – 0:50] SCREEN: Connections graph + DNA

*(Quick cut: `/connections` graph dragging → `/dna/[username]` page.)*

> "Every dream connects to every other dream by shared symbols, so you can literally see your subconscious as a graph. And your **Dream DNA** is a public, shareable fingerprint of your inner world."

### [0:50 – 1:00] FACE TO CAMERA

> "Nine features, one night, all built with **Replit Agent** — I'll drop the prompts and the timeline below. If your dreams deserve a home, the link's in my bio."

*(Hold smile. End on the NightLog logo.)*

---

## 2. Three-Tweet Thread Template

Replace `[LINK]` with your live `.replit.app` URL. Replace `[VIDEO]` with the 60-second clip. Post tweet 1 with the video attached.

### Tweet 1 — The hook (with video)

```
I lose every dream by the time I brush my teeth.

So I built NightLog — Spotify Wrapped, for your subconscious.

9 features, 1 night, all with @Replit Agent. 🧵

[VIDEO]
```

### Tweet 2 — The receipts

```
What shipped in 24 hours:

🎙 Quick Capture — press N anywhere, speak, Whisper + Claude
🎬 Dream Cinema — Ken Burns + Web Audio drones + typewriter
🧬 Dream DNA — public shareable fingerprint of your subconscious
🕸 Connections graph — every dream as a node, linked by symbols
🌅 Wake-Up Replay — yesterday's dream, the moment you open the app
🌙 Tonight's Brief — daily AI intention based on your patterns
🎞 Time Machine — scroll your year as a film strip
✨ Onboarding cinematic + landing refresh
🎨 Polish pass

Stack: React + Vite + Express + Drizzle + Postgres + Claude + GPT-Image-1.
```

### Tweet 3 — The agent flex + CTA

```
The wild part: I never opened a code editor.

I described what I wanted in plain English to @Replit Agent — it spawned a parallel task, shipped 9 features end-to-end, fixed the Clerk prod bug, deployed itself.

Try NightLog → [LINK]
Read the build log → github.com/[you]/nightlog/blob/main/BUILDATHON.md
```

---

## 3. Screen Recording Shot List

Record these in order. Use **Cmd+Shift+5** (macOS) or **Win+G** (Windows). Aim for **4K @ 60fps** if you can. Keep mouse movements slow — judges scrub through these.

| # | Scene | Duration | What to capture | Pro tip |
|---|---|---|---|---|
| 1 | **Hour-zero "before"** | 5s | The original pre-buildathon home page (use `git stash` or a screen recording you already have). | If you didn't capture this, take a screenshot of the simplest commit and call it your starting point. |
| 2 | **Onboarding cinematic** | 8s | Land on `/`, let all 4 scenes auto-play. | Clear localStorage first so it actually triggers. |
| 3 | **Quick Capture** | 12s | Press `N` → speak 5 seconds → watch transcript appear → save. | Use Chrome (Web Speech API). Speak something vivid: "I was flying over a glass ocean and the moon was bleeding gold." |
| 4 | **Analysis result** | 6s | Open the saved dream — show the Claude analysis (symbols, archetype, mood) and the GPT-Image-1 artwork. | Pause 2 seconds on the artwork. |
| 5 | **Dream Cinema** | 10s | Click **Play in Cinema**. Sound ON. Let the typewriter run. | This is your "wow" moment. Don't rush. |
| 6 | **Connections graph** | 6s | `/connections` — drag a node, let physics settle. | Wiggle the camera. Looks alive. |
| 7 | **Dream DNA** | 6s | `/dna/[your-id]` — show the archetype ring and symbol cloud. | Hover the share button. |
| 8 | **Tonight's Brief** | 5s | Dashboard — show the daily card. | |
| 9 | **Time Machine** | 5s | `/timeline` — scroll smoothly through 30 days. | |
| 10 | **The Agent receipts** | 8s | Open the Replit Agent chat panel. Scroll through the conversation showing prompts. | This *is* the "Use of Agent" score. |

**Editing checklist:**
- [ ] Cuts on the beat (use a soft instrumental — lo-fi or ambient piano).
- [ ] Captions burned in (most judges scrub muted).
- [ ] First frame = the NightLog logo or your face. No black frame.
- [ ] Last frame = the live URL on screen for 2 seconds.
- [ ] Export ≤ 90 seconds, ≤ 50 MB.

---

## 4. Submission Form Copy (paste-ready)

**Title:** NightLog — Spotify Wrapped for your subconscious

**One-liner:** AI-powered dream journaling: speak it, Claude analyzes it, GPT-Image-1 paints it, and your subconscious becomes a graph you can explore.

**Tags:** ai, dream-journal, mental-health, jungian, generative-art, voice-input, replit-agent

**What you built in 24h:** See `BUILDATHON.md` in the repo — 9 features shipped end-to-end, full diff stats and Agent prompts included.

**Live demo:** [your `.replit.app` URL]
**Repo:** [your GitHub URL]
**Video:** [your video URL]

---

## 5. Submission Day Checklist

Do these in order, the morning of submission:

- [ ] Hard-refresh the live URL in an incognito window. Click every nav item. Confirm nothing is broken.
- [ ] Sign up as a fresh user. Capture a dream. Verify Cinema, DNA, Connections all work end-to-end.
- [ ] Record the video (one take if possible — authenticity > polish).
- [ ] Post the thread (tweet 1 with video, then 2 and 3 in replies).
- [ ] Tag `@Replit` and `@ReplitAgent` in tweet 1.
- [ ] DM the thread link to 3 friends asking them to like + retweet within the first hour (algorithm boost).
- [ ] Submit on the Replit form with the live URL, repo, video, and `BUILDATHON.md` linked.
- [ ] Pin the thread to your profile.

Now go win it. 🌙
