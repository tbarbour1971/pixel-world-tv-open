# Changelog

## 0.5.0-beta.5
- Restore the current weather tile with NWS station observations.
- Add a remote-friendly ZIP setting to change both forecast and current conditions.
- Restore a continuous ticker with dated NIST science and technology briefs, plus a News off switch.

## 0.5.0-beta.4
- Restore the daytime Detroit forecast from the National Weather Service.
- Remove the permanent setup-tips row; remote controls remain in Help.
- Turn off both weather feeds to stop all weather requests, including forecasts.

## 0.5.0-beta.3
- Identify the dashboard honestly in feed requests instead of the generic Android user agent.
- Display the provider HTTP status and skip the fallback retry on denied or rate-limited requests.

## 0.5.0-beta.2
- Normalize verified static station GIFs to bounded PNGs for TV WebViews.
- Show whether a missing feed timed out, failed validation, or failed to display.
- Add first-contribution ideas, preview instructions, and a PR template.

## 0.5.0-beta.1
- Separate beta app IDs so the beta doesn't overwrite a working test install.
- Retains movable, recolorable tiles and the native screen-saver preview.
- Adds a daylight panel based on the twelve built-in clocks. No pretend forecast.
- Includes NWS radar, Great Lakes NOAA satellite and NOAA's northern lights
  forecast view. News, webcam and other uncleared feeds are not part of this beta.
- Tightens native image validation and adds a source-only release check.
