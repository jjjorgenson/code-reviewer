# Prismasthesia - Project Overview

## Summary

Prismasthesia is a mobile application that brings the nostalgic experience of Winamp-style music visualizations to modern streaming, casting real-time audio-reactive visuals to Chromecast-enabled displays while playing Spotify.

The app addresses a gap left by Spotify's removal of built-in visualizers and the November 2024 deprecation of their Audio Analysis API. Rather than relying on pre-computed audio features, Prismasthesia uses a custom Chromecast receiver architecture where the Chromecast itself runs Spotify's Web Playback SDK alongside the Web Audio API, performing real-time FFT analysis directly on the audio stream. This approach ensures perfect audio-visual synchronization since both sound and visuals originate from the same device.

Users select from curated visualization presets—including classic spectrum analyzers, Milkdrop-inspired generative art, and modern WebGL shaders—through a React Native mobile app that serves as a remote control. The mobile app handles Spotify OAuth authentication, visualization selection, and playback controls while the Chromecast receiver handles all audio playback and visual rendering.

## Key Goals

1. **Resurrect the visualizer experience** - Bring back the immersive, audio-reactive visuals that defined media players of the 2000s
2. **Zero-latency sync** - Achieve tight audio-visual coupling through on-device FFT processing
3. **Living room ready** - Cast high-quality WebGL visualizations to any Chromecast-enabled TV
4. **Spotify-native** - Integrate seamlessly with users' existing Spotify libraries and playlists

## Approach

The project uses a sender/receiver architecture: a lightweight React Native mobile app (sender) controls a WebGL-powered HTML5 Chromecast receiver that handles both Spotify playback and visualization rendering. This separates concerns cleanly and leverages the Chromecast's Chrome-based runtime for Web Audio API access.
