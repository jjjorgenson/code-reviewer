# Prismasthesia - Project Brief

## Problem Statement

Music visualization—once a staple of media players like Winamp, Windows Media Player, and iTunes—has largely disappeared from modern streaming platforms. Spotify removed its hidden visualizer feature years ago, and in November 2024, deprecated the Audio Analysis API that third-party visualizers relied upon. Users who want immersive, audio-reactive visuals while listening to music have few options, and none that work seamlessly with Spotify on living room displays.

The core problem is threefold:
1. **No native solution exists** - Spotify offers no built-in visualizer for any platform
2. **API deprecation killed third-party options** - Projects like Kaleidosync that depended on Audio Analysis endpoints no longer function for new users
3. **Living room gap** - Existing mobile visualizer apps can't cast to TVs with proper audio sync

## Target Users

### Primary: Nostalgic Millennials & Gen-X Music Enthusiasts
- Age 30-50, grew up with Winamp/WMP visualizers
- Spotify Premium subscribers
- Own Chromecast or Chromecast-enabled smart TVs
- Host gatherings where ambient visuals enhance the experience
- Value aesthetic presentation of music

### Secondary: Party Hosts & Event Organizers
- Need background visuals for social events
- Want professional-looking displays without complex DJ software
- Prefer plug-and-play solutions over manual VJ work

### Tertiary: Focus/Ambient Listeners
- Use music for concentration or relaxation
- Appreciate subtle, non-distracting visual accompaniment
- Often work from home with secondary displays

## Success Metrics

### MVP Success Criteria

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Audio-visual latency** | < 100ms perceived delay | User testing, frame analysis |
| **Visualization frame rate** | 30+ FPS sustained | Performance monitoring on receiver |
| **Spotify auth success rate** | > 95% | Auth flow completion tracking |
| **Cast connection reliability** | > 90% first-attempt success | Connection event logging |
| **Visualization preset count** | 5+ distinct presets | Feature delivery |
| **App crash rate** | < 2% of sessions | Crash reporting |

### Post-MVP Growth Metrics

| Metric | Target | Timeframe |
|--------|--------|-----------|
| **Daily Active Users** | 1,000 | 3 months post-launch |
| **Session duration** | > 20 minutes average | Ongoing |
| **Cast sessions per user** | > 3 per week (active users) | Ongoing |
| **App Store rating** | > 4.0 stars | 6 months post-launch |
| **User retention (D7)** | > 30% | Ongoing |

## MVP Scope

### In Scope

1. **Spotify Authentication**
   - OAuth 2.0 PKCE flow for mobile
   - Token refresh handling
   - Premium account validation

2. **Chromecast Discovery & Connection**
   - Scan for available Cast devices
   - Establish sender-receiver connection
   - Handle disconnection/reconnection gracefully

3. **Custom Chromecast Receiver**
   - Spotify Web Playback SDK integration
   - Web Audio API FFT analysis pipeline
   - WebGL visualization rendering
   - 5 curated visualization presets

4. **Mobile Sender App (iOS + Android)**
   - Visualization preset selector
   - Basic playback controls (play/pause, skip, volume)
   - Now playing display (track, artist, album art)
   - Cast device picker

5. **Visualization Presets (MVP)**
   - Classic spectrum analyzer (bars)
   - Circular waveform
   - Particle field (bass-reactive)
   - Milkdrop-style generative (using Butterchurn)
   - Abstract geometry (Three.js)

### Out of Scope (MVP)

- User-created custom visualizations
- Visualization marketplace/sharing
- Multi-room/multi-cast support
- Apple AirPlay support
- Offline playback
- Social features (sharing, collaborative playlists)
- Apple Music / YouTube Music / other streaming services
- Audio recording or capture
- Spotify Free tier support (Web Playback SDK requires Premium)

## Constraints

### Technical Constraints

1. **Spotify Web Playback SDK requires Premium**
   - SDK only functions with Spotify Premium accounts
   - Free tier users cannot use the app's core functionality

2. **Chromecast receiver must be publicly hosted**
   - Google requires HTTPS-hosted receiver applications
   - Receiver must be registered in Cast SDK Developer Console
   - Application ID required for sender apps

3. **Web Audio API limitations on Chromecast**
   - Chrome version on Chromecast may lag behind desktop
   - Memory constraints on Chromecast hardware
   - No access to system audio (only Web Playback SDK stream)

4. **Spotify API rate limits**
   - Standard rate limits apply to playback control endpoints
   - Must implement backoff/retry logic

5. **No Audio Analysis API access**
   - Deprecated November 27, 2024 for new applications
   - Cannot access pre-computed beats, segments, or audio features
   - Must perform all analysis client-side via Web Audio API

### Business Constraints

1. **Spotify Developer Terms**
   - Must comply with Spotify Developer Terms of Service
   - Cannot modify or cache audio content
   - Must display Spotify branding per guidelines

2. **Google Cast SDK Terms**
   - Must register as Cast developer ($5 one-time fee)
   - Receiver app subject to Google review
   - Must follow Cast UX guidelines

3. **App Store Guidelines**
   - iOS: Must comply with Apple App Store Review Guidelines
   - Android: Must comply with Google Play Developer Policy
   - Both require privacy policy and data handling disclosure

### Resource Constraints

1. **Solo developer project** (initially)
2. **Budget: Bootstrap/minimal** - prioritize free/low-cost infrastructure
3. **Timeline: MVP in 8-12 weeks**

## Assumptions

### Technical Assumptions

1. Spotify Web Playback SDK will continue to be supported and available
2. Web Audio API AnalyserNode provides sufficient frequency resolution for compelling visualizations
3. Chromecast hardware can sustain 30+ FPS WebGL rendering with concurrent audio playback
4. React Native + react-native-google-cast provides stable Cast SDK integration
5. Butterchurn (Milkdrop WebGL port) performs adequately on Chromecast hardware

### Market Assumptions

1. Sufficient demand exists among Spotify Premium users for visualization features
2. Users are willing to use a third-party app alongside Spotify
3. The nostalgia factor for Winamp-style visualizers resonates with target demographic
4. Living room/TV casting is a desired use case (vs. phone-only)

### User Assumptions

1. Target users have Chromecast or compatible smart TVs
2. Users are comfortable with OAuth flows and granting third-party app access
3. Users understand Spotify Premium is required
4. Users have reliable home WiFi for casting

## Risks

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Spotify deprecates Web Playback SDK | Low | Critical | Monitor Spotify developer announcements; design for potential pivot to mic-based analysis |
| Chromecast WebGL performance insufficient | Medium | High | Test early on actual hardware; have fallback to simpler Canvas2D visualizations |
| Google rejects receiver app | Low | High | Follow Cast UX guidelines strictly; prepare appeal documentation |
| Low user adoption | Medium | Medium | Validate demand with landing page before full build; prioritize viral/shareable features |
| Spotify API rate limiting issues | Medium | Medium | Implement robust caching and backoff; minimize API calls |

## Open Questions

1. Should we support Chromecast with Google TV differently than standard Chromecast?
2. What's the minimum Chromecast hardware generation we'll support?
3. How do we handle Premium account verification gracefully in the UI?
4. Should visualization presets be bundled or downloaded on-demand?
5. What analytics/telemetry should we collect (respecting privacy)?
