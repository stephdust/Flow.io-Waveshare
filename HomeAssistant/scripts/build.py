"""Build the frontend with a compatible Node runtime, without changing defaults."""
import hashlib
import os
from pathlib import Path
import platform
import shutil
import subprocess
import sys
import urllib.request
import json
import tarfile
import zipfile
import tempfile

ROOT = Path(__file__).resolve().parents[1]
MAJOR = (ROOT / ".nvmrc").read_text().strip().lstrip("v")
# Keep manually managed tools separate from PlatformIO's package manager.
CORE_DIR = Path(os.environ.get("PLATFORMIO_CORE_DIR", str(Path.home() / ".platformio"))).expanduser()
CACHE = CORE_DIR / "cache" / "flowio" / "homeassistant-node"
LEGACY_CACHE = Path(os.environ.get("LOCALAPPDATA", str(Path.home() / ".cache")) if os.name == "nt" else os.environ.get("XDG_CACHE_HOME", str(Path.home() / ".cache"))) / "flowio" / "homeassistant-node"
WINDOWS = os.name == "nt"


def compatible(node):
    if not node:
        return False
    try:
        version = subprocess.check_output([str(node), "--version"], text=True).strip()
        return version.lstrip("v").split(".")[0] == MAJOR
    except (OSError, subprocess.CalledProcessError):
        return False


def runtime():
    executable = "node.exe" if WINDOWS else "node"
    current = shutil.which(executable)
    if compatible(current):
        return Path(current).resolve().parent
    nvm = Path(os.environ.get("NVM_DIR", str(Path.home() / ".nvm")))
    candidates = list(nvm.glob("versions/node/v" + MAJOR + ".*/bin/node"))
    if WINDOWS and os.environ.get("NVM_HOME"):
        candidates.extend(Path(os.environ["NVM_HOME"]).glob("v" + MAJOR + ".*/node.exe"))
    for node in sorted(candidates, reverse=True):
        if compatible(node):
            print(f"Reusing installed Node: {node}", flush=True)
            return node.parent
    for cache in (CACHE, LEGACY_CACHE, ROOT.parent / ".pio" / "homeassistant-node"):
        for node in sorted(cache.glob("*/" + ("node.exe" if WINDOWS else "bin/node")), reverse=True):
            if compatible(node):
                print(f"Reusing cached Node: {node}", flush=True)
                return node.parent
    system = {"Linux": "linux", "Darwin": "darwin", "Windows": "win"}.get(platform.system())
    arch = {"x86_64": "x64", "amd64": "x64", "aarch64": "arm64", "arm64": "arm64"}.get(platform.machine().lower())
    if not system or not arch:
        raise RuntimeError("Unsupported Node platform: " + platform.platform())
    base = "https://nodejs.org/dist/"
    with urllib.request.urlopen(base + "index.json", timeout=60) as response:
        releases = json.load(response)
    release = next(r for r in releases if r["version"].startswith("v" + MAJOR + ".") and r["lts"])
    version = release["version"]
    stem = f"node-{version}-{system}-{arch}"
    filename = stem + (".zip" if WINDOWS else ".tar.gz")
    CACHE.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=CACHE) as temporary:
        temp = Path(temporary)
        archive = temp / filename
        print(f"Downloading {filename} into {CACHE}", flush=True)
        with urllib.request.urlopen(base + version + "/" + filename, timeout=120) as response, archive.open("wb") as out:
            shutil.copyfileobj(response, out)
        with urllib.request.urlopen(base + version + "/SHASUMS256.txt", timeout=60) as response:
            sums = response.read().decode().splitlines()
        expected = next(line.split()[0] for line in sums if line.split()[-1] == filename)
        if hashlib.sha256(archive.read_bytes()).hexdigest() != expected:
            raise RuntimeError("Node archive checksum mismatch")
        print("SHA-256 verified; extracting Node runtime", flush=True)
        if WINDOWS:
            with zipfile.ZipFile(archive) as z:
                z.extractall(temp)
        else:
            with tarfile.open(archive) as t:
                # Official Node archives contain internal links; reject escaping paths.
                for member in t.getmembers():
                    destination = (temp / member.name).resolve()
                    if not destination.is_relative_to(temp.resolve()):
                        raise RuntimeError("Unsafe archive path")
                    if member.issym() or member.islnk():
                        link = ((destination.parent if member.issym() else temp) / member.linkname).resolve()
                        if not link.is_relative_to(temp.resolve()):
                            raise RuntimeError("Unsafe archive link")
                if hasattr(tarfile, "data_filter"):
                    t.extractall(temp, filter="data")
                else:
                    t.extractall(temp)
        try:
            (temp / stem).rename(CACHE / stem)
        except OSError:
            # Another clone may have installed the same runtime concurrently.
            if not compatible(CACHE / stem / ("node.exe" if WINDOWS else "bin/node")):
                raise
    return CACHE / stem / ("" if WINDOWS else "bin")


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else "build"
    if mode not in ("build", "check", "test", "audit"):
        raise SystemExit("Expected build, check, test or audit")
    directory = runtime()
    node = directory / ("node.exe" if WINDOWS else "node")
    env = dict(os.environ, PATH=str(directory) + os.pathsep + os.environ.get("PATH", ""))
    npm = directory / ("npm.cmd" if WINDOWS else "npm")
    if not npm.is_file():
        raise RuntimeError("npm not found in selected Node installation")
    def run(*args, check=True):
        return subprocess.run([npm, *args], cwd=ROOT, env=env, check=check).returncode
    node_version = subprocess.check_output([str(node), "--version"], text=True).strip()
    npm_version = subprocess.check_output([npm, "--version"], cwd=ROOT, env=env, text=True).strip()
    print(f"Node {node_version}; npm {npm_version}", flush=True)
    digest = hashlib.sha256()
    for name in ("package.json", "package-lock.json"):
        digest.update((ROOT / name).read_bytes())
    digest.update((node_version + npm_version + platform.platform() + platform.machine()).encode())
    fingerprint = digest.hexdigest()
    stamp = ROOT / "node_modules" / ".flowio-build-fingerprint"
    suffix = ".cmd" if WINDOWS else ""
    if not stamp.is_file() or stamp.read_text().strip() != fingerprint or not all(
        (ROOT / "node_modules" / ".bin" / (name + suffix)).is_file()
        for name in ("vitest", "tsc", "esbuild")
    ):
        run("ci", "--no-audit", "--no-fund")
        stamp.write_text(fingerprint + "\n")
    if mode == "build":
        run("test")
        run("run", "build")
    elif mode == "check":
        run("run", "check")
    elif mode == "test":
        run("test")
    else:
        first = run("audit", check=False)
        second = run("audit", "--omit=dev", check=False)
        return first or second
    return 0


if __name__ == "__main__":
    sys.exit(main())
