# Data and credits

| Display | Source |
| --- | --- |
| Forecast and station observations | [NWS Weather API](https://www.weather.gov/documentation/services-web-api) |
| Local stations and Lower 48 radar | [NOAA NWS radar](https://radar.weather.gov/), [NWS reuse policy](https://www.weather.gov/disclaimer) |
| Great Lakes GOES-East imagery | [NOAA/NESDIS STAR](https://star.nesdis.noaa.gov/star/), [data and attribution notes](https://star.nesdis.noaa.gov/star/privacy.php) |
| Northern lights forecast | [NOAA SWPC OVATION](https://www.swpc.noaa.gov/products/aurora-30-minute-forecast) |
| News | [NIST News RSS](https://www.nist.gov/news-events/news/rss.xml), [NIST content policy](https://www.nist.gov/copyrights-disclaimers) |

The ticker shows short complete portions of dated NIST feed summaries and
credits the feed and its available byline. It omits notices of copyrighted
material, third-party links, images, raw markup, comments, and full articles.
Pixel World is not endorsed by any provider. No radar imagery or publisher
text is bundled with the app.

U.S. Census Bureau, [2025 Gazetteer Files, ZIP Code Tabulation Areas](https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.2025.html).
The app includes an offline compact index of geographic representative
points. A Census [ZCTA](https://www.census.gov/programs-surveys/geography/guidance/geo-areas/zctas.html)
approximates a ZIP area, not an address, and not every postal ZIP has a ZCTA.
Regenerate the data with `python3 tools/make-zip-areas.py CENSUS_ZIP app/src/main/assets/zcta-centers.bin`.
The input ZIP is not part of the repo or APK.

Launcher art is original. Silkscreen and Space Grotesk retain their own
[SIL Open Font License](../licenses/) notices, separate from the
[project's MIT license](../LICENSE).
