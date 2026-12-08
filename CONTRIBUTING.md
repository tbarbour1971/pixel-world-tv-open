# Contributing
A useful compatibility report includes TV model, OS version, app version, and
what actually worked: manual launch, preview, system picker, or unattended idle.
These are separate outcomes. Leave out serials, IP addresses, private media,
and accounts. For sensitive reports, follow [SECURITY.md](SECURITY.md).

Run `sh tests/run.sh` before proposing changes. Include a deterministic
fixture for new data handling. A new provider needs a specific source,
attribution and terms, an HTTPS policy, a refresh budget, and an honest stale
state. Do not add general URL loading or commit installers, keys, or captures.

See [first contributions](docs/FIRST-CONTRIBUTIONS.md) for scoped ideas and
a local browser preview. Bring your own tweaks, too. Start with one change
you can show and a short test that proves it.
