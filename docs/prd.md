# Prismasthesia - Product Requirements Document (PRD)

## Document Info

| Field | Value |
|-------|-------|
| **Version** | 1.0 |
| **Status** | Draft |
| **Last Updated** | 2024-11-27 |
| **Author** | Jason |

---

## 1. Goals and Background

### 1.1 Background

Music visualization software has existed since the 1990s, with Winamp's AVS (Advanced Visualization Studio) and later Milkdrop becoming cultural touchstones for a generation of music listeners. These tools transformed audio into mesmerizing, beat-synchronized visual experiences that enhanced music appreciation.

Modern streaming platforms have largely abandoned this feature. Spotify briefly offered a hidden visualizer but removed it, and in November 2024, deprecated the Audio Analysis API that powered third-party visualization tools. This left a gap in the market for users who want immersive visual experiences with their streaming music.

Prismasthesia fills this gap by leveraging a custom Chromecast receiver architecture that performs real-time audio analysis using the Web Audio API, bypassing the need for Spotify's deprecated endpoints.

### 1.2 Product Vision

**For** Spotify Premium users **who** want immersive, audio-reactive visualizations on their TV, **Prismasthesia** is a mobile-controlled casting app **that** displays real-time Winamp-style visualizations synced to their music. **Unlike** defunct visualizers that relied on Spotify's deprecated APIs, **our product** performs on-device audio analysis for zero-latency synchronization.

### 1.3 Goals

| Goal | Description | Measure |
|------|-------------|---------|
| **G1** | Enable Spotify visualization on living room displays | Users can cast visualizations to Chromecast |
| **G2** | Achieve tight audio-visual synchronization | < 100ms perceived latency |
| **G3** | Deliver nostalgic yet modern visual aesthetic | 5+ distinct preset styles shipping at MVP |
| **G4** | Provide seamless mobile control experience | < 3 taps to start casting |
| **G5** | Maintain reliable playback | < 2% session crash rate |

### 1.4 Non-Goals

- Building a Spotify replacement or full-featured music player
- Supporting non-Spotify streaming services (MVP)
- User-generated visualization content (MVP)
- Monetization features (MVP)

---

## 2. Functional Requirements

### 2.1 Authentication & Authorization

| ID | Requirement | Priority |
|----|-------------|----------|
| **FR1** | The system SHALL authenticate users via Spotify OAuth 2.0 with PKCE flow | P0 |
| **FR2** | The system SHALL securely store and refresh Spotify access tokens | P0 |
| **FR3** | The system SHALL validate that the authenticated user has Spotify Premium | P0 |
| **FR4** | The system SHALL provide clear messaging when non-Premium users attempt to use casting features | P0 |
| **FR5** | The system SHALL allow users to sign out and revoke Spotify access | P1 |

### 2.2 Device Discovery & Casting

| ID | Requirement | Priority |
|----|-------------|----------|
| **FR6** | The system SHALL discover available Chromecast devices on the local network | P0 |
| **FR7** | The system SHALL display discovered Cast devices in a selection UI | P0 |
| **FR8** | The system SHALL establish a Cast session with the selected device | P0 |
| **FR9** | The system SHALL load the custom receiver application on the Chromecast | P0 |
| **FR10** | The system SHALL transfer Spotify authentication to the receiver | P0 |
| **FR11** | The system SHALL handle Cast session disconnection gracefully | P0 |
| **FR12** | The system SHALL allow users to stop casting and disconnect | P1 |
| **FR13** | The system SHALL automatically reconnect to last-used Cast device | P2 |

### 2.3 Audio Playback (Receiver)

| ID | Requirement | Priority |
|----|-------------|----------|
| **FR14** | The receiver SHALL initialize Spotify Web Playback SDK with transferred credentials | P0 |
| **FR15** | The receiver SHALL register as an active Spotify Connect device | P0 |
| **FR16** | The receiver SHALL play audio through the Chromecast's audio output | P0 |
| **FR17** | The receiver SHALL respond to play/pause commands from the sender | P0 |
| **FR18** | The receiver SHALL respond to skip next/previous commands from the sender | P0 |
| **FR19** | The receiver SHALL respond to volume adjustment commands | P1 |
| **FR20** | The receiver SHALL report current playback state to the sender | P0 |
| **FR21** | The receiver SHALL handle Spotify playback errors gracefully | P1 |

### 2.4 Audio Analysis (Receiver)

| ID | Requirement | Priority |
|----|-------------|----------|
| **FR22** | The receiver SHALL connect Web Audio API AnalyserNode to the Spotify audio stream | P0 |
| **FR23** | The receiver SHALL perform FFT analysis at minimum 30Hz update rate | P0 |
| **FR24** | The receiver SHALL compute frequency band energy levels (sub-bass through high) | P0 |
| **FR25** | The receiver SHALL detect beat events based on bass energy transients | P0 |
| **FR26** | The receiver SHALL apply smoothing to frequency data for visual stability | P1 |
| **FR27** | The receiver SHALL normalize audio levels for consistent visualization intensity | P1 |

### 2.5 Visualization Rendering (Receiver)

| ID | Requirement | Priority |
|----|-------------|----------|
| **FR28** | The receiver SHALL render visualizations using WebGL | P0 |
| **FR29** | The receiver SHALL support multiple visualization preset types | P0 |
| **FR30** | The receiver SHALL render at minimum 30 FPS | P0 |
| **FR31** | The receiver SHALL display the currently selected visualization preset | P0 |
| **FR32** | The receiver SHALL switch visualization presets on sender command | P0 |
| **FR33** | The receiver SHALL render visualizations fullscreen without UI chrome | P0 |
| **FR34** | The receiver SHALL display track info overlay on request | P2 |

### 2.6 Visualization Presets

| ID | Requirement | Priority |
|----|-------------|----------|
| **FR35** | The system SHALL include a classic spectrum analyzer (bar) visualization | P0 |
| **FR36** | The system SHALL include a circular/radial waveform visualization | P0 |
| **FR37** | The system SHALL include a particle field visualization reactive to bass | P0 |
| **FR38** | The system SHALL include a Milkdrop-style generative visualization (Butterchurn) | P1 |
| **FR39** | The system SHALL include an abstract geometry visualization (Three.js) | P1 |
| **FR40** | Each preset SHALL respond distinctly to audio frequency bands | P0 |

### 2.7 Mobile App UI (Sender)

| ID | Requirement | Priority |
|----|-------------|----------|
| **FR41** | The app SHALL display a home screen with Cast connection status | P0 |
| **FR42** | The app SHALL provide a Cast device picker accessible from main UI | P0 |
| **FR43** | The app SHALL display now playing information (track, artist, album art) | P0 |
| **FR44** | The app SHALL provide playback controls (play/pause, skip, previous) | P0 |
| **FR45** | The app SHALL provide volume control | P1 |
| **FR46** | The app SHALL display visualization preset thumbnails for selection | P0 |
| **FR47** | The app SHALL indicate the currently active visualization preset | P0 |
| **FR48** | The app SHALL allow preset selection via tap | P0 |
| **FR49** | The app SHALL display error states with actionable messaging | P1 |
| **FR50** | The app SHALL support dark mode | P2 |

---

## 3. Non-Functional Requirements

### 3.1 Performance

| ID | Requirement | Target |
|----|-------------|--------|
| **NFR1** | Visualization frame rate | ≥ 30 FPS sustained on Chromecast 3rd gen+ |
| **NFR2** | Audio-visual sync latency | < 100ms perceived delay |
| **NFR3** | FFT analysis update rate | ≥ 30 Hz |
| **NFR4** | App cold start time | < 3 seconds to interactive (mobile) |
| **NFR5** | Cast connection time | < 5 seconds from selection to visualization |
| **NFR6** | Receiver load time | < 4 seconds from cast initiation |

### 3.2 Reliability

| ID | Requirement | Target |
|----|-------------|--------|
| **NFR7** | Mobile app crash rate | < 2% of sessions |
| **NFR8** | Receiver crash rate | < 1% of casting sessions |
| **NFR9** | Cast connection success rate | > 90% first attempt |
| **NFR10** | Spotify auth success rate | > 95% |
| **NFR11** | Session recovery | Resume within 10s after network hiccup |

### 3.3 Scalability

| ID | Requirement | Notes |
|----|-------------|-------|
| **NFR12** | Receiver hosting | Support 10,000+ concurrent receiver instances |
| **NFR13** | Static asset delivery | CDN-backed for global low-latency loading |

### 3.4 Security

| ID | Requirement |
|----|-------------|
| **NFR14** | Spotify tokens SHALL be stored using platform-secure storage (Keychain/Keystore) |
| **NFR15** | Receiver application SHALL be served over HTTPS only |
| **NFR16** | Token transfer to receiver SHALL use secure Cast messaging channel |
| **NFR17** | No Spotify credentials SHALL be logged or transmitted to third parties |
| **NFR18** | The system SHALL not store or transmit audio content |

### 3.5 Compatibility

| ID | Requirement |
|----|-------------|
| **NFR19** | Mobile app SHALL support iOS 15+ |
| **NFR20** | Mobile app SHALL support Android 10+ (API 29+) |
| **NFR21** | Receiver SHALL support Chromecast 3rd generation and newer |
| **NFR22** | Receiver SHALL support Chromecast with Google TV |
| **NFR23** | Receiver SHALL support Chromecast Ultra |

### 3.6 Usability

| ID | Requirement |
|----|-------------|
| **NFR24** | Core flow (auth → cast → visualize) SHALL complete in < 5 taps |
| **NFR25** | Preset switching SHALL complete in < 2 taps from main screen |
| **NFR26** | Error messages SHALL include suggested remediation actions |
| **NFR27** | UI text SHALL be legible at arm's length on mobile |

### 3.7 Maintainability

| ID | Requirement |
|----|-------------|
| **NFR28** | Visualization presets SHALL be modular and independently deployable |
| **NFR29** | Receiver updates SHALL not require mobile app updates |
| **NFR30** | Codebase SHALL maintain > 70% test coverage for business logic |

---

## 4. Epics

### Epic 1: Authentication & Onboarding

**Description:** Enable users to authenticate with Spotify and onboard to the app.

| Story ID | User Story | Acceptance Criteria |
|----------|------------|---------------------|
| **E1-S1** | As a new user, I want to sign in with my Spotify account so I can use the app | - OAuth flow completes successfully<br>- Tokens stored securely<br>- User lands on home screen |
| **E1-S2** | As a returning user, I want to stay signed in so I don't have to authenticate every time | - App uses refresh token on launch<br>- No login prompt if valid session exists |
| **E1-S3** | As a non-Premium user, I want clear feedback about why I can't cast | - Premium check runs after auth<br>- Friendly message explains requirement<br>- Link to Spotify Premium upsell |
| **E1-S4** | As a user, I want to sign out and revoke access | - Sign out clears local tokens<br>- Confirms revocation with Spotify |

### Epic 2: Cast Discovery & Connection

**Description:** Enable users to discover and connect to Chromecast devices.

| Story ID | User Story | Acceptance Criteria |
|----------|------------|---------------------|
| **E2-S1** | As a user, I want to see available Cast devices on my network | - Device list populates within 5s<br>- Device names displayed clearly<br>- Refresh option available |
| **E2-S2** | As a user, I want to select a Cast device to start casting | - Tap initiates connection<br>- Loading state shown<br>- Receiver launches on TV |
| **E2-S3** | As a user, I want to disconnect from a Cast device | - Stop casting button available<br>- Clean disconnection<br>- App returns to non-casting state |
| **E2-S4** | As a user, I want automatic reconnection if casting is interrupted | - Detects disconnection<br>- Attempts reconnect silently<br>- Notifies if reconnection fails |

### Epic 3: Receiver - Spotify Playback

**Description:** Enable Spotify audio playback on the Chromecast receiver.

| Story ID | User Story | Acceptance Criteria |
|----------|------------|---------------------|
| **E3-S1** | As the system, the receiver should initialize Spotify playback | - Web Playback SDK loads<br>- Device registers with Spotify Connect<br>- Receiver appears as playback device |
| **E3-S2** | As a user, I want music to play through my TV speakers | - Audio routes to Chromecast output<br>- Volume levels appropriate<br>- No audio artifacts |
| **E3-S3** | As a user, I want to control playback from my phone | - Play/pause reflected on TV<br>- Skip commands work<br>- < 500ms command latency |
| **E3-S4** | As a user, I want to see what's playing | - Now playing info sent to mobile app<br>- Track changes reflected in real-time |

### Epic 4: Receiver - Audio Analysis

**Description:** Enable real-time audio analysis for visualization driving.

| Story ID | User Story | Acceptance Criteria |
|----------|------------|---------------------|
| **E4-S1** | As the system, the receiver should analyze audio in real-time | - AnalyserNode connected to audio stream<br>- FFT data extracted per frame<br>- No audio quality degradation |
| **E4-S2** | As the system, frequency bands should be computed | - Sub-bass through high bands calculated<br>- Logarithmic frequency mapping applied<br>- Values normalized 0-1 |
| **E4-S3** | As the system, beats should be detected | - Bass transients identified<br>- Beat events emitted<br>- False positive rate < 10% |

### Epic 5: Receiver - Visualization Rendering

**Description:** Render audio-reactive visualizations on the Chromecast.

| Story ID | User Story | Acceptance Criteria |
|----------|------------|---------------------|
| **E5-S1** | As a user, I want to see visualizations react to my music | - Visuals sync with audio<br>- Frequency bands drive visual elements<br>- Beats trigger visual events |
| **E5-S2** | As a user, I want smooth, high-quality visuals | - 30+ FPS maintained<br>- No stuttering or tearing<br>- Full 1080p rendering |
| **E5-S3** | As a user, I want to switch between visualization styles | - Preset command received from sender<br>- Transition occurs smoothly<br>- New preset renders correctly |
| **E5-S4** | As a user, I want fullscreen immersive visuals | - No UI chrome on receiver<br>- Edge-to-edge rendering<br>- TV-safe margins respected |

### Epic 6: Visualization Presets

**Description:** Implement the MVP visualization preset library.

| Story ID | User Story | Acceptance Criteria |
|----------|------------|---------------------|
| **E6-S1** | Implement spectrum analyzer (bars) preset | - Vertical bars represent frequency bins<br>- Logarithmic frequency distribution<br>- Smooth animation with decay |
| **E6-S2** | Implement circular waveform preset | - Radial waveform display<br>- Reacts to mid/high frequencies<br>- Rotates based on overall energy |
| **E6-S3** | Implement particle field preset | - Particles spawned on bass hits<br>- Particle movement driven by audio<br>- Pleasing color palette |
| **E6-S4** | Implement Milkdrop preset (Butterchurn) | - Butterchurn library integrated<br>- Classic presets available<br>- Smooth parameter transitions |
| **E6-S5** | Implement abstract geometry preset | - Three.js geometry shapes<br>- Scale/rotation driven by audio<br>- Post-processing effects |

### Epic 7: Mobile App UI

**Description:** Build the mobile sender application interface.

| Story ID | User Story | Acceptance Criteria |
|----------|------------|---------------------|
| **E7-S1** | As a user, I want a clear home screen showing my current state | - Cast status visible<br>- Now playing shown when active<br>- Clear CTAs based on state |
| **E7-S2** | As a user, I want to easily access playback controls | - Play/pause button prominent<br>- Skip buttons accessible<br>- Volume slider available |
| **E7-S3** | As a user, I want to browse and select visualization presets | - Preset grid with thumbnails<br>- Current selection highlighted<br>- One-tap selection |
| **E7-S4** | As a user, I want the app to look modern and polished | - Consistent design language<br>- Smooth animations<br>- Dark mode support |

---

## 5. User Flows

### 5.1 First-Time User Flow

```
[App Launch] 
    → [Welcome Screen]
    → [Sign in with Spotify Button]
    → [Spotify OAuth (Browser/WebView)]
    → [Authorization Grant]
    → [Premium Check]
        → IF Premium: [Home Screen]
        → IF Free: [Premium Required Screen] → [Link to Spotify]
```

### 5.2 Start Casting Flow

```
[Home Screen]
    → [Tap Cast Button]
    → [Device Picker Modal]
    → [Select Device]
    → [Connecting State]
    → [Receiver Loads on TV]
    → [Spotify Handshake]
    → [Visualization Starts]
    → [Home Screen (Casting Active)]
```

### 5.3 Change Visualization Flow

```
[Home Screen (Casting)]
    → [Scroll to Presets Section]
    → [Tap Preset Thumbnail]
    → [Preset Command Sent]
    → [TV Transitions to New Preset]
    → [Selection State Updates]
```

---

## 6. Wireframes

*Note: Wireframes to be created in design phase. Key screens:*

1. **Welcome/Onboarding** - Spotify sign-in CTA
2. **Home (Not Casting)** - Cast button prominent, recent tracks
3. **Home (Casting)** - Now playing, playback controls, preset selector
4. **Device Picker** - List of discovered Cast devices
5. **Settings** - Sign out, about, support
6. **Premium Required** - Friendly upgrade prompt

---

## 7. Dependencies

| Dependency | Type | Risk Level |
|------------|------|------------|
| Spotify Web Playback SDK | External API | Medium |
| Spotify Web API | External API | Low |
| Google Cast SDK | External SDK | Low |
| Butterchurn Library | Open Source | Low |
| Three.js | Open Source | Low |
| react-native-google-cast | Open Source | Medium |

---

## 8. Release Criteria

### MVP Launch Checklist

- [ ] All P0 functional requirements implemented
- [ ] All NFRs meeting target thresholds
- [ ] iOS app approved in App Store
- [ ] Android app approved in Play Store
- [ ] Cast receiver registered and approved
- [ ] Privacy policy published
- [ ] Terms of service published
- [ ] Spotify app approved for extended quota
- [ ] Error monitoring configured
- [ ] Analytics instrumented
- [ ] Support channel established
