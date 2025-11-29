# Chromecast Web Audio API Test Receiver - Setup Guide

This guide walks you through deploying and testing the Chromecast Web Audio API test receiver to validate FFT functionality on Chromecast hardware.

## Prerequisites

Before you begin, ensure you have:

### 1. Cast Developer Console Account
- **URL**: https://cast.google.com/publish/
- **Cost**: One-time $5 registration fee
- **Purpose**: Required to register custom receiver applications
- **Setup**: Create account and complete payment

### 2. Chromecast Device Registration
You must register your Chromecast device as a development device:

1. Log into [Cast Developer Console](https://cast.google.com/publish/)
2. Navigate to **"Cast Receiver Devices"** section
3. Click **"Add Device"**
4. Enter your Chromecast's serial number
   - Found on Chromecast packaging
   - Or in Google Home app: Device Settings → Device Information → Serial Number
5. Wait **~15 minutes** for registration to propagate

### 3. Required Tools
- **Chrome Browser** (latest version recommended)
- **Chromecast Device** (3rd generation or newer recommended)
- **WiFi Network** - Computer and Chromecast must be on the same network
- **HTTPS Hosting** - See hosting options below

---

## HTTPS Hosting Options

You need to host `receiver.html` and `test-audio.mp3` at an HTTPS URL. Here are three options:

### Option 1: ngrok (Quick Local Testing)

**Best for**: Rapid local development and testing

**Setup Time**: ~2 minutes

**Pros**:
- Fastest setup
- Works with local development server
- Free tier available

**Cons**:
- URL changes on each restart (unless paid plan)
- Session-based (tunnel closes when ngrok stops)
- Requires keeping local machine running

**Steps**:
1. Install ngrok: `brew install ngrok` (macOS) or download from [ngrok.com](https://ngrok.com)
2. Start local server: `python3 -m http.server 8000` (or any local server)
3. Start ngrok: `ngrok http 8000`
4. Copy HTTPS URL (e.g., `https://abc123.ngrok.io`)
5. Upload `receiver.html` and `test-audio.mp3` to your local server directory

### Option 2: Cloudflare Pages (Free, Persistent)

**Best for**: Permanent hosting with zero cost

**Setup Time**: ~10 minutes

**Pros**:
- Free forever
- Permanent HTTPS URL
- Global CDN
- Automatic SSL
- Git integration (optional)

**Cons**:
- Requires GitHub/GitLab account
- Slightly longer initial setup

**Steps**:
1. Create GitHub repository
2. Push `receiver.html` and `test-audio.mp3` to repo
3. Go to [Cloudflare Pages](https://pages.cloudflare.com)
4. Connect GitHub account
5. Select repository
6. Build settings: Framework preset = "None"
7. Build command: (leave empty)
8. Publish directory: `/` (root)
9. Deploy and copy the provided URL

### Option 3: Vercel (Free, Persistent)

**Best for**: Quick deployment with modern tooling

**Setup Time**: ~10 minutes

**Pros**:
- Free forever
- Permanent HTTPS URL
- Excellent performance
- Easy Git integration
- CLI available

**Cons**:
- Requires account (GitHub/Email)

**Steps**:
1. Install Vercel CLI: `npm i -g vercel`
2. Navigate to project directory: `cd test/chromecast-audio-test`
3. Run: `vercel`
4. Follow prompts (use defaults)
5. Copy the provided URL

### Hosting Comparison

| Option | Setup Time | Persistence | HTTPS | Cost | Best For |
|-------|------------|------------|-------|------|----------|
| ngrok | 2 min | Session only | Yes | Free tier | Quick testing |
| Cloudflare Pages | 10 min | Permanent | Yes | Free | Production-like |
| Vercel | 10 min | Permanent | Yes | Free | Quick deployment |

---

## Deployment Steps

### Step 1: Host Receiver Files

Upload `receiver.html` and `test-audio.mp3` to your chosen hosting solution.

**Important**: Both files must be accessible at the same HTTPS URL base path:
- `https://your-domain.com/receiver.html`
- `https://your-domain.com/test-audio.mp3`

### Step 2: Register Custom Receiver

1. Log into [Cast Developer Console](https://cast.google.com/publish/)
2. Navigate to **"Applications"** → **"Add Application"**
3. Select **"Custom Receiver"**
4. Enter application details:
   - **Name**: "Web Audio Test Receiver" (or your choice)
   - **Receiver URL**: Your HTTPS URL (e.g., `https://your-domain.com/receiver.html`)
5. Click **"Save"**
6. **Record your Application ID** (format: `xxxxxxxx`)

### Step 3: Wait for Propagation

After registering, wait **~15 minutes** for the receiver application to propagate through Google's systems.

### Step 4: Verify Setup

Before testing, verify:
- ✅ Receiver URL loads in browser (should show test UI)
- ✅ Audio file accessible (can play in browser)
- ✅ Application ID recorded
- ✅ Chromecast device registered as development device

---

## Testing Steps

### 1. Network Setup

Ensure your computer and Chromecast are on the **same WiFi network**.

### 2. Open Remote Debugging

1. Open Chrome browser
2. Navigate to: `chrome://inspect/#devices`
3. Your Chromecast should appear under **"Remote Target"**
4. Click **"inspect"** to open DevTools connected to the receiver
   - This allows you to see console logs from the Chromecast

### 3. Cast to Receiver

**Option A: Using Chrome Cast Button**
1. Open Chrome
2. Click the Cast button (top right)
3. Select your Chromecast device
4. Choose **"Cast to..."** → **"Cast tab"** or use a test sender app

**Option B: Using Test Sender**
1. Use a Cast test sender tool (e.g., [nicowilliams.github.io](https://nicowilliams.github.io))
2. Enter your Application ID
3. Click "Cast"

### 4. Monitor Output

**On TV Screen**:
- Watch the debug UI display
- Check status indicators
- Observe bar graph visualization
- Verify "All Zeros" indicator

**In Chrome DevTools**:
- Check Console tab for throttled logs (every 500ms)
- Look for FFT stats: `{ min, max, avg, allZeros, sampleValues }`
- Watch for any error messages

### 5. Verify Results

See **Success Criteria** and **Failure Indicators** sections below.

---

## Success Criteria

If the test is successful, you should observe:

✅ **FFT Data**: `getByteFrequencyData()` returns **non-zero values**
- Sample values show numbers like: `[23, 145, 89, 201, 45, ...]`
- Min/Max/Avg values are greater than 0

✅ **Visualization**: Bar graph **reacts to audio** in real-time
- Bars animate and change height with audio
- Colors shift (green → yellow → red) based on frequency intensity

✅ **UI Indicator**: "All Zeros: **NO ✓**" displayed on screen
- Green checkmark visible
- Indicator shows "NO" (not "YES")

✅ **AudioContext State**: Shows **"running"** (not "suspended")
- Status display shows green "running" state

✅ **Console Logs**: Regular FFT stats logged every 500ms
- Logs show varied frequency values
- No "all zeros" warnings

---

## Failure Indicators

If the test fails, you may see:

❌ **All Frequency Values Are Zero**
- Sample values: `[0, 0, 0, 0, 0, ...]`
- Min/Max/Avg all show 0
- "All Zeros: **YES ✗**" displayed (red)

❌ **AudioContext Stuck in "suspended" State**
- Status shows "suspended" (not "running")
- Audio may not play
- FFT data remains zeros

❌ **Bar Visualization Flat/Unresponsive**
- Bars don't animate
- All bars same height
- No reaction to audio changes

❌ **Console Errors**
- CORS errors about audio file access
- Web Audio API errors
- CAF framework errors

---

## Troubleshooting

### AudioContext Suspended

**Symptom**: AudioContext state shows "suspended"

**Possible Causes**:
- Autoplay policy blocking audio
- Browser security restrictions

**Solutions**:
- Check that audio file is accessible
- Verify HTTPS is working (not HTTP)
- Try refreshing the receiver

### CORS Errors

**Symptom**: Console shows CORS errors

**Solution**: Ensure audio file is served from same origin or has proper CORS headers

### Chromecast Not Appearing in DevTools

**Symptom**: `chrome://inspect/#devices` shows no Chromecast

**Solutions**:
- Verify Chromecast and computer on same WiFi
- Check Chromecast is powered on
- Try restarting Chrome
- Verify Chromecast is registered as development device

### Receiver Not Loading

**Symptom**: Cast connects but receiver doesn't load

**Solutions**:
- Verify Application ID is correct
- Check receiver URL is accessible in browser
- Wait longer for propagation (up to 30 minutes)
- Verify HTTPS certificate is valid

---

## Fallback Options

If the test fails and `AnalyserNode` returns zeros on Chromecast, consider these alternatives:

### 1. Mic-Based Analysis
Use device microphone to capture TV audio output
- **Pros**: Works on any device
- **Cons**: Latency issues, audio quality degradation

### 2. Pre-Computed Analysis
Analyze audio on mobile device, send FFT data to receiver
- **Pros**: Guaranteed FFT access
- **Cons**: Complex synchronization, network dependency

### 3. Sender-Side Visualization
Render visualization on phone, cast as video stream
- **Pros**: Full control over rendering
- **Cons**: Bandwidth intensive, quality tradeoffs

### 4. Alternative Hardware
Target Chromecast with Google TV (runs Android)
- **Pros**: Different runtime may support Web Audio API
- **Cons**: Different device, different user base

### 5. Abandon Chromecast
Pivot to web-only or desktop application
- **Pros**: Full Web Audio API support guaranteed
- **Cons**: Loses casting capability

See `PLAN.md` for more details on fallback approaches.

---

## Next Steps

After completing the test:

1. **Document Results**: Create `RESULTS.md` with:
   - Test date/time
   - Chromecast model
   - Observed FFT values
   - Screenshots/logs
   - Go/No-Go decision

2. **Make Decision**: Based on results, decide:
   - **GO**: Proceed with Prismasthesia Chromecast architecture
   - **NO-GO**: Implement fallback approach or pivot strategy

3. **Share Findings**: Update team with test results and decision rationale

---

## References

- [Cast Developer Console](https://cast.google.com/publish/)
- [Chrome Remote Debugging](https://developer.chrome.com/docs/devtools/remote-debugging/)
- [Cast Application Framework Docs](https://developers.google.com/cast/docs/caf_receiver_overview)
- [Web Audio API MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- Test Plan: `PLAN.md`

---

## Support

If you encounter issues not covered here:
1. Check Chrome DevTools console for detailed error messages
2. Review `PLAN.md` for technical context
3. Verify all prerequisites are met
4. Ensure Chromecast firmware is up to date

