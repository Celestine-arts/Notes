---
mins: 28
mood: paper
title: "Optics, exposure, and colour-managed imaging"
---

# Optics, exposure, and colour-managed imaging

Directors who don't understand basic camera physics end up describing images with vague adjectives instead of collaborating fluently with cinematographers and colorists. This lesson gives you the **real optical and digital-imaging mechanics** — separating verified physics from internet camera myths.

## 1. Optical physics: focal length, angle of view, and perspective
One of the most stubborn filmmaking myths says *"a telephoto lens compresses faces and a wide lens distorts noses."* Technically, **perspective distortion is governed solely by camera-to-subject distance — NOT focal length**:
- Standing 30 cm from an actor's face stretches their nose relative to their ears whether you shoot on a 24mm or crop from a wide frame.
- You *choose* a longer focal length (e.g., 85mm) to fill the frame cleanly from farther back — and the **greater distance** produces flatter, more compressed facial proportions.
- **Sensor / film format & angle of view:** The same 50mm lens gives a wider angle of view on a Large Format / Full Frame sensor than on Super 35 (which crops the center of the image circle).

:::img https://images.pexels.com/photos/10099220/pexels-photo-10099220.jpeg?auto=compress&cs=tinysrgb&w=1200 | Monochrome close-up of a wide-angle camera lens (Pexels) — glass characteristics shape perspective, distortion, and mood.

## 2. Exposure triad, T-stops, and motion blur
- **f-stop vs. T-stop:** Photo lenses list **f-stops** (geometric ratio of focal length to aperture diameter). Cinema lenses list **T-stops** (*transmission* stops) — actually measuring how much light passes through the glass so exposure matches precisely when swapping lenses mid-scene.
- **Depth of field (DoF):** Controlled by aperture opening (wider = shallower), camera-to-subject distance (closer = shallower), and focal length / format magnification.
- **Shutter angle & motion blur (180° rule):** At 24 fps, a 180° shutter equals **1/48 s** exposure per frame — producing natural cinematic motion blur. A **45°–90°** shutter (faster speed) looks crisp, choppy, and urgent (e.g., *Saving Private Ryan* battle scenes); a **360°** shutter smears motion dreamlike.
- **ISO / Dual Native ISO:** Raises signal amplification (and noise floor), trading shadow cleanliness for low-light flexibility.

:::img assets/diagrams/exposure-triangle-cinema.svg | Cinema exposure triangle: T-stop, shutter angle, and ISO/gain

## 3. Reading exposure accurately (never trust your eye alone!)
On-set monitors vary wildly with ambient sunlight and brightness settings. Professionals expose using objective scopes:
- **Waveform monitor:** Plots brightness left-to-right across the exact frame (0 IRE pure black → 100 IRE clipped white).
- **False color:** Maps exposure ranges onto color bands so skin tones sit consistently inside the camera's sweet spot (avoiding clipped highlights, which digital sensors **cannot recover** once blown out).
- **Dynamic range & log gamma:** Cameras record **LOG** (flat, desaturated curves preserving shadow and highlight headroom) or **RAW** (unprocessed sensor data offering maximum post flexibility).

:::img assets/diagrams/shutter-angle-motion-blur.svg | Shutter angle vs. motion blur at 24 fps

## 4. Color management: LUTs, ACES, SDR/HDR, and DCP
- **Show LUT vs. Creative Grade:** A **LUT (Look-Up Table)** converts flat LOG footage into a viewable contrast/color starting point on set so you judge lighting ratios accurately. It is *not* a lazy substitute for real color grading!
- **ACES (Academy Color Encoding System):** An industry-standard color-managed pipeline allowing footage from different cameras (say, ARRI, Sony Venice, and drone shots) to be converted into one consistent, wide-gamut working space before targeting multiple outputs:
  - **SDR (Rec. 709):** Standard web, broadcast, and mobile screens.
  - **HDR (e.g., P3-D65 / Rec. 2020):** Expanded brightness and color volume on capable displays.
  - **DCP (Digital Cinema Package):** Encrypted or unencrypted theatrical projection format (JPEG2000 image frames, XYZ color space, uncompressed PCM audio, 24 fps standard) delivered to cinemas.

:::img assets/diagrams/aces-color-pipeline.svg | ACES color-managed delivery pipeline to SDR, HDR, and DCP

## Practical lab (15 minutes)
Using your phone camera in a manual/pro mode (or any mirrorless camera):
1. Photograph a face or simple object at **wide framing** close up vs. **cropped/zoomed framing** from 3 meters back, keeping the **subject the exact same height** in the frame. Compare nose-to-ear proportions and background size.
2. Lock exposure and shoot one moving hand wave at **1/48 s**, **1/250 s**, and **1/1000 s** (equivalent shutter speeds). Note how motion blur transforms mood from smooth to hyper-sharp.
3. Record one sentence describing what changed physically — and what *cannot* be inferred from a single phone test.

:::img https://images.unsplash.com/photo-1607462109225-6b64ae2dd3cb?auto=format&fit=crop&w=1200&q=80 | Photographer working inside a film darkroom (Unsplash) — color management is modern photochemical discipline.

:::note
Always verify camera-specific base ISO, LOG curve, and ACES input transforms (IDT) inside the manufacturer's **official technical manual**, never from random social-media LUT packs.
:::
