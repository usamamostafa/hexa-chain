"""Set versionCode / versionName in android/app/build.gradle.

`npx cap add android` always writes versionCode 1, and Google Play refuses a second
upload with the same code. Values come from the workflow inputs when given, otherwise
from package.json "version" (MAJOR.MINOR.PATCH -> code MAJOR*10000 + MINOR*100 + PATCH).

Usage: python3 scripts/android-version.py [versionCode] [versionName]
"""
import json
import re
import sys

GRADLE = "android/app/build.gradle"


def from_package():
    version = json.load(open("package.json", encoding="utf-8"))["version"]
    m = re.fullmatch(r"(\d+)\.(\d+)\.(\d+)", version)
    if not m or int(m[2]) > 99 or int(m[3]) > 99:
        sys.exit(f"ERROR: package.json version '{version}' must be MAJOR.MINOR.PATCH with MINOR/PATCH <= 99.")
    major, minor, patch = map(int, m.groups())
    return major * 10000 + minor * 100 + patch, version


def main():
    code_arg = sys.argv[1].strip() if len(sys.argv) > 1 else ""
    name_arg = sys.argv[2].strip() if len(sys.argv) > 2 else ""
    code, name = from_package()
    if code_arg:
        if not code_arg.isdigit() or not 1 <= int(code_arg) <= 2100000000:
            sys.exit(f"ERROR: versionCode '{code_arg}' must be a whole number between 1 and 2100000000.")
        code = int(code_arg)
    if name_arg:
        if not re.fullmatch(r"[0-9A-Za-z.\-+ ]{1,40}", name_arg):
            sys.exit(f"ERROR: versionName '{name_arg}' has unsupported characters.")
        name = name_arg

    s = open(GRADLE, encoding="utf-8").read()
    s, n1 = re.subn(r"versionCode\s+\d+", f"versionCode {code}", s, count=1)
    s, n2 = re.subn(r'versionName\s+"[^"]*"', f'versionName "{name}"', s, count=1)
    if n1 != 1 or n2 != 1:
        sys.exit("ERROR: versionCode / versionName not found in android/app/build.gradle.")
    open(GRADLE, "w", encoding="utf-8").write(s)
    print(f"Android versionCode={code} versionName={name}")


if __name__ == "__main__":
    main()
