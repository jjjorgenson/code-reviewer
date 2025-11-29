# Epic 0: Chromecast Web Audio API Validation

## Goal

Validate that Web Audio API `AnalyserNode.getByteFrequencyData()` returns real frequency data on Chromecast hardware before committing to the Prismasthesia architecture.

## Business Value

- **Risk Mitigation**: Confirms core technical assumption before investing in full development
- **Architecture Decision Gate**: Go/No-Go for Chromecast-based visualization approach
- **Fallback Planning**: If test fails, enables pivot to alternative architectures early

## Stories

| Story | Title | Description |
|-------|-------|-------------|
| 0.1 | Create CAF Test Receiver | Build receiver.html with Web Audio API pipeline and debug UI |
| 0.2 | Create Setup Documentation | Write README.md with deployment and testing instructions |
| 0.3 | Execute Hardware Test | Deploy, test on Chromecast, document Go/No-Go decision |

## Requirements

### R0.1: Test Receiver Implementation
The test receiver must:
- Load Cast Application Framework (CAF) v3
- Play audio via HTML5 `<audio>` element
- Connect Web Audio API pipeline: `<audio> → MediaElementSourceNode → AnalyserNode → Destination`
- Display real-time debug information on screen
- Show visual bar graph responding to FFT data
- Log frequency data to console for remote debugging

### R0.2: Setup Documentation
Documentation must cover:
- Prerequisites (Cast Developer Console, device registration, HTTPS hosting)
- Step-by-step deployment instructions
- Remote debugging setup via Chrome DevTools
- Clear success/failure criteria

### R0.3: Test Execution & Decision
Test must:
- Run on physical Chromecast hardware
- Capture evidence (screenshots, console logs)
- Document Go/No-Go decision with rationale
- If No-Go: recommend fallback approach

## Success Criteria

- [ ] Test receiver loads successfully on Chromecast
- [ ] Visual feedback displays FFT analysis results
- [ ] Clear Go/No-Go decision documented with evidence

## Dependencies

- Google Cast Developer Console account ($5 one-time fee)
- Chromecast device with serial number registered as development device
- HTTPS hosting solution (ngrok, Cloudflare Pages, or Vercel)

## Technical Context

### Web Audio API Pipeline
```
<audio element>
    ↓
MediaElementSourceNode
    ↓
AnalyserNode (FFT analysis)
    ↓
AudioContext.destination (speakers)
```

### Key API Calls
- `audioContext.createMediaElementSource(audioElement)`
- `audioContext.createAnalyser()`
- `analyser.getByteFrequencyData(dataArray)`

### Chromecast Runtime
- Chrome-based browser environment
- CAF v3 provides Cast receiver framework
- Web Audio API should be available but needs validation

## Fallback Options (If Test Fails)

1. **Mic-based analysis** - Use device microphone to capture TV audio
2. **Pre-computed analysis** - Analyze on mobile, send data to receiver
3. **Sender-side visualization** - Render on phone, cast as video
4. **Alternative hardware** - Target Chromecast with Google TV (Android)
5. **Abandon Chromecast** - Pivot to web-only or desktop app

## References

- [Source: test/chromecast-audio-test/PLAN.md]
- [Source: docs/architecture.md#receiver-architecture]
