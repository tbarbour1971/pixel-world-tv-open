# Maintainer checklist
- Code license: MIT, approved. Keep the bundled Open Font License notices
  and third-party feed credits separate.
- Build both variants from a fresh checkout. Confirm the final public signing
  identity privately, inspect the APK manifests, and verify SHA-256 checksums.
  Do not publish the throwaway signing key or test-signed binaries.
- Retest the exact, signed beta on physical Android/Google TV and Fire OS:
  verify remote exit, persistence, actual idle onset, and two non-Great-Lakes
  radar selections. Prior tests do not prove the new build.
- Inspect a real screenshot or short idle recording before replacing the
  introductory illustration. Strip device/network metadata.
- Use a new clean Git root. Review the staged list using
  `python3 tools/check-source.py --tracked`, then check visibility separately.
- List manual launch, preview, picker, and automatic idle separately. Do not
  advertise universal TV support or a Fire TV setup that the stock UI lacks.
