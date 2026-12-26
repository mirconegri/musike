// electron-builder hook (artifactBuildCompleted): copies each finished download to release/ at the repository root,
// named after its system: Musike-Setup-1.4.0-Windows.exe, Musike-Setup-1.4.0-macOS-arm64.dmg,
// Musike-Setup-1.4.0-Linux-x64.deb… The Android build (mobile/scripts/build-apk.mjs) puts its APK there too.
const { copyFileSync, mkdirSync } = require("node:fs");
const path = require("node:path");

const SYSTEMS = { win32: "Windows", darwin: "macOS", linux: "Linux" };
const ARCHS = ["ia32", "x64", "armv7l", "arm64", "universal"]; // electron-builder's Arch enum, in order
const DOWNLOADS = new Set([".exe", ".dmg", ".AppImage", ".deb"]);
const release = path.resolve(__dirname, "..", "..", "release");

module.exports = function collect(artifact) {
  const ext = path.extname(artifact.file);
  // Skip by-products such as blockmaps.
  if (!DOWNLOADS.has(ext) || artifact.file.includes("__uninstaller")) return;
  const system = SYSTEMS[artifact.packager.platform.nodeName];
  // Windows x64 keeps the plain name; the ARM build and other systems carry their processor.
  const archName = artifact.arch == null ? "" : ARCHS[artifact.arch];
  const arch = !archName || (system === "Windows" && archName === "x64") ? "" : `-${archName}`;
  const name = `Musike-Setup-${artifact.packager.appInfo.version}-${system}${arch}${ext}`;
  mkdirSync(release, { recursive: true });
  copyFileSync(artifact.file, path.join(release, name));
  console.log(`  • collected       ${path.join("release", name)}`);
};
