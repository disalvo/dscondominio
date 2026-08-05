import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

const pkgPath = join(root, "package.json");
const androidPath = join(root, "android", "app", "build.gradle");
const iosPbxPath = join(root, "ios", "App", "App.xcodeproj", "project.pbxproj");

const arg = process.argv[2] || "patch"; // patch | minor | major | none

const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));

function bumpSemver(version, type) {
  if (type === "none") return version;
  const [major, minor, patch] = version.split(".").map(Number);
  if (type === "major") return `${major + 1}.0.0`;
  if (type === "minor") return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}

const prevBuild = Number(pkg.buildNumber) || 0;
const buildNumber = prevBuild + 1;
const version = bumpSemver(pkg.version, arg);

pkg.version = version;
pkg.buildNumber = buildNumber;
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");

let android = readFileSync(androidPath, "utf8");
android = android.replace(/versionCode \d+/g, `versionCode ${buildNumber}`);
android = android.replace(/versionName "[^"]*"/g, `versionName "${version}"`);
writeFileSync(androidPath, android);

let pbx = readFileSync(iosPbxPath, "utf8");
pbx = pbx.replace(/CURRENT_PROJECT_VERSION = \d+;/g, `CURRENT_PROJECT_VERSION = ${buildNumber};`);
pbx = pbx.replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${version};`);
writeFileSync(iosPbxPath, pbx);

console.log(`Version ${version} (build ${buildNumber})`);
