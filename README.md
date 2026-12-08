# Pixel World TV

![Pixel World TV illustrated as a retro screen with a clock, radar, and aurora tiles](docs/hero.svg)

**Give your idle TV its own 8-bit channel.** See world clocks and two weather
views and the forecast for your ZIP area from across the room. Move tiles, change colors, and pick a station with
the remote. If your TV supports third-party screen savers, the idle view uses
the same layout.

**0.5.0-beta.5 · Source-only beta.** Build it locally; there are no public
APK downloads yet. The beta uses separate app IDs.

## Try the beta
1. Build the variant for your TV below. If you install it for testing, keep
   the existing working app and screen saver selected until you are ready to test.
2. Open **Pixel World TV Beta**. Try **Layout** to swap and recolor tiles,
   then **Feed A** or **Feed B** to pick a radar station, satellite, or aurora.
3. Open **Idle TV → Preview** to see the layout without changing settings.
   For real idle mode, choose Pixel World in TV settings if it's offered and
   wait for the normal idle timeout. Preview alone doesn't activate it.

| Platform | What we know |
| --- | --- |
| Android/Google TV, Android 9 and up | On one Hisense, the beta.3 Radar Test displayed both the U.S. mosaic and Detroit radar. A prior private build also ran as the screen saver. Signed public APK and broader models are not yet tested. |
| Fire OS 7 and up, Android-based only | A prior private build started after the normal idle timeout on one Fire OS 7.7.1.3 setup after manual configuration. That TV didn't list it in its stock picker. Treat idle support as experimental. |
| Roku, Vega OS, and other TV platforms | No build. Pixel World can't control any arbitrary HDMI input or force a TV to stay awake in screen-saver mode. |

## Build from source

Use a JDK (17 or 21), Python 3, Bash, zip, Android platform 35, and Android
build-tools 35. Set `ANDROID_SDK_ROOT`. Supply `PIXEL_SIGNING_KEY`,
`PIXEL_KEY_PASSWORD`, and if needed `PIXEL_KEY_ALIAS` (default
`pixel-world-beta`) through your local environment. Create your own local
Android signing key; do not use or commit a real release key for a test.

```sh
sh tests/run.sh
bash build.sh hisense  # Android/Google TV
bash build.sh fire     # compatible Android-based Fire OS
```

Locally signed builds only update an APK signed with the same certificate.
For the full device pass, see [acceptance checks](docs/DEVICE-CHECKLIST.md).
For release changes see [changelog](CHANGELOG.md); for limitations and
reporting see [security](SECURITY.md) and [contributing](CONTRIBUTING.md).

## Make it yours

**Want to build on Pixel World?** Start with a new tile palette, one
customizable clock slot, a regional radar tile, or a compatibility report from a TV we haven't
tested. [Pick a first contribution](docs/FIRST-CONTRIBUTIONS.md). There's a
local browser preview for layout tweaks, so you don't need a TV or an Android
SDK to get started.

## Data and privacy

No logins, GPS permission, or tracking. Use **Setup → Forecast Location** to
set a nearby five-digit ZIP. The bundled 2025 Census map covers many ZIP
areas, but not every valid postal ZIP. If yours is missing, try a nearby ZIP;
the saved location stays unchanged. Pixel World estimates the area center
on the TV, without GPS. Current observations and daytime forecast use NWS
data for that area. The bottom ticker shows NIST's dated science and
technology news briefs, not TLDR articles. Turn **News** off in Setup to
hide it. Set **Feed A** and **Feed B** to **Off** for clocks-only mode, which
stops the dashboard’s image, weather, and news requests.

[Privacy](PRIVACY.md) · [Sources and credits](docs/SOURCES.md).

Weather images and observations may be delayed. Check official alerts for
warnings. One physical TV displayed the beta.5 dashboard with Detroit current
conditions, forecast, U.S. radar, Great Lakes satellite, and the NIST ticker.
Changing the ZIP was tested off-device; beta.5 idle launch and broader TV
compatibility are still unverified.

## License

Project code and original project assets are [MIT licensed](LICENSE). Bundled
fonts retain their own [SIL Open Font License notices](licenses/). Third-party
feed imagery is not distributed or licensed by this project.
