# Prismasthesia - Architecture Document

## Document Info

| Field | Value |
|-------|-------|
| **Version** | 1.0 |
| **Status** | Draft |
| **Last Updated** | 2024-11-27 |

---

## 1. Tech Stack

### 1.1 Mobile Sender App

| Component | Technology | Version | Justification |
|-----------|------------|---------|---------------|
| **Framework** | React Native | 0.73+ | Cross-platform, developer familiarity |
| **Language** | TypeScript | 5.3+ | Type safety, better DX |
| **Cast SDK** | react-native-google-cast | 4.8+ | Official Cast SDK bindings |
| **Navigation** | React Navigation | 6.x | Industry standard for RN |
| **State Management** | Zustand | 4.x | Lightweight, minimal boilerplate |
| **HTTP Client** | Axios | 1.6+ | Interceptors for token refresh |
| **Secure Storage** | react-native-keychain | 8.x | Platform-native secure storage |
| **UI Components** | Custom + React Native Paper | 5.x | Material Design foundation |

### 1.2 Chromecast Receiver

| Component | Technology | Version | Justification |
|-----------|------------|---------|---------------|
| **Runtime** | Cast Application Framework (CAF) | v3 | Required for custom receivers |
| **Audio Playback** | Spotify Web Playback SDK | 1.x | Only way to play Spotify in browser context |
| **Audio Analysis** | Web Audio API | Native | Real-time FFT access |
| **2D Rendering** | Canvas 2D API | Native | Fallback for simple visuals |
| **3D Rendering** | Three.js | 0.160+ | WebGL abstraction, wide support |
| **Milkdrop Engine** | Butterchurn | 3.x | MIT-licensed Milkdrop port |
| **Shader Support** | GLSL | ES 3.0 | Native WebGL shaders |
| **Build Tool** | Vite | 5.x | Fast builds, ES modules |
| **Language** | TypeScript | 5.3+ | Consistency with mobile app |

### 1.3 Infrastructure

| Component | Technology | Justification |
|-----------|------------|---------------|
| **Receiver Hosting** | AWS CloudFront + S3 | Global CDN, HTTPS, low cost |
| **Domain/SSL** | AWS Certificate Manager | Free SSL certificates |
| **CI/CD** | GitHub Actions | Integration with repo |
| **Monitoring** | Sentry | Error tracking across platforms |
| **Analytics** | Mixpanel (or PostHog) | Event tracking, privacy-focused |

### 1.4 Development Tools

| Tool | Purpose |
|------|---------|
| **Expo** | React Native development workflow |
| **Cast Developer Console** | Receiver app registration |
| **Spotify Developer Dashboard** | App credentials, quota management |
| **Chrome DevTools** | Remote debugging of receiver |

---

## 2. System Architecture

### 2.1 High-Level Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              USER'S HOME                                 │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ┌──────────────┐         WiFi            ┌──────────────────────┐    │
│   │              │◄──────────────────────►│                      │    │
│   │   Mobile     │    Cast Protocol        │     Chromecast       │    │
│   │   App        │                         │     Device           │    │
│   │   (Sender)   │                         │     (Receiver)       │    │
│   │              │                         │                      │    │
│   └──────┬───────┘                         └──────────┬───────────┘    │
│          │                                            │                │
└──────────┼────────────────────────────────────────────┼────────────────┘
           │                                            │
           │ HTTPS                                      │ HTTPS
           ▼                                            ▼
┌──────────────────────┐                    ┌──────────────────────────┐
│                      │                    │                          │
│   Spotify Web API    │                    │   Spotify Web Playback   │
│   (Metadata, Auth)   │                    │   SDK + Connect          │
│                      │                    │                          │
└──────────────────────┘                    └──────────────────────────┘
                                                        │
                                                        │ Audio Stream
                                                        ▼
                                            ┌──────────────────────────┐
                                            │                          │
                                            │   CDN (CloudFront)       │
                                            │   Hosts Receiver App     │
                                            │                          │
                                            └──────────────────────────┘
```

### 2.2 Component Architecture - Mobile App

```
┌─────────────────────────────────────────────────────────────────┐
│                        Mobile App (Sender)                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    Presentation Layer                    │    │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐    │    │
│  │  │  Home   │  │ Device  │  │ Preset  │  │Settings │    │    │
│  │  │ Screen  │  │ Picker  │  │Selector │  │ Screen  │    │    │
│  │  └────┬────┘  └────┬────┘  └────┬────┘  └────┬────┘    │    │
│  └───────┼────────────┼────────────┼────────────┼──────────┘    │
│          │            │            │            │                │
│  ┌───────┴────────────┴────────────┴────────────┴──────────┐    │
│  │                     State Layer (Zustand)                │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐               │    │
│  │  │  Auth    │  │  Cast    │  │ Playback │               │    │
│  │  │  Store   │  │  Store   │  │  Store   │               │    │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────┘               │    │
│  └───────┼─────────────┼─────────────┼──────────────────────┘    │
│          │             │             │                           │
│  ┌───────┴─────────────┴─────────────┴──────────────────────┐    │
│  │                     Service Layer                         │    │
│  │  ┌───────────┐  ┌───────────┐  ┌───────────┐             │    │
│  │  │  Spotify  │  │   Cast    │  │  Secure   │             │    │
│  │  │  Service  │  │  Service  │  │  Storage  │             │    │
│  │  └───────────┘  └───────────┘  └───────────┘             │    │
│  └───────────────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 2.3 Component Architecture - Receiver

```
┌─────────────────────────────────────────────────────────────────┐
│                    Chromecast Receiver App                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    Cast Message Handler                  │    │
│  │         (Commands from Sender: preset, play, etc.)       │    │
│  └─────────────────────────┬───────────────────────────────┘    │
│                            │                                     │
│         ┌──────────────────┼──────────────────┐                 │
│         │                  │                  │                 │
│         ▼                  ▼                  ▼                 │
│  ┌─────────────┐   ┌─────────────┐   ┌─────────────────┐       │
│  │   Spotify   │   │   Audio     │   │  Visualization  │       │
│  │   Playback  │   │   Analyzer  │   │    Engine       │       │
│  │   Manager   │   │             │   │                 │       │
│  └──────┬──────┘   └──────┬──────┘   └────────┬────────┘       │
│         │                 │                   │                 │
│         │  Audio Stream   │                   │                 │
│         └────────────────►│                   │                 │
│                           │   AudioData       │                 │
│                           └──────────────────►│                 │
│                                               │                 │
│  ┌────────────────────────────────────────────┼────────────────┐│
│  │                Preset Registry              │                ││
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐   │                ││
│  │  │ Spectrum │ │ Circular │ │ Particle │   │◄───────────────┘│
│  │  │ Analyzer │ │ Waveform │ │  Field   │   │                 │
│  │  └──────────┘ └──────────┘ └──────────┘   │                 │
│  │  ┌──────────┐ ┌──────────┐                │                 │
│  │  │Butterchurn│ │ Geometry │                │                 │
│  │  │ (Milkdrop)│ │ (Three)  │                │                 │
│  │  └──────────┘ └──────────┘                │                 │
│  └────────────────────────────────────────────┘                 │
│                            │                                     │
│                            ▼                                     │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                   WebGL Render Target                    │    │
│  │                      (Full Screen)                       │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 2.4 Data Flow - Audio Analysis Pipeline

```
┌────────────────────────────────────────────────────────────────────────┐
│                        Audio Analysis Pipeline                          │
└────────────────────────────────────────────────────────────────────────┘

  Spotify Web        MediaElement           Web Audio API
  Playback SDK         Source                  Graph
       │                  │                      │
       ▼                  ▼                      ▼
┌─────────────┐    ┌─────────────┐    ┌──────────────────┐
│   Audio     │───►│  <audio>    │───►│  AudioContext    │
│   Stream    │    │  Element    │    │                  │
└─────────────┘    └─────────────┘    │  ┌────────────┐  │
                                      │  │MediaElement│  │
                                      │  │SourceNode │  │
                                      │  └─────┬──────┘  │
                                      │        │         │
                                      │        ▼         │
                                      │  ┌────────────┐  │
                                      │  │ Analyser   │  │
                                      │  │   Node     │  │
                                      │  │ (FFT 2048) │  │
                                      │  └─────┬──────┘  │
                                      │        │         │
                                      │        ▼         │
                                      │  ┌────────────┐  │
                                      │  │Destination │  │
                                      │  │   Node     │  │
                                      │  └────────────┘  │
                                      └──────────────────┘
                                               │
                                               ▼
                                      ┌──────────────────┐
                                      │  Frequency Data  │
                                      │  (Uint8Array)    │
                                      │  1024 bins       │
                                      └────────┬─────────┘
                                               │
                            ┌──────────────────┼──────────────────┐
                            │                  │                  │
                            ▼                  ▼                  ▼
                    ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
                    │ Band Energy  │  │    Beat      │  │  Waveform    │
                    │  Extraction  │  │  Detection   │  │    Data      │
                    │              │  │              │  │              │
                    │ - Sub-bass   │  │ - Threshold  │  │ - Time       │
                    │ - Bass       │  │ - Debounce   │  │   domain     │
                    │ - Low-mid    │  │ - Event      │  │   samples    │
                    │ - Mid        │  │              │  │              │
                    │ - High-mid   │  │              │  │              │
                    │ - High       │  │              │  │              │
                    └──────┬───────┘  └──────┬───────┘  └──────┬───────┘
                           │                 │                 │
                           └─────────────────┼─────────────────┘
                                             │
                                             ▼
                                    ┌─────────────────┐
                                    │   AudioData     │
                                    │   Object        │
                                    │                 │
                                    │ {               │
                                    │   bands: [...], │
                                    │   beat: bool,   │
                                    │   waveform: []  │
                                    │ }               │
                                    └────────┬────────┘
                                             │
                                             ▼
                                    ┌─────────────────┐
                                    │  Visualization  │
                                    │     Engine      │
                                    └─────────────────┘
```

---

## 3. Design Patterns

### 3.1 Mobile App Patterns

| Pattern | Application |
|---------|-------------|
| **Repository Pattern** | SpotifyService abstracts API calls |
| **Observer Pattern** | Zustand stores notify UI of state changes |
| **Facade Pattern** | CastService wraps react-native-google-cast complexity |
| **Strategy Pattern** | Different auth flows (iOS vs Android token handling) |

### 3.2 Receiver Patterns

| Pattern | Application |
|---------|-------------|
| **Plugin Architecture** | Visualization presets as self-contained modules |
| **Pipeline Pattern** | Audio data flows through analysis stages |
| **State Machine** | Receiver states: IDLE → LOADING → PLAYING → ERROR |
| **Factory Pattern** | PresetFactory creates visualization instances by type |

### 3.3 Visualization Preset Interface

```typescript
interface VisualizationPreset {
  id: string;
  name: string;
  thumbnail: string;
  
  // Lifecycle
  init(canvas: HTMLCanvasElement): Promise<void>;
  dispose(): void;
  
  // Rendering
  render(audioData: AudioData, deltaTime: number): void;
  
  // Optional configuration
  config?: PresetConfig;
}

interface AudioData {
  // Frequency bands (normalized 0-1)
  bands: {
    subBass: number;    // 20-60 Hz
    bass: number;       // 60-250 Hz
    lowMid: number;     // 250-500 Hz
    mid: number;        // 500-2000 Hz
    highMid: number;    // 2000-4000 Hz
    high: number;       // 4000-20000 Hz
  };
  
  // Beat detection
  beat: boolean;
  beatIntensity: number;
  
  // Raw data
  frequencyData: Uint8Array;
  waveformData: Uint8Array;
  
  // Metadata
  timestamp: number;
}
```

---

## 4. API Specifications

### 4.1 Cast Message Protocol

Messages between Sender and Receiver use the Cast custom messaging channel.

**Namespace:** `urn:x-cast:com.prismasthesia.control`

#### 4.1.1 Sender → Receiver Messages

```typescript
// Initialize with Spotify credentials
interface InitMessage {
  type: 'INIT';
  payload: {
    accessToken: string;
    refreshToken: string;
    expiresAt: number;
  };
}

// Select visualization preset
interface PresetMessage {
  type: 'SET_PRESET';
  payload: {
    presetId: string;
  };
}

// Playback control
interface PlaybackMessage {
  type: 'PLAYBACK';
  payload: {
    action: 'PLAY' | 'PAUSE' | 'NEXT' | 'PREVIOUS';
  };
}

// Volume control
interface VolumeMessage {
  type: 'VOLUME';
  payload: {
    level: number; // 0-100
  };
}

// Toggle track info overlay
interface OverlayMessage {
  type: 'OVERLAY';
  payload: {
    show: boolean;
  };
}
```

#### 4.1.2 Receiver → Sender Messages

```typescript
// Receiver ready
interface ReadyMessage {
  type: 'READY';
  payload: {
    presets: PresetInfo[];
  };
}

// Playback state update
interface StateMessage {
  type: 'STATE';
  payload: {
    isPlaying: boolean;
    track: {
      id: string;
      name: string;
      artist: string;
      album: string;
      albumArt: string;
      duration: number;
      position: number;
    } | null;
    preset: string;
    volume: number;
  };
}

// Error notification
interface ErrorMessage {
  type: 'ERROR';
  payload: {
    code: string;
    message: string;
    recoverable: boolean;
  };
}
```

### 4.2 Spotify API Usage

#### 4.2.1 Authorization Endpoints

| Endpoint | Purpose |
|----------|---------|
| `GET /authorize` | Initiate OAuth flow |
| `POST /api/token` | Exchange code for tokens |
| `POST /api/token` (refresh) | Refresh access token |

**Scopes Required:**
```
streaming
user-read-email
user-read-private
user-read-playback-state
user-modify-playback-state
```

#### 4.2.2 Web API Endpoints Used

| Endpoint | Purpose | Rate Limit |
|----------|---------|------------|
| `GET /me` | Get current user profile | Standard |
| `GET /me/player` | Get current playback state | Standard |
| `PUT /me/player/play` | Start/resume playback | Standard |
| `PUT /me/player/pause` | Pause playback | Standard |
| `POST /me/player/next` | Skip to next track | Standard |
| `POST /me/player/previous` | Skip to previous track | Standard |
| `PUT /me/player/volume` | Set volume | Standard |

### 4.3 Web Playback SDK Events

| Event | Trigger | Handler Action |
|-------|---------|----------------|
| `ready` | SDK initialized | Send READY to sender |
| `not_ready` | Device went offline | Attempt reconnect |
| `player_state_changed` | Playback state changed | Send STATE to sender |
| `initialization_error` | SDK init failed | Send ERROR to sender |
| `authentication_error` | Token invalid | Request token refresh |
| `account_error` | Non-Premium account | Send ERROR to sender |
| `playback_error` | Playback failed | Send ERROR to sender |

---

## 5. Database Schema

### 5.1 Overview

Prismasthesia is primarily a stateless application. The mobile app stores minimal persistent data locally, and the receiver maintains no persistent state.

### 5.2 Local Storage - Mobile App

```typescript
// Secure Storage (Keychain/Keystore)
interface SecureStorage {
  spotify_access_token: string;
  spotify_refresh_token: string;
  spotify_expires_at: number;  // Unix timestamp
}

// AsyncStorage (non-sensitive)
interface LocalStorage {
  // User preferences
  preferences: {
    lastPresetId: string;
    lastCastDeviceId: string | null;
    darkMode: 'system' | 'light' | 'dark';
  };
  
  // Cached data
  cache: {
    userProfile: SpotifyUserProfile | null;
    presetThumbnails: Record<string, string>;
  };
  
  // App state
  app: {
    onboardingComplete: boolean;
    lastVersion: string;
  };
}
```

### 5.3 Receiver Session State

```typescript
// In-memory only (cleared on receiver close)
interface ReceiverState {
  // Auth
  spotifyToken: string | null;
  tokenExpiry: number | null;
  
  // Playback
  player: Spotify.Player | null;
  deviceId: string | null;
  isPlaying: boolean;
  currentTrack: SpotifyTrack | null;
  
  // Visualization
  activePreset: string;
  presets: Map<string, VisualizationPreset>;
  
  // Audio analysis
  audioContext: AudioContext | null;
  analyser: AnalyserNode | null;
}
```

### 5.4 Analytics Events (If Implemented)

```typescript
interface AnalyticsEvent {
  event: string;
  timestamp: number;
  sessionId: string;
  properties: Record<string, unknown>;
}

// Key events to track
type EventTypes =
  | 'app_opened'
  | 'spotify_auth_started'
  | 'spotify_auth_completed'
  | 'spotify_auth_failed'
  | 'cast_started'
  | 'cast_connected'
  | 'cast_disconnected'
  | 'cast_failed'
  | 'preset_changed'
  | 'playback_started'
  | 'playback_paused'
  | 'session_duration';
```

---

## 6. Integration Points

### 6.1 Spotify Integration

```
┌─────────────────────────────────────────────────────────────────┐
│                      Spotify Integration                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Mobile App                          Chromecast Receiver         │
│  ┌────────────────┐                  ┌────────────────┐         │
│  │                │                  │                │         │
│  │  OAuth 2.0     │  ──tokens───►    │  Web Playback  │         │
│  │  PKCE Flow     │                  │  SDK           │         │
│  │                │                  │                │         │
│  │  Web API       │                  │  Spotify       │         │
│  │  (metadata)    │                  │  Connect       │         │
│  │                │                  │                │         │
│  └───────┬────────┘                  └───────┬────────┘         │
│          │                                   │                   │
│          │ HTTPS                             │ WebSocket         │
│          ▼                                   ▼                   │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │              Spotify Platform Services                   │    │
│  │  - Authorization Server (accounts.spotify.com)          │    │
│  │  - Web API (api.spotify.com)                            │    │
│  │  - Playback Delivery (streaming)                        │    │
│  │  - Connect Service (device coordination)                │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

**Configuration Required:**
- Spotify Developer Application
- Client ID (public, bundled in app)
- Redirect URI registered for OAuth
- Web Playback SDK allowed origins

### 6.2 Google Cast Integration

```
┌─────────────────────────────────────────────────────────────────┐
│                      Google Cast Integration                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Mobile App                          Chromecast Device           │
│  ┌────────────────┐                  ┌────────────────┐         │
│  │                │   mDNS/SSDP      │                │         │
│  │  Cast SDK      │ ◄─discovery──    │  Cast Runtime  │         │
│  │  (Sender)      │                  │                │         │
│  │                │  ──session───►   │  Loads         │         │
│  │                │                  │  Receiver URL  │         │
│  │                │  ◄──messages──►  │                │         │
│  └────────────────┘                  └───────┬────────┘         │
│                                              │                   │
│                                              │ HTTPS             │
│                                              ▼                   │
│                                      ┌────────────────┐         │
│                                      │  CDN           │         │
│                                      │  (Receiver     │         │
│                                      │   Hosting)     │         │
│                                      └────────────────┘         │
│                                                                  │
│  Cast Developer Console                                          │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  - Application ID registration                          │    │
│  │  - Receiver URL configuration                           │    │
│  │  - Development device whitelisting                      │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

**Configuration Required:**
- Google Cast Developer Console registration ($5 one-time)
- Receiver Application ID
- Receiver URL (must be HTTPS)
- Development Chromecast registration for testing

### 6.3 Hosting / CDN Integration

```
┌─────────────────────────────────────────────────────────────────┐
│                      AWS Infrastructure                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────┐        ┌─────────────────┐                 │
│  │   CloudFront    │◄───────│    S3 Bucket    │                 │
│  │   Distribution  │        │   (Receiver)    │                 │
│  │                 │        │                 │                 │
│  │  - HTTPS only   │        │  - index.html   │                 │
│  │  - Global edge  │        │  - bundle.js    │                 │
│  │  - Caching      │        │  - presets/     │                 │
│  │  - Gzip/Brotli  │        │  - assets/      │                 │
│  └────────┬────────┘        └─────────────────┘                 │
│           │                                                      │
│           │ HTTPS                                                │
│           ▼                                                      │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                  receiver.prismasthesia.com              │    │
│  │                  (Custom domain via Route 53)            │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ACM Certificate (auto-renewed SSL)                             │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 7. Security Considerations

### 7.1 Token Handling

| Token | Storage Location | Transmission |
|-------|-----------------|--------------|
| Spotify Access Token | iOS Keychain / Android Keystore | HTTPS only, Cast secure channel |
| Spotify Refresh Token | iOS Keychain / Android Keystore | HTTPS only to Spotify servers |

### 7.2 Receiver Security

- Receiver hosted on HTTPS only (CloudFront enforced)
- No persistent storage of tokens on receiver
- Tokens cleared on Cast session end
- Content Security Policy headers configured

### 7.3 Data Privacy

- No audio data transmitted to third-party servers
- No user listening history collected
- Analytics limited to app usage events (opt-in)
- No PII stored beyond Spotify profile cache

---

## 8. Performance Considerations

### 8.1 Receiver Performance Budget

| Metric | Budget | Measurement |
|--------|--------|-------------|
| Initial load (receiver) | < 3s | First contentful paint |
| JavaScript bundle size | < 500KB gzipped | Build output |
| Memory usage | < 150MB | Chrome DevTools |
| GPU utilization | < 60% | Chrome DevTools |
| Frame time | < 33ms (30 FPS) | requestAnimationFrame delta |

### 8.2 Audio Analysis Performance

| Operation | Target Time | Notes |
|-----------|-------------|-------|
| FFT computation | < 5ms | Web Audio API native |
| Band energy calculation | < 1ms | Simple arithmetic |
| Beat detection | < 1ms | Threshold comparison |
| Total per-frame analysis | < 10ms | Leaves headroom for rendering |

### 8.3 Optimization Strategies

1. **Asset lazy loading** - Load visualization presets on-demand
2. **WebGL state caching** - Minimize GL state changes
3. **Object pooling** - Reuse particle/geometry objects
4. **Typed arrays** - Use Float32Array for audio data
5. **requestAnimationFrame** - Sync to display refresh
6. **OffscreenCanvas** - Move rendering off main thread (if supported)

---

## 9. Deployment Architecture

### 9.1 Environments

| Environment | Purpose | Receiver URL |
|-------------|---------|--------------|
| Development | Local testing | `http://localhost:5173` |
| Staging | Pre-release testing | `https://staging-receiver.prismasthesia.com` |
| Production | Live users | `https://receiver.prismasthesia.com` |

### 9.2 CI/CD Pipeline

```
┌────────────────────────────────────────────────────────────────┐
│                     GitHub Actions Workflow                     │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐     │
│  │  Push   │───►│  Lint   │───►│  Test   │───►│  Build  │     │
│  │         │    │  & Type │    │  (Jest) │    │         │     │
│  └─────────┘    └─────────┘    └─────────┘    └────┬────┘     │
│                                                    │           │
│                          ┌─────────────────────────┼───────┐   │
│                          │                         │       │   │
│                          ▼                         ▼       │   │
│                   ┌─────────────┐          ┌───────────┐   │   │
│                   │  Mobile App │          │  Receiver │   │   │
│                   │  (EAS Build)│          │  (Vite)   │   │   │
│                   └──────┬──────┘          └─────┬─────┘   │   │
│                          │                       │         │   │
│          ┌───────────────┼───────────────┐       │         │   │
│          │               │               │       │         │   │
│          ▼               ▼               ▼       ▼         │   │
│   ┌────────────┐  ┌────────────┐  ┌────────────────┐       │   │
│   │ TestFlight │  │ Play Store │  │ S3 + CloudFront│       │   │
│   │ (iOS)      │  │ (Android)  │  │ (Receiver)     │       │   │
│   └────────────┘  └────────────┘  └────────────────┘       │   │
│                                                             │   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 10. Monitoring & Observability

### 10.1 Error Tracking (Sentry)

- Mobile app crashes and exceptions
- Receiver JavaScript errors
- Spotify API error responses
- Cast connection failures

### 10.2 Key Metrics to Monitor

| Metric | Alert Threshold |
|--------|-----------------|
| Receiver error rate | > 5% of sessions |
| Mobile crash rate | > 2% of sessions |
| Cast connection failures | > 15% |
| Spotify auth failures | > 10% |
| Receiver load time (p95) | > 5s |

### 10.3 Logging Strategy

| Component | Log Level | Destination |
|-----------|-----------|-------------|
| Mobile App (Dev) | Debug | Console |
| Mobile App (Prod) | Error | Sentry |
| Receiver (Dev) | Debug | Chrome DevTools |
| Receiver (Prod) | Error | Sentry |

---

## 11. Future Architecture Considerations

### 11.1 Potential Expansions

1. **Apple AirPlay support** - Would require native receiver for Apple TV
2. **Multi-room casting** - Sync visualizations across multiple Cast devices
3. **Custom preset SDK** - Allow community-created visualizations
4. **Audio source alternatives** - Mic input fallback if Spotify changes SDK

### 11.2 Scalability Path

Current architecture is inherently scalable:
- Receiver is static, CDN-hosted (infinite scale)
- No backend servers required for core functionality
- Only scaling concern is potential analytics/telemetry backend

### 11.3 Technical Debt Awareness

- Monitor Spotify SDK for deprecation signals
- Track Chromecast Chrome version for Web Audio API compatibility
- Keep dependencies updated for security patches
