---
mins: 22
mood: paper
title: "Psychoacoustics, sound perspective, and sonic architecture"
---

# Psychoacoustics, sound perspective, and sonic architecture

Audiences forgive imperfect camera grain or modest lenses far faster than they forgive harsh, boxy, muddy audio. Half of cinema happens **in the ear** — and understanding basic **psychoacoustics** (how the human brain perceives sound physically and emotionally) transforms how you write, shoot, and mix every scene.

## 1. Key psychoacoustic principles for filmmakers
- **Equal-loudness contours (Fletcher-Munson curves):** Human ears are *most* sensitive to mid-range speech frequencies (~2–4 kHz, where clarity and consonants live) and *far less* sensitive to deep bass at quiet playback volumes. That's why a movie mix that rumbles gloriously in a loud cinema can sound thin on a phone speaker unless balanced intentionally.
- **Auditory masking:** Loud broadband sound (traffic, crashing waves, heavy low-mid synth pads) swallows quieter dialogue frequencies sharing the same spectrum. Carve space in the **EQ**, don't just crank dialogue volume into distortion!
- **Haas / precedence effect:** When identical sounds reach both ears milliseconds apart, your brain localizes the sound strictly to whichever direction arrived *first* — foundational for stereo panning and spatial immersion.
- **Infrasound & low-frequency weight:** Deep sustained sub-bass (~20–60 Hz) registers physically in the chest and often evokes unease, vastness, or approaching dread (used heavily in *Oppenheimer* and thriller scoring) — **never** overused, or ears fatigue quickly.

:::img https://images.pexels.com/photos/28681633/pexels-photo-28681633.jpeg?auto=compress&cs=tinysrgb&w=1200 | Multi-channel sound mixing console (Pexels) — layered sonic depth guides attention before a cut happens.

## 2. Sound perspective (matching audio to lens)
- **Visual-audio lock:** A tight close-up normally carries intimate, dry voice (minimal room echo). An extreme wide shot in a canyon feels surreal if the dialogue sounds recorded inches from a studio booth mic.
- **Intentional mismatch:** Placing **whisper-close breathing** over a tiny distant wide shot instantly creates subjective intimacy — pulling the viewer *inside* one character's head (common in Terence Malick, *Drive*, and modern psychological drama).

## 3. The six sonic layers (stem architecture)
Professional film audio splits cleanly into separate, controllable tracks (**stems**):
1. **Production Dialogue (DX):** Clean boom/lav recordings captured on set.
2. **ADR (Automated Dialogue Replacement):** Studio re-recording replacing unusable noisy takes (always aim to preserve natural room tone and performance truth).
3. **Room Tone & Ambience (BG):** Continuous location air (rain, distant city hum, cricket beds) that glues edits invisibly together so cuts never drop into jarring dead digital silence.
4. **Foley:** Performed physical textures synced to picture (footsteps, cloth rustle, keys, glass clink) making quiet scenes feel tactile and alive.
5. **Sound Effects (SFX):** Designed impacts, vehicles, doors, and surreal elements.
6. **Music (MX):** Score and licensed tracks shaping momentum — or intentionally **stepping aside** so pure silence hits harder.

:::img assets/diagrams/fletcher-munson-speech-band.svg | Human hearing sensitivity and the 2–4 kHz speech clarity band

## 4. Diegetic, non-diegetic, and trans-diegetic sound
- **Diegetic:** Characters inside the story hear it (radio, footsteps, live band).
- **Non-diegetic:** Only the audience hears it (orchestral score, voiceover narration).
- **Trans-diegetic bridge:** Shifting smoothly across the boundary — e.g., a tense rhythmic ticking score dissolving seamlessly into a real wristwatch on a bedside table.

## 5. Loudness standards & real-world delivery basics
- **Dynamic range:** Theatrical cinemas allow wide swings (whisper to thunderclap); mobile/streaming listeners need slightly tighter compression so quiet lines remain intelligible without blowing out speakers.
- **LUFS / LKFS (integrated loudness):** Modern streaming platforms normalize mixes typically around **-14 to -24 LKFS** depending on platform specs (always verify the distributor's current delivery sheet before mastering).
- **True peak ceiling:** Leave safe headroom (often `-1` to `-2 dBTP`) to prevent harsh digital clipping during MP3/AAC compression.

## Practical lab (15 minutes)
Record a 30-second walk from a noisy doorway into a quiet room on your phone. In any free editor (such as DaVinci Resolve), build **four separate audio tracks** (*dialogue, continuous room tone, one crisp Foley footstep/door accent, and subtle low music drone*). Toggle **Mute** on each track one by one and notice how dramatically removing *just room tone* breaks the illusion of reality.
