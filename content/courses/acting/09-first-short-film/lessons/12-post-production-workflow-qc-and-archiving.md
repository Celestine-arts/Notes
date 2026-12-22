---
mins: 22
mood: paper
title: "Post-production workflow, QC, and long-term archiving"
---

# Post-production workflow, QC, and long-term archiving

:::img assets/illustrations/photo_l9_archive_drives.jpg | Redundant drives, clear labeling, and verified exports protect your finished film.

A surprising number of promising short films stumble **after wrap** — lost camera cards, corrupted drives, drifted audio sync, rushed sound mixes, or awkward typos discovered only when projected on a festival screen. Professional post-production is simply disciplined, calm order of operations.

## 1. Ingest & the 3-2-1 backup rule
Never format a camera card until media is verified **in multiple places**:
- **3 copies** of every raw clip and sound roll (working drive + backup drive + off-site/cloud archive).
- **2 different storage media** (e.g., SSD + HDD or cloud).
- **1 copy off-site** (protects against theft, fire, or water damage).
- Copy using checksum-verification tools (never casual drag-and-drop when avoidable) so silent bit errors are caught immediately.

:::img https://images.pexels.com/photos/24497392/pexels-photo-24497392.jpeg?auto=compress&cs=tinysrgb&w=1200 | Curved monitor post-production editing bay (Pexels) — disciplined media organization saves hours during final QC.

## 2. Clean folder structure & proxy workflow
Keep naming boring and predictable (`YYYY-MM-DD_Day01_CamA`, `Audio`, `Proxies`, `ProjectFiles`, `Exports`, `Docs_Releases`).
- **Proxies:** Transcode heavy 4K/RAW files into lightweight edit proxies (e.g., 1080p ProRes Proxy or DNxHR LB) so your edit stays silky smooth even on a modest laptop — then relink back to full-res originals before color grading.
- **Version control:** Save dated project copies daily (`FilmTitle_v01_Assembly`, `FilmTitle_v02_RoughCut_YYYYMMDD`). Never overwrite yesterday's cut blindly!

:::img https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=1200&q=80 | Camera hardware kept organized for capture and review (Unsplash) — clean logs and redundant backups protect every shoot day.

## 3. From assembly to picture lock
1. **Assembly cut:** Everything scripted laid down roughly in order — judge honestly without falling in love with a single pretty shot.
2. **Rough cut:** Ruthlessly cut dead entrances, redundant exposition, and weak pacing. Screen to **2–3 trusted readers** who haven't read the script; watch *where* they fidget or look confused without defending your intentions.
3. **Fine cut:** Micro-trim frame rhythms, eye-lines, reaction holds, and L/J-cuts.
4. **Picture lock:** Freeze frame lengths completely before sending timelines to **VFX, sound mixing, and color grading** — moving a single second later cascades costly re-sync work across every department.

:::img assets/diagrams/post-backup-321-rule.svg | The 3-2-1 media backup and checksum rule

## 4. Finishing, captions & audio stems
- **Sound post:** Clean dialogue edit → ADR if needed → continuous room tone → Foley & SFX → music → final mix mastering (target distributor loudness spec, e.g., LUFS/LKFS). Always export **both** the **Full Mix** *and* **M&E** (Music & Effects only, no dialogue) if future international dubbing is possible.
- **Color grade:** Apply consistent color management (e.g., ACES/DaVinci Wide Gamut) → balance exposure/skin tones shot-to-shot → apply creative look subtly.
- **Titles & captions:** Double-check **every single name spelling** against signed contracts/deal memos, include music/archive attributions, and prepare clean **SRT closed captions / English subtitles** for accessibility and international festivals.

## 5. Final Quality Control (QC) checklist
**Never assume an export is clean because the timeline played smoothly.** Watch the *final exported file* end-to-end in a dark, quiet room on headphones **and** phone speakers:
- [ ] Zero single-frame black flashes, offline media, or accidental jump frames.
- [ ] Lip-sync solid from minute 1 through the closing credits.
- [ ] No abrupt digital audio pops or missing room tone between dialogue cuts.
- [ ] Subtitles legible, spelled right, well-timed, and clearing lower-third titles.
- [ ] Credits spell every cast/crew name and copyright year accurately.
- [ ] Final archive includes: Clean Master (`ProRes 422 HQ` or equivalent), Textless Master, Web H.264/H.265 screener, Full Mix + M&E stems, SRT file, script, and signed release PDFs.
