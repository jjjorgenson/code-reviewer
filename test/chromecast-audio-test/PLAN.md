# Chromecast Web Audio API Test Receiver

## Purpose

Validate whether Web Audio API `AnalyserNode.getByteFrequencyData()` returns real frequency data or zeros on Chromecast hardware before committing to the Prismasthesia architecture.

---

## BMAD Stories

This test is tracked as **Epic 0: Chromecast Web Audio API Validation** in the BMAD orchestration system.

| Story | File | Status | Description |
|-------|------|--------|-------------|
| 0.1 | [0.1.caf-test-receiver.md](../../docs/stories/0.1.caf-test-receiver.md) | Draft | Create receiver.html with Web Audio API pipeline and debug UI |
| 0.2 | [0.2.test-receiver-setup-docs.md](../../docs/stories/0.2.test-receiver-setup-docs.md) | Draft | Create README.md with setup and deployment instructions |
| 0.3 | [0.3.hardware-test-execution.md](../../docs/stories/0.3.hardware-test-execution.md) | Draft | Deploy, test on hardware, document Go/No-Go decision |

**Epic file**: [epic-0-chromecast-audio-test.md](../../docs/prd/epic-0-chromecast-audio-test.md)

---

## Test Scenarios

| # | Scenario | Audio Source | What We're Testing |
|---|----------|--------------|-------------------|
| 1 | Basic Audio Element | Local MP3 file | Does AnalyserNode work at all? |
| 2 | Cross-origin Audio | CDN-hosted audio | CORS impact on audio analysis |
| 3 | Spotify Web Playback SDK | Spotify stream | Full production chain |

**Recommendation:** Start with Scenario 1. If that fails, Scenario 3 won't work either.

---

## Files to Create

```
chromecast-audio-test/
├── PLAN.md              # This file
├── receiver.html        # The CAF receiver app
├── test-audio.mp3       # ~30s test audio file (with clear bass/highs)
└── README.md            # Setup instructions
```

---

## receiver.html Specification

### Requirements

1. **Cast Application Framework (CAF) v3**
   - Load from: `//www.gstatic.com/cast/sdk/libs/caf_receiver/v3/cast_receiver_framework.js`

2. **Audio Playback**
   - Use `<audio>` element with test MP3
   - Autoplay on receiver load

3. **Web Audio API Pipeline**
   ```
   <audio> → MediaElementSourceNode → AnalyserNode → Destination
   ```

4. **Visual Feedback on Screen**
   - Show FFT bin count
   - Show sample values from `getByteFrequencyData()`
   - Display simple bar visualization (proves non-zero data visually)
   - Show timestamp to confirm animation loop running

5. **Debug Logging**
   - Log frequency data every 500ms to avoid spam
   - Show min/max/avg of frequency array
   - Clearly indicate if ALL values are zero

### UI Layout (Simple)

```
┌─────────────────────────────────────────────────┐
│  CHROMECAST WEB AUDIO TEST                      │
├─────────────────────────────────────────────────┤
│                                                 │
│  Status: [Playing / Paused / Error]             │
│  AudioContext State: [running / suspended]      │
│                                                 │
│  FFT Size: 2048                                 │
│  Frequency Bins: 1024                           │
│                                                 │
│  Sample Values:                                 │
│  [23, 145, 89, 201, 45, ...]                   │
│                                                 │
│  Min: 0  Max: 255  Avg: 87                     │
│  All Zeros: NO ✓  (or YES ✗)                   │
│                                                 │
│  ████████████████░░░░░░░░░░░░░░░░ (bars viz)   │
│                                                 │
│  Frame: 1423  |  Time: 00:23                   │
│                                                 │
└─────────────────────────────────────────────────┘
```

---

## Setup Steps (for README.md)

### Prerequisites
- [ ] Google Cast Developer Console account ($5)
- [ ] Chromecast registered as dev device (serial number)
- [ ] HTTPS hosting solution (ngrok, Cloudflare Pages, or Vercel)

### Deployment
1. Host files at HTTPS URL
2. Register Custom Receiver in Cast Console with URL
3. Note the Application ID

### Testing
1. Ensure Chromecast and computer on same WiFi
2. Open Chrome, go to `chrome://inspect/#devices`
3. Cast to the receiver using test sender or Chrome cast button
4. Watch the on-screen debug output
5. Check Chrome DevTools console for logs

### Success Criteria
- `getByteFrequencyData()` returns non-zero values
- Bars visualization reacts to audio
- "All Zeros: NO" displayed

### Failure Indicators
- All frequency values are 0
- AudioContext stuck in "suspended" state
- Bars flat/unresponsive to audio

---

## Fallback Options (If Test Fails)

If AnalyserNode returns zeros on Chromecast:

1. **Mic-based analysis** - Use device microphone to capture TV audio (latency issues)
2. **Pre-computed analysis** - Analyze on mobile, send data to receiver (complex sync)
3. **Sender-side visualization** - Render on phone, cast as video (quality/bandwidth tradeoff)
4. **Alternative hardware** - Target only Chromecast with Google TV (runs Android, different capabilities)
5. **Abandon Chromecast** - Pivot to web-only or desktop app

---

## Next Steps

These tasks are now tracked via BMAD stories. Run the orchestrator to begin implementation.

| Task | Story | Status |
|------|-------|--------|
| Create `receiver.html` with full implementation | 0.1 | Draft |
| Source or create `test-audio.mp3` | 0.1 | Draft |
| Write `README.md` with detailed setup | 0.2 | Draft |
| Register Cast developer account | 0.3 | Draft |
| Deploy and test on actual hardware | 0.3 | Draft |

**To start**: Invoke the BMAD orchestrator with Epic 0.
