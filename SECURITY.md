# Security

If private reporting is available in GitHub's **Security** tab, use it for
sensitive details. If it is not available, open an issue asking for a private
channel without including the security details, tokens, logs with IP
addresses, or screenshots with accounts.

## Boundaries
- Android grants Internet only. There is no embedded signing key, account,
  telemetry client, background boot receiver, or privileged settings writer.
- The launcher is public; preview is private; Android restricts the dream
  service to callers with the system's dream binding permission.
- The WebView loads packaged scripts and styles from a synthetic local origin;
  it cannot directly load the network, access local files or content providers,
  or use a native JavaScript bridge. Content policy and navigation checks run
  separately. The native layer fetches only approved HTTPS image routes, validated NWS grid/station routes, and
  one fixed NIST RSS URL. An offline ZIP-area index supplies approximate
  coordinates; provider response URLs cannot select a different origin.
- No redirects. The native layer checks exact image MIME type and basic image
  structure, sets a response-size ceiling, bounds decoded dimensions, and
  limits concurrent fetches. Weather and news have independent request slots and bounded payloads. News
  XML is served as plain text, excludes document-type/entity declarations,
  and uses text-only DOM APIs. Live input is never interpreted as HTML.

## What was checked
`sh tests/run.sh` covers the guarded source boundaries and the ordinary
clock, layout, remote, and mocked feed behaviors. The snapshot was checked for
unexpected artifacts and known secret patterns. Both variants also compiled
and passed signature/alignment and manifest inspection with a disposable local
signing key. These checks are not a security certification: live-provider
reliability, OS/WebView vulnerabilities, and behavior of the exact build on
physical TVs still need their own validation.
