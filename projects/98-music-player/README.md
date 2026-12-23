# 🎵 Music Player
**Skills:** Web Audio API, Canvas, audio events · **Level:** Capstone · **Files:** index.html, style.css, app.js

## What is it?
A player with a playlist, seek, volume, shuffle, repeat and a live visualizer. Add your own audio files; they stay on your device.

## How it is helpful
Teaches media events and real-time drawing.

## How it works
- Demo tunes are built as WAV data in JavaScript.
- An `AnalyserNode` gives frequency values, drawn as bars each frame.
- Shortcuts: Space plays or pauses, arrows skip 3 seconds (when no control is focused).

## Build it in 5 steps
1. Play a track with `<audio>`.
2. Add a playlist, previous and next.
3. Add seek, time and volume.
4. Add shuffle and repeat.
5. Connect the analyser and draw bars.

## Challenges
1. Remove and reorder tracks.
2. Add an equaliser with `BiquadFilterNode`.
3. Draw a waveform mode.
4. Save playlist files in IndexedDB.
