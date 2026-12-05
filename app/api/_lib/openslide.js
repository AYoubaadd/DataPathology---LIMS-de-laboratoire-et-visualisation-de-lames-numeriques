import fs from "fs";
import path from "path";
import { spawn, spawnSync } from "child_process";
import { DATA_DIR, TILES_DIR } from "./storage.js";

const SERVICE_HOST = process.env.OPENSLIDE_SERVICE_HOST || "127.0.0.1";
const SERVICE_PORT = Number(process.env.OPENSLIDE_SERVICE_PORT || "8765");
const SERVICE_URL = `http://${SERVICE_HOST}:${SERVICE_PORT}`;
const SERVICE_START_TIMEOUT_MS = 30000;
const HEALTH_TIMEOUT_MS = 1500;
const SERVICE_LOG_PATH = path.join(DATA_DIR, "openslide-service.log");

function getGlobalState() {
  if (!globalThis.__limsOpenSlideService) {
    globalThis.__limsOpenSlideService = {
      startPromise: null,
      started: false,
      process: null,
      lastError: null,
    };
  }

  return globalThis.__limsOpenSlideService;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readServiceLogTail(maxChars = 4000) {
  try {
    if (!fs.existsSync(SERVICE_LOG_PATH)) return "";
    const content = fs.readFileSync(SERVICE_LOG_PATH, "utf8");
    return content.length > maxChars ? content.slice(-maxChars) : content;
  } catch {
    return "";
  }
}

function buildStartupError(message) {
  const logTail = readServiceLogTail();
  return logTail ? `${message} Service log:\n${logTail}` : message;
}

function getPythonCandidates() {
  if (process.platform !== "win32") {
    return [
      { command: "python3", args: [] },
      { command: "python", args: [] },
    ];
  }

  const userProfile = process.env.USERPROFILE || "";
  const localAppData = process.env.LOCALAPPDATA || "";
  const absoluteCandidates = [
    "C:\\Windows\\py.exe",
    "C:\\Python312\\python.exe",
    path.join(localAppData, "Programs", "Python", "Python312", "python.exe"),
    path.join(localAppData, "Programs", "Python", "Python311", "python.exe"),
    path.join(localAppData, "Programs", "Python", "Python310", "python.exe"),
    path.join(localAppData, "Programs", "Python", "Python39", "python.exe"),
    path.join(localAppData, "Programs", "Python", "Python38", "python.exe"),
    path.join(userProfile, "AppData", "Local", "Programs", "Python", "Python312", "python.exe"),
    path.join(userProfile, "AppData", "Local", "Programs", "Python", "Python311", "python.exe"),
    path.join(userProfile, "AppData", "Local", "Programs", "Python", "Python310", "python.exe"),
    path.join(userProfile, "AppData", "Local", "Programs", "Python", "Python39", "python.exe"),
    path.join(userProfile, "AppData", "Local", "Programs", "Python", "Python38", "python.exe"),
  ]
    .filter(Boolean)
    .filter((candidate) => fs.existsSync(candidate));

  return [
    { command: "py", args: ["-3.12"] },
    { command: "python", args: [] },
    ...absoluteCandidates.map((command) => ({
      command,
      args: command.toLowerCase().endsWith("py.exe") ? ["-3"] : [],
    })),
  ];
}

function resolvePythonCommand() {
  for (const candidate of getPythonCandidates()) {
    const result = spawnSync(candidate.command, [...candidate.args, "--version"], {
      stdio: "ignore",
      timeout: 5000,
      windowsHide: true,
    });
    if (result.status === 0) return candidate;
  }
  return null;
}

async function fetchJson(pathname, options = {}, timeoutMs = HEALTH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${SERVICE_URL}${pathname}`, {
      ...options,
      signal: controller.signal,
    });
    const data = await response.json().catch(() => ({}));
    return { ok: response.ok, status: response.status, data };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchBinary(pathname, options = {}, timeoutMs = 20000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${SERVICE_URL}${pathname}`, {
      ...options,
      signal: controller.signal,
    });
    const buffer = Buffer.from(await response.arrayBuffer());
    return {
      ok: response.ok,
      status: response.status,
      buffer,
      contentType: response.headers.get("content-type") || "application/octet-stream",
    };
  } finally {
    clearTimeout(timer);
  }
}

async function probeHealth() {
  try {
    return await fetchJson("/health");
  } catch {
    return { ok: false, status: 0, data: { ok: false, message: "Service unreachable." } };
  }
}

async function ensureOpenSlideService() {
  const state = getGlobalState();
  const health = await probeHealth();
  if (health.ok) {
    state.started = true;
    state.lastError = null;
    return health.data;
  }

  if (
    health.status === 503 &&
    typeof health.data?.message === "string" &&
    health.data.message.trim()
  ) {
    state.lastError = health.data.message;
    throw new Error(buildStartupError(`OpenSlide Python service is unavailable: ${health.data.message}`));
  }

  if (!state.startPromise) {
    state.startPromise = (async () => {
      const python = resolvePythonCommand();
      if (!python) {
        throw new Error("Python 3 was not found. Checked PATH and common Windows install locations.");
      }

      const scriptPath = path.join(process.cwd(), "python", "openslide_service.py");
      fs.writeFileSync(SERVICE_LOG_PATH, "");
      let exited = false;
      let exitDetails = null;
      const child = spawn(
        python.command,
        [...python.args, scriptPath, "--host", SERVICE_HOST, "--port", String(SERVICE_PORT)],
        {
          cwd: process.cwd(),
          detached: true,
          stdio: [
            "ignore",
            fs.openSync(SERVICE_LOG_PATH, "a"),
            fs.openSync(SERVICE_LOG_PATH, "a"),
          ],
          windowsHide: true,
          env: process.env,
        }
      );
      state.process = child;
      child.once("exit", (code, signal) => {
        exited = true;
        exitDetails = { code, signal };
      });
      child.unref();

      const deadline = Date.now() + SERVICE_START_TIMEOUT_MS;
      while (Date.now() < deadline) {
        await sleep(500);
        const nextHealth = await probeHealth();
        if (nextHealth.ok) {
          state.started = true;
          state.lastError = null;
          return nextHealth.data;
        }

        if (
          nextHealth.status === 503 &&
          typeof nextHealth.data?.message === "string" &&
          nextHealth.data.message.trim()
        ) {
          state.lastError = nextHealth.data.message;
          throw new Error(buildStartupError(`OpenSlide Python service failed to initialize: ${nextHealth.data.message}`));
        }

        if (exited) {
          const suffix =
            exitDetails?.code != null
              ? `Process exited with code ${exitDetails.code}.`
              : exitDetails?.signal
                ? `Process exited with signal ${exitDetails.signal}.`
                : "Process exited before becoming ready.";
          state.lastError = suffix;
          throw new Error(buildStartupError(`OpenSlide Python service crashed during startup. ${suffix}`));
        }
      }

      state.lastError = "OpenSlide Python service did not become ready in time.";
      throw new Error(buildStartupError("OpenSlide Python service did not become ready in time."));
    })().finally(() => {
      state.startPromise = null;
    });
  }

  return state.startPromise;
}

function getManifestPath(slideId) {
  return path.join(TILES_DIR, slideId, "openslide-manifest.json");
}

function readManifest(slideId) {
  const manifestPath = getManifestPath(slideId);
  if (!fs.existsSync(manifestPath)) return null;

  try {
    return JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  } catch {
    return null;
  }
}

async function getOpenSlideHealth() {
  try {
    const health = await ensureOpenSlideService();
    return {
      ok: !!health.ok,
      bindingLoaded: !!health.openslide_loaded,
      platform: health.platform || process.platform,
      serviceUrl: SERVICE_URL,
      pythonVersion: health.python_version || null,
      openslideVersion: health.openslide_version || null,
      message: health.message || "OpenSlide Python service is running.",
    };
  } catch (error) {
    return {
      ok: false,
      bindingLoaded: false,
      platform: process.platform,
      serviceUrl: SERVICE_URL,
      logPath: SERVICE_LOG_PATH,
      message: error.message,
    };
  }
}

async function tryOpenSlidePreview(filepath, id) {
  try {
    await ensureOpenSlideService();
    const outputDir = path.join(TILES_DIR, id);
    fs.mkdirSync(outputDir, { recursive: true });

    const response = await fetchJson(
      "/prepare",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slide_id: id,
          filepath,
          output_dir: outputDir,
          tile_size: 254,
          overlap: 1,
          tile_format: "jpeg",
          limit_bounds: false,
        }),
      },
      120000
    );

    if (!response.ok) {
      return {
        available: true,
        opened: false,
        previewReady: false,
        dziReady: false,
        message: response.data?.message || "Python OpenSlide service failed to prepare the slide.",
      };
    }

    return {
      available: true,
      opened: true,
      previewReady: !!response.data.preview_ready,
      dziReady: !!response.data.dzi_ready,
      imageUrl: response.data.preview_ready ? `/tiles/${id}/preview.jpg` : null,
      tileUrl: response.data.dzi_ready ? `/tiles/${id}/${id}.dzi` : null,
      metadata: response.data.metadata || null,
      message: response.data.message || "Python OpenSlide service prepared the slide.",
    };
  } catch (error) {
    return {
      available: false,
      opened: false,
      previewReady: false,
      dziReady: false,
      message: `Python OpenSlide service error: ${error.message}`,
    };
  }
}

async function fetchOpenSlideTile(slideId, level, col, row, format) {
  const manifest = readManifest(slideId);
  if (!manifest) {
    return { ok: false, status: 404, message: "OpenSlide manifest not found." };
  }

  await ensureOpenSlideService();
  const query = new URLSearchParams({
    filepath: manifest.filepath,
    level: String(level),
    col: String(col),
    row: String(row),
    tile_size: String(manifest.tile_size || 254),
    overlap: String(manifest.overlap || 1),
    tile_format: format || manifest.tile_format || "jpeg",
    limit_bounds: String(!!manifest.limit_bounds),
  });

  const response = await fetchBinary(`/tile?${query.toString()}`);
  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      message: response.buffer.toString("utf8") || "Tile generation failed.",
    };
  }

  return {
    ok: true,
    status: 200,
    contentType: response.contentType,
    buffer: response.buffer,
  };
}

export { fetchOpenSlideTile, getOpenSlideHealth, tryOpenSlidePreview };
