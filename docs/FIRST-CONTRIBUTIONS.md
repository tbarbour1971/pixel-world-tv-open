# Make Pixel World yours

The best first pull requests change one thing you can show on a TV. Take an
idea below, or show us a tweak that would make the screen better in your room.

| First contribution | Where to start | What a good pull request shows |
| --- | --- | --- |
| **Design a sixth tile palette** | `customization.js` and `customization.css` | A coherent palette, readable labels, and a visible remote-focus ring. Add it to the existing contrast and persistence tests. Show the layout at TV distance if you can. |
| **Make a city clock selectable** | The clock list and formatter in `offline.js` | Change one slot with the remote from an initial list of built-in time zones. Save the choice locally and test a reload and a daylight-saving boundary. No location permission. |
| **Add Central Great Lakes radar** | [NWS still-image directory](https://radar.weather.gov/ridge/standard/) and the source picker in `tiles.js` | A selectable regional radar tile, clearly distinct from Great Lakes satellite. Reuse the existing image checks and attribution. Test selection and missing frames with fixtures; it must not replace another tile when a feed fails. |
| **Try it on a different TV** | Use the TV compatibility issue form | Model, OS, app version, and the furthest step you verified. Manual launch, preview, stock picker, and real unattended idle are different results. No code required. |

Want to propose a new weather or webcam source? Give us its exact URL and
reuse terms first. We won't add private streams, broad URL loading, or a
service that needs someone else's API key.

## Try UI tweaks without a TV

From the repository root:

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory app/src/main/assets
```

Open `http://127.0.0.1:8080/` and use arrow keys, Enter and Escape like a remote.
Turn the top feeds **Off** and leave the bottom tiles on **World clocks**: this lightweight browser preview uses the actual
layout and clock code but intentionally doesn't fetch TV feeds. The browser
can't open system TV settings or verify automatic idle behavior.
Run `sh tests/run.sh` before submitting.
