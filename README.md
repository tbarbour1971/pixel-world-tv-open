# Pixel World TV

![Pixel World TV illustrated as a retro screen with a clock, radar, and aurora tiles](docs/hero.svg)

**Give your idle TV its own 8-bit channel.** See world clocks and two weather
views and the forecast for your ZIP area from across the room. Move tiles, change colors, and pick a station with
the remote. If your TV supports third-party screen savers, the idle view uses
the same layout.

**Pixel World TV Beta 11 (0.5.0-beta.11).** The code is MIT licensed. The
signed beta installers use separate test app IDs.

## Try the beta

1. Get the [Beta 11 release](https://github.com/tbarbour1971/pixel-world-tv-open/releases/tag/v0.5.0-beta.11).
   Choose **Android TV** for a compatible Hisense or Google TV, or **Fire TV** for
   compatible Android-based Fire OS. Compare the downloaded APK with `SHA256SUMS.txt`.
2. Install using your TV's sideload method, then open **Pixel World Daily Tiles Test**.
   If a matching Daily Tiles beta is already installed, select **Update** if
   offered. Don't uninstall a working app or change your idle settings to try it.
3. Try **Feed A–E** with the remote. C keeps half the bottom row; D and E share the
   rest. **Word of the Day** sits above those tiles and the NIST news ticker remains
   at the bottom. The lower feeds can show clocks, offline daily cards, or weather
   imagery.
4. Use **Idle TV → Preview** to try the layout. To verify automatic idle, select
   Pixel World in system settings if offered, then wait for the normal timeout.
   Preview alone does not activate it.

| Platform | What we know |
| --- | --- |
| Android/Google TV, Android 9 and up | Beta 11's layout, radar, forecast and ticker were observed on one physical TV. Earlier builds ran in idle mode on one Hisense. Broad Beta 11 idle and remote testing is pending. |
| Fire OS 7 and up, Android-based only | The signed Fire APK passed package checks. A previous build ran in idle mode on one Fire OS 7.7.1.3 TV after manual configuration; availability in the stock picker varies. Treat idle support as experimental. |
| Roku, Vega OS, and other TV platforms | No build. Pixel World cannot control arbitrary HDMI inputs or force a TV to stay awake. |

## Build from source

Use a JDK (17 or 21), Python 3, Bash, zip, Android platform 35, and Android
build-tools 35. Set `ANDROID_SDK_ROOT`. Supply `PIXEL_SIGNING_KEY`,
`PIXEL_KEY_PASSWORD`, and if needed `PIXEL_KEY_ALIAS` (default
`pixel-world-beta`) through your local environment. Create your own local
Android signing key; do not use or commit a real release key for a test.

```sh
sh tests/run.sh
PIXEL_DAILY_TEST=1 bash build.sh hisense  # Android/Google TV
PIXEL_DAILY_TEST=1 bash build.sh fire     # compatible Android-based Fire OS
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
hide it. For network-free clocks-only mode, set **Feed A** and **Feed B** to
**Off**, and set **Feed C**, **Feed D**, and **Feed E** to **World clocks** or
**Off**. The [offline daily cards](docs/daily-tiles.md) explain the calendar
coverage and rotation limits.

[Privacy](PRIVACY.md) · [Sources and credits](docs/SOURCES.md).

Weather images and observations may be delayed. Check official alerts for warnings.

## License

Project code and original project assets are [MIT licensed](LICENSE). Bundled
fonts retain their own [SIL Open Font License notices](licenses/). Third-party
feed imagery is not distributed or licensed by this project.
