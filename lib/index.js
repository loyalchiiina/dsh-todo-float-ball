// dsh-todo-float-ball - host half.
// Dual-face mount (identical shape to the verified dsh-font-enhancer):
//   (1) the host registers a loopback-only health route so the bundle has a real
//       cordis activate (inject=['webServer']);
//   (2) since v0.9.0 the host ALSO injects a short "todo discipline" system-prompt
//       section (inject adds 'systemPrompt'), so the todo rules hold in every
//       session / preset / desktop+web build even when the `todo-show-discipline`
//       skill was never loaded (skills are loaded on demand, the prompt section is
//       resident). The long-form rules stay in the skill; this text carries only
//       the 5 hardest ones, because a system-prompt section costs tokens in EVERY
//       session.
// The visual work still lives in lib/client.js, mounted by the client-modules
// system once the host activates. Works on both web and desktop profiles.

import { readFileSync, existsSync, mkdirSync, writeFileSync, readdirSync, statSync, realpathSync, unlinkSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, basename } from "node:path";
import { homedir } from "node:os";
import { spawn } from "node:child_process";
import { request as httpsGet } from "node:https";

// ============================================================================
// v1.3.10 自更新（「更新版本」按钮宿主侧）：移植自同作者 dsh-skill-browser 的
// lib/selfupdate.js。客户端 1.3.9 及以前把 base 写死成 "/dsh-skill-browser"，
// 等于拿着本插件的包名去问另一个插件的宿主半 —— 必然失败；1.3.10 起 base 改为
// "/dsh-todo-float-ball"，这套路由就是它要打的那一端。
// 铁律：只查 npm registry（先 npmmirror 后 npmjs，10 分钟缓存）；拒绝 link:/file:
// 本地链接安装（那会覆盖工作副本）；装前备份 profile/package.json；pnpm 失败降级
// npm install；永不自己重启，只回 needRestart 让用户去点「退出并重启」。
// ============================================================================
var REGISTRY_TTL_MS = 10 * 60 * 1000;
var REG_CACHE = {};
var APPLYING = false;
var LAST_LOG = "";

function getJson(url, timeoutMs) {
  return new Promise(function (resolve) {
    var req = httpsGet(url, { headers: { accept: "application/json", "user-agent": "dsh-plugin-selfupdate" } }, function (res) {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        return resolve(getJson(res.headers.location, timeoutMs));
      }
      var chunks = [];
      res.on("data", function (c) { chunks.push(c); });
      res.on("end", function () {
        if (res.statusCode !== 200) return resolve({ ok: false, error: "HTTP " + res.statusCode });
        try { resolve({ ok: true, body: JSON.parse(Buffer.concat(chunks).toString("utf8")) }); }
        catch (e) { resolve({ ok: false, error: "bad json" }); }
      });
    });
    req.on("error", function (e) { resolve({ ok: false, error: String(e && e.message || e) }); });
    req.setTimeout(timeoutMs || 8000, function () { try { req.destroy(); } catch (e) {} resolve({ ok: false, error: "timeout" }); });
  });
}

function compareVer(a, b) {
  var norm = function (v) { return String(v || "").replace(/^v/i, "").split(/[.+-]/).map(function (x) { return parseInt(x, 10) || 0; }); };
  var pa = norm(a), pb = norm(b);
  for (var i = 0; i < Math.max(pa.length, pb.length, 3); i++) {
    var d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d > 0 ? 1 : -1;
  }
  return 0;
}

// 本包真实加载位置 + 安装方式。
function detectInstall(pkgName) {
  var out = { ok: false, error: "", pluginDir: "", profileDir: "", profileFile: "", installType: "", depSpec: "" };
  var mePath = fileURLToPath(import.meta.url);
  var pkgRoot = dirname(dirname(mePath));
  if (!existsSync(join(pkgRoot, "package.json"))) { out.error = "定位本插件目录失败"; return out; }
  out.pluginDir = pkgRoot;
  var nmDir = dirname(pkgRoot);
  if (basename(nmDir) === "node_modules") out.profileDir = dirname(nmDir);
  if (!out.profileDir) { out.error = "本插件不在 <profile>/node_modules 下（可能是链接安装），无法自我更新"; return out; }
  out.profileFile = join(out.profileDir, "package.json");
  try {
    var raw = readFileSync(out.profileFile, "utf8");
    if (raw.charCodeAt(0) === 0xfeff) raw = raw.slice(1);
    var pj = JSON.parse(raw);
    var dep = String((pj.dependencies && pj.dependencies[pkgName]) || "");
    out.depSpec = dep;
    if (/^(link|file|portal):/i.test(dep)) { out.error = "当前是本地链接安装（" + dep + "），拒绝用 npm 覆盖工作副本"; return out; }
    out.ok = true;
    out.installType = "registry";
  } catch (e) { out.error = "读取 profile package.json 失败：" + String(e && e.message || e); }
  return out;
}

function localVer(pluginDir, dflt) {
  try {
    var raw = readFileSync(join(pluginDir, "package.json"), "utf8");
    if (raw.charCodeAt(0) === 0xfeff) raw = raw.slice(1);
    return JSON.parse(raw).version || dflt;
  } catch (e) { return dflt; }
}

function fetchLatest(pkgName) {
  var now = Date.now();
  var c = REG_CACHE[pkgName];
  if (c && now - c.at < REGISTRY_TTL_MS) return Promise.resolve(c.value);
  var urls = [
    "https://registry.npmmirror.com/" + encodeURIComponent(pkgName) + "/latest",
    "https://registry.npmjs.org/" + encodeURIComponent(pkgName) + "/latest"
  ];
  var step = function (i, last) {
    if (i >= urls.length) return Promise.resolve(last);
    return getJson(urls[i], 8000).then(function (r) {
      if (r.ok && r.body && r.body.version) {
        var v = { ok: true, latest: String(r.body.version), registry: urls[i] };
        REG_CACHE[pkgName] = { at: now, value: v };
        return v;
      }
      return step(i + 1, { ok: false, error: (r.error || "unknown") + " @ " + urls[i] });
    });
  };
  return step(0, { ok: false, error: "no registry" });
}

function checkUpdate(pkgName) {
  var install = detectInstall(pkgName);
  var current = install.ok ? localVer(install.pluginDir, "0.0.0") : PKG_VERSION;
  return fetchLatest(pkgName).then(function (r) {
    if (!r.ok) return { ok: false, current: current, error: "查询最新版失败：" + r.error };
    return {
      ok: true, current: current, latest: r.latest,
      hasUpdate: compareVer(r.latest, current) > 0,
      upToDate: compareVer(r.latest, current) <= 0,
      installType: install.installType || "none",
      installError: install.error || "",
      registry: r.registry || "",
      needRestart: true
    };
  });
}

function runPm(pm, args, cwd) {
  return new Promise(function (resolve) {
    var cmd = process.platform === "win32" ? "cmd.exe" : pm;
    var finalArgs = process.platform === "win32" ? ["/c", pm].concat(args) : args;
    var child = spawn(cmd, finalArgs, { cwd: cwd, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
    var out = "";
    child.stdout.on("data", function (d) { out += d.toString("utf8"); });
    child.stderr.on("data", function (d) { out += d.toString("utf8"); });
    child.on("error", function (e) { resolve({ ok: false, log: out + "\nspawn error: " + String(e && e.message || e) }); });
    child.on("close", function (code) { resolve({ ok: code === 0, log: out }); });
  });
}

function applyUpdate(pkgName) {
  if (APPLYING) return Promise.resolve({ ok: false, error: "另一次更新正在进行中", busy: true });
  var install = detectInstall(pkgName);
  if (!install.ok) return Promise.resolve({ ok: false, error: install.error });
  return fetchLatest(pkgName).then(function (r) {
    if (!r.ok) return { ok: false, error: "查询最新版失败：" + r.error };
    var current = localVer(install.pluginDir, "0.0.0");
    if (compareVer(r.latest, current) <= 0) return { ok: true, upToDate: true, current: current, to: current, latest: r.latest };
    APPLYING = true;
    var backup = "";
    try {
      backup = install.profileFile + ".bak-" + new Date().toISOString().replace(/[:.]/g, "-");
      try { writeFileSync(backup, readFileSync(install.profileFile), "utf8"); } catch (eB) { backup = ""; }
    } catch (e0) {}
    var spec = pkgName + "@" + r.latest;
    return runPm("pnpm", ["add", spec], install.profileDir).then(function (res) {
      var used = "pnpm", log = res.log;
      var step2 = res.ok ? Promise.resolve({ ok: true }) : runPm("npm", ["install", spec, "--no-audit", "--no-fund"], install.profileDir).then(function (res2) {
        used = "npm"; log = res.log + "\n----\n" + res2.log; return res2;
      });
      return step2.then(function (r2) {
        APPLYING = false;
        if (!r2.ok) {
          LAST_LOG = String(log || "").slice(-4000);
          return { ok: false, error: "安装失败，见日志", log: LAST_LOG, backup: backup };
        }
        LAST_LOG = String(log || "").slice(-4000);
        return { ok: true, from: current, to: localVer(install.pluginDir, current), latest: r.latest, packageManager: used, needRestart: true, backup: backup, log: LAST_LOG };
      });
    });
  });
}

// Version reported by the health route, read from package.json so it can never
// drift from the released version again (it was hardcoded to "0.1.0" from the
// 0.1.0 skeleton until 2026-09-10, and kept reporting 0.1.0 while the package
// had moved on to 0.8.0/0.9.0). Falls back to "unknown" if the file cannot be
// read, so the route never throws.
var PKG_VERSION = (function () {
  try {
    var here = dirname(fileURLToPath(import.meta.url));
    return JSON.parse(readFileSync(join(here, "..", "package.json"), "utf8")).version;
  } catch (e) {
    return "unknown";
  }
})();

var SETTINGS_PREFIX = "/dsh-todo-float-ball";

// Ball skin catalogue, lazy half. lib/client.js only inlines the three core looks
// (跟随系统 / 官方深色 / 官方浅色); the other 128 designs live in this sibling JSON
// and are pulled through GET /dsh-todo-float-ball/skins-extra the first time the skin
// panel opens. A 5-minute in-memory cache keeps repeat opens cheap without pinning a
// stale file: editing the JSON is picked up after the TTL.
var SKINS_EXTRA_FILE = join(dirname(fileURLToPath(import.meta.url)), "skins-extra.json");
var SKINS_EXTRA_CACHE = { at: 0, body: "" };
function readSkinsExtra() {
  var now = Date.now();
  if (SKINS_EXTRA_CACHE.body && now - SKINS_EXTRA_CACHE.at < 5 * 60 * 1000) return SKINS_EXTRA_CACHE.body;
  var raw = readFileSync(SKINS_EXTRA_FILE, "utf8");
  if (raw.charCodeAt(0) === 0xfeff) raw = raw.slice(1);
  var body = JSON.stringify(JSON.parse(raw));
  SKINS_EXTRA_CACHE = { at: now, body: body };
  return body;
}

// Stable identifier of the injected prompt section (same naming style as
// dsh-taskboard's own `TASKBOARD_PROTOCOL` section).
var DISCIPLINE_SECTION_NAME = "todo-discipline";

// Sort position. section() orders are plain numbers sorted ascending; the
// built-in band is DEPLOYMENT_PERSONA=0 -> PLAN_POLICY=500 -> TEAM_POLICY=600
// (see @deepseek-ai/dsh-system-prompt SECTION_ORDERS), and dsh-taskboard puts
// its protocol section at 180. 190 therefore keeps this discipline inside the
// same "how to work" band as the task-board protocol (rendered right after it,
// so the two work-discipline blocks stay together), stays clear of the 500
// plan-policy boundary, and leaves 181..189 free for future sections.
var DISCIPLINE_SECTION_ORDER = 190;

// Injected text - Chinese, deliberately short (hard character budget: <=500,
// actual ~400). Only the 6 hardest rules; everything else belongs to the
// `todo-show-discipline` skill, which is loaded on demand.
var DISCIPLINE_TEXT = [
  "【todo 进度表纪律 · 由 dsh-todo-float-ball 插件常驻注入，无需加载技能】",
  "1. 每个回复 turn 的第一个工具调用必须是 todo_write：覆盖式写回完整清单；先写 todo，再做检查、汇报或执行。",
  "2. 清单只增不减：已完成项保留并标 completed，绝不删除、折叠或合并；新任务到达但旧任务未完成时合并追加，禁止替换式清空重写。",
  "3. 进行中项必须带实时进度数字（如「19号 120rpm 求解 278/1000」）；每完成一步立即刷新状态。",
  "4. 用户说「消失／少了／不见了／关了」＝ 本纪律被违反：立即补全完整清单，并说明当轮首动作漏写。",
  "5. 全部任务实际完成时也要再写一次 todo_write（全标 completed），不得残留 in_progress／pending。",
  "6. 🔴 正文待办必入清单（2026-09-17 用户强制）：回复正文一旦出现「待办／待审批／还没弄的／未完成／后续要」事项，必须同轮将其同步追加进 todo 清单，禁止只写在正文不进清单；正文待办与 todo 清单必须一致（曾实测漏写：正文列 3 项待办未入清单）。",
  "7. 展示层（2026-12-29）：仍须用 todo_write 提交完整清单（覆盖式、只增不减）；但回复正文只汇报本次变化与进行中项，已完成项不在正文重复罗列。"
].join("\n");

// ---------------------------------------------------------------------------
// v1.0.0: coexistence guard with the official @deepseek-ai/dsh-timeline plugin.
//
// Timeline defaults `allowTodo:false` and does
//   agent.ctx.tools.restrict({ deny: ["todo_write"] })
// plus a guard that returns TIMELINE_TOOL_UNAVAILABLE. Our hard gate (below)
// REQUIRES the first tool call of every turn to be todo_write, so if both are
// active the gate and the deny fight each other and the agent cannot progress.
// The fix is to YIELD: while Timeline is enabled we register neither the
// discipline prompt section nor the hard gate, and any gate already registered
// (Timeline loaded after us) re-checks on every call and passes through.
//
// Detection mirrors Timeline's own conflict check (its index.js L3605): walk
// ctx.get("loader").entries() for a non-disabled timeline entry. Both the
// experimental official package and the standalone package names are covered.
function timelineEnabled(ctx) {
  try {
    var loader = ctx.get && ctx.get("loader");
    if (!loader || typeof loader.entries !== "function") return false;
    for (var entry of loader.entries()) {
      if (!entry || entry.disabled) continue;
      var raw = entry.options && entry.options.name ? String(entry.options.name) : "";
      var id = raw.replace(/^cordis:/u, "");
      if (id === "@deepseek-ai/dsh-timeline" || id === "@magolor/dsh-timeline") return true;
    }
  } catch (e) {}
  return false;
}

export var name = "dsh-todo-float-ball";
export var inject = ["webServer", "systemPrompt"];

function isLoopback(req) {
  var a = (req.socket && req.socket.remoteAddress) || "";
  var n = a.toLowerCase();
  if (n === "::1") return true;
  if (n.startsWith("::ffff:")) return n.slice(7).startsWith("127.");
  return n.startsWith("127.");
}

// ============================================================================
// v1.3.9 维护按钮宿主侧：退出并重启（/restart-app）+ 热重载（/reload）+ 探针（/rev）
// 移植自同作者 dsh-skill-browser 的成熟实现（本插件客户端 lib/client.js 的
// restartAppFlow / hotReloadFlow 一直在 POST 这三个路由，但此前宿主 index.js 根本
// 没注册它们 → 一路 404 → 按钮「点了没反应/无法重启」。这里把宿主侧补齐。
// 重启编排要点（实测血泪，详见 dsh-skill-browser 同名函数）：WMI 脱钩起 stage2.ps1，
// 不用 detached（Windows 会秒退）、不强杀前用 CloseMainWindow（隐藏窗会卡死）、
// 拉 exe 必须带当前 profile 绝对路径与消毒后的环境，否则会落回另一套客户端。
// ============================================================================
var RELOAD_V = new URL(import.meta.url).search || "";
// 1.3.11：LIVE 必须挂到 globalThis —— 热重载会造出**新的模块实例**，如果 gen 是模块级变量，
// 新实例自己那份 gen 从 1 开始，旧 handler（仍在服务 /rev）永远读不到递增，客户端轮询
// 25 次后必报「客户端 bundle 没重建」。照抄 dsh-skill-browser 的 globalThis 共享口径。
var LIVE = globalThis.__TFB_LIVE__ || (globalThis.__TFB_LIVE__ = { gen: 1 });

function restartLogPath() { return join(ownDataRoot(), "data", "dsh-todo-float-ball", "restart.log"); }
function restartStage2Path() { return join(ownDataRoot(), "data", "dsh-todo-float-ball", "restart-stage2.ps1"); }

// 本次内核的数据根（零延迟，环境变量优先）
function envDataRoots() {
  var out = [];
  var pick = function (v) {
    var s = String(v || "").trim().replace(/^"|"$/g, "");
    if (!s) return;
    if (/^[a-z]+:\/\//i.test(s)) return;
    if (s.indexOf("/") < 0 && s.indexOf("\\") < 0) return;
    if (out.indexOf(s) < 0) out.push(s);
  };
  pick(process.env.DSH_HOME);
  pick(process.env.DSH_PROFILE_DIR && dirname(dirname(String(process.env.DSH_PROFILE_DIR).replace(/[\\\/]+$/, ""))));
  pick(process.env.DSH_DATA_DIR);
  pick(process.env.DATA_ROOT);
  pick(process.env.DSH_DOCS_ROOT);
  return out;
}
function envProfileDir() {
  var p = String(process.env.DSH_PROFILE_DIR || "").trim().replace(/^"|"$/g, "");
  if (!p) return "";
  try { if (!statSync(p).isDirectory()) return ""; } catch (e) { return ""; }
  return p;
}
function ownDataRoot() {
  var roots = envDataRoots();
  if (roots.length) return roots[0];
  var pd = envProfileDir();
  if (pd) {
    var up1 = dirname(pd);
    if (String(up1).toLowerCase().slice(-9) === "\\profiles") return dirname(up1);
    return up1;
  }
  return join(homedir(), ".dsh-official");
}
function samePath(a, b) {
  if (!a || !b) return false;
  var na = a, nb = b;
  try { na = realpathSync(a); } catch (e1) { na = a; }
  try { nb = realpathSync(b); } catch (e2) { nb = b; }
  return String(na).replace(/[\\\/]+/g, "\\").replace(/\\+$/, "").toLowerCase() ===
         String(nb).replace(/[\\\/]+/g, "\\").replace(/\\+$/, "").toLowerCase();
}

// 判定当前是否被 Electron 桌面端承载、能否重启，并零延迟算出本次真实 profile。
function desktopRestartInfo() {
  var exe = String(process.execPath || "");
  var info = {
    available: false, reason: "", appPath: exe,
    parentPid: process.ppid || 0, hostPid: process.pid,
    platform: process.platform,
    electron: !!(process.versions && process.versions.electron),
    packaged: false, profileName: "", profileDir: "", dataRoot: ownDataRoot(),
    restArgs: []
  };
  try { info.packaged = !!exe && existsSync(join(dirname(exe), "resources", "app.asar")); } catch (e) { info.packaged = false; }
  // profile 目录反查：环境变量优先，兜底按本插件实装位置比对
  try {
    var meUrl = (typeof import.meta !== "undefined" && import.meta && import.meta.url) ? import.meta.url : "";
    var meDir = "";
    if (meUrl) {
      var mePath = meUrl.replace(/^file:\/{2,}/i, "").replace(/[?#].*$/, "");
      try { mePath = decodeURIComponent(mePath); } catch (eD) {}
      if (/^\/[A-Za-z]:/.test(mePath)) mePath = mePath.slice(1);
      meDir = dirname(mePath);
    }
    var envPd = envProfileDir();
    if (envPd) { info.profileDir = envPd; info.profileName = basename(envPd); }
    if (!info.profileDir && meDir) {
      var roots = envDataRoots(); roots.push(join(homedir(), ".dsh-official"));
      var ordered = [];
      for (var oi = 0; oi < roots.length; oi++) { var rr = String(roots[oi] || ""); if (rr && ordered.indexOf(rr) < 0) ordered.push(rr); }
      for (var ri = 0; ri < ordered.length && !info.profileDir; ri++) {
        var pdir = join(ordered[ri], "profiles");
        var names = [];
        try { names = readdirSync(pdir); } catch (eL) { continue; }
        for (var i = 0; i < names.length && !info.profileDir; i++) {
          var nm = names[i];
          if (nm.charAt(0) === "_" || nm === "node_modules" || nm === "shared-agent-presets") continue;
          var pd = join(pdir, nm);
          try { if (!statSync(pd).isDirectory()) continue; } catch (eS) { continue; }
          var link = join(pd, "node_modules", "dsh-todo-float-ball");
          var real = "";
          try { real = realpathSync(link); } catch (eR) { real = ""; }
          if (real && meDir && samePath(real, meDir)) { info.profileDir = pd; info.profileName = nm; }
        }
      }
    }
  } catch (ePD) { info.profileName = ""; }
  var finish = function () {
    if (info.platform !== "win32") { info.reason = "目前只支持 Windows 桌面端"; return info; }
    if (!info.electron) { info.reason = "当前不是桌面端进程（终端里的 dsh 没有界面壳可重启）"; return info; }
    if (!info.packaged) { info.reason = "可执行文件旁没有 resources\\app.asar，不是打包桌面端"; return info; }
    if (!(info.parentPid > 0) || info.parentPid === info.hostPid) { info.reason = "拿不到 Electron 主进程 PID（process.ppid 无效）"; return info; }
    info.available = true;
    return info;
  };
  return finish();
}

function spawnDesktopRestart(info, port) {
  var log = restartLogPath();
  var stage2 = restartStage2Path();
  try { mkdirSync(dirname(log), { recursive: true }); } catch (e0) {}
  var q = function (s) { return "'" + String(s).replace(/'/g, "''") + "'"; };
  var lq = q(log);
  var pp = String(info.parentPid);
  var hp = String(info.hostPid);
  var pn = port ? String(parseInt(port, 10) || 0) : "0";
  try { if (info.profileDir || info.profileName) writeFileSync(join(dirname(log), "restart-origin.json"), JSON.stringify({ profileDir: info.profileDir || "", profileName: info.profileName || "", dataRoot: info.dataRoot || "", at: Date.now() }), "utf8"); } catch (eN) {}
  var restartArgs = (info && info.restArgs && info.restArgs.length)
    ? info.restArgs.filter(function (a) { return a !== null && a !== undefined && String(a) !== ""; })
    : [];
  // 只有确有参数时才拼 -ArgumentList；空数组传 @() 会触发 Start-Process "参数为 Null 或为空" 校验错误（曾致重启后不拉起）
  var argClause = restartArgs.length
    ? " -ArgumentList @(" + restartArgs.map(q).join(", ") + ")"
    : "";
  var lines = [
    "try {",
    "  Add-Content -LiteralPath " + lq + " -Value ('[' + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss') + '] restart: parent=" + pp + " host=" + hp + " port=" + pn + " profile=' + " + q(info.profileDir || "") + ")",
    "  $pk = Get-Process -Id " + pp + " -ErrorAction SilentlyContinue",
    "  if ($pk) { try { $pk.Kill() } catch { try { Stop-Process -Id " + pp + " -Force -ErrorAction SilentlyContinue } catch {} } }",
    "  for ($i = 0; $i -lt 80; $i++) { if (-not (Get-Process -Id " + pp + " -ErrorAction SilentlyContinue)) { break }; Start-Sleep -Milliseconds 250 }",
    "  if (Get-Process -Id " + pp + " -ErrorAction SilentlyContinue) { Stop-Process -Id " + pp + " -Force -ErrorAction SilentlyContinue; Add-Content -LiteralPath " + lq + " -Value 'parent force-killed' } else { Add-Content -LiteralPath " + lq + " -Value 'parent exited' }",
    "  $hk = Get-Process -Id " + hp + " -ErrorAction SilentlyContinue",
    "  if ($hk) { try { $hk.Kill() } catch { try { Stop-Process -Id " + hp + " -Force -ErrorAction SilentlyContinue } catch {} } }",
    "  for ($i = 0; $i -lt 40; $i++) { if (-not (Get-Process -Id " + hp + " -ErrorAction SilentlyContinue)) { break }; Start-Sleep -Milliseconds 250 }",
    "  if (Get-Process -Id " + hp + " -ErrorAction SilentlyContinue) { Stop-Process -Id " + hp + " -Force -ErrorAction SilentlyContinue; Add-Content -LiteralPath " + lq + " -Value 'host force-killed' } else { Add-Content -LiteralPath " + lq + " -Value 'host exited' }",
    pn === "0"
      ? "  # no port wait"
      : "  for ($i = 0; $i -lt 80; $i++) { $c = New-Object Net.Sockets.TcpClient; $busy = $false; try { $c.Connect('127.0.0.1', " + pn + "); $busy = $true } catch { $busy = $false } finally { try { $c.Dispose() } catch {} }; if (-not $busy) { break }; Start-Sleep -Milliseconds 250 }",
    "  Start-Sleep -Milliseconds 800",
    "  foreach ($n in @('ELECTRON_RUN_AS_NODE','ELECTRON_NO_ATTACH_CONSOLE','ELECTRON_ENABLE_LOGGING','NODE_OPTIONS','NODE_ENV','DSH_HOME','DSH_PROFILE_DIR','DSH_PROFILE','DSH_DATA_DIR','DSH_DOCS_ROOT','DSH_WEB_URL')) { Remove-Item ('Env:' + $n) -ErrorAction SilentlyContinue }",
    (info.dataRoot ? "  $env:DSH_HOME = " + q(info.dataRoot) : "  # dataRoot unknown, leave DSH_HOME unset"),
    "  if (" + q(info.profileName || "") + " -ne '') { $env:DSH_PROFILE = " + q(info.profileName || "") + " }",
    "  if (" + q(info.profileDir || "") + " -ne '') { $env:DSH_PROFILE_DIR = " + q(info.profileDir || "") + " }",
    (port && parseInt(port, 10) > 0 ? "  $env:DSH_WEB_URL = " + q("http://127.0.0.1:" + (parseInt(port, 10) || 0)) : "  # no port"),
    "  $keep = Get-Process -Id " + hp + ", " + pp + " -ErrorAction SilentlyContinue",
    "  if ($keep) { Add-Content -LiteralPath " + lq + " -Value 'abort: old process still alive' } else {",
    "    Start-Process -FilePath " + q(info.appPath) + " -WorkingDirectory " + q(dirname(info.appPath)) + " -WindowStyle Normal" + argClause,
    "    Add-Content -LiteralPath " + lq + " -Value ('env: DSH_HOME=' + [string]$env:DSH_HOME + ' PROFILE_DIR=' + [string]$env:DSH_PROFILE_DIR + ' RUN_AS_NODE=' + [string]$env:ELECTRON_RUN_AS_NODE)",
    "    Add-Content -LiteralPath " + lq + " -Value ('relaunched exe=' + " + q(info.appPath) + " + ' args=' + (" + q(restartArgs.join(" | ")) + "))",
    "  }",
    "} catch { Add-Content -LiteralPath " + lq + " -Value ('[ERR] ' + $_.Exception.Message) }",
    "finally {",
    "  Start-Sleep -Milliseconds 1500",
    "  Remove-Item -LiteralPath " + q(stage2) + " -Force -ErrorAction SilentlyContinue",
    "}"
  ];
  try {
    writeFileSync(stage2, "\ufeff" + lines.join("\r\n") + "\r\n", "utf8");
  } catch (e1) {
    return { error: "写不了重启脚本：" + (e1 && e1.message ? e1.message : String(e1)), log: log };
  }
  var baseSize = 0;
  try { var b0 = readFileSync(log); if (b0) baseSize = b0.length; } catch (e2) { baseSize = 0; }
  var inner = 'powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + stage2 + '"';
  var launcher =
    "$startup = ([WMIClass]'Win32_ProcessStartup').CreateInstance(); $startup.ShowWindow = 0; " +
    "$r = ([WMIClass]'Win32_Process').Create(" + q(inner) + ", [NullString]::Value, $startup); " +
    "if ($r -and $r.ReturnValue -eq 0) { Add-Content -LiteralPath " + lq + " -Value ('wmi spawned stage2 pid=' + $r.ProcessId) } " +
    "else { Add-Content -LiteralPath " + lq + " -Value ('[ERR] wmi create rc=' + $(if ($r) { $r.ReturnValue } else { 'null' })) }";
  var child = spawn("powershell.exe", ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-WindowStyle", "Hidden", "-Command", launcher], {
    stdio: "ignore", windowsHide: true
  });
  if (child && typeof child.unref === "function") { try { child.unref(); } catch (eU) {} }
  return { log: log, pid: child ? child.pid : 0, stage2: stage2, baseSize: baseSize };
}

function pollStage2Launch(log, baseSize, ms, cb) {
  var t0 = Date.now();
  var done = false;
  var finish = function (ok, why) { if (done) return; done = true; cb(ok, why); };
  var tick = function () {
    var buf = null;
    try { buf = readFileSync(log); } catch (e) { buf = null; }
    if (buf && buf.length > (baseSize || 0)) {
      var tail = buf.slice(baseSize || 0).toString("utf8");
      if (tail.indexOf("stage2 pid=") >= 0) return finish(true, "wmi");
      if (tail.indexOf("[ERR] wmi create") >= 0) return finish(false, "wmi-error");
    }
    if (Date.now() - t0 > 600 && baseSize > 0 && buf && buf.length > baseSize) {
      var t2 = buf.slice(baseSize).toString("utf8");
      if (t2.indexOf("restart: parent=") >= 0) return finish(true, "stage2-log");
    }
    if (Date.now() - t0 > ms) return finish(false, "timeout");
    setTimeout(tick, 150);
  };
  tick();
}

function sendJson(res, code, obj) {
  try { res.writeHead(code, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }); res.end(JSON.stringify(obj)); }
  catch (e) { try { res.end(); } catch (e2) {} }
}
function readBody(req, cb) {
  var chunks = [];
  var done = false;
  var finish = function () { if (done) return; done = true; var raw = Buffer.concat(chunks).toString("utf8"); var o = {}; try { o = raw ? JSON.parse(raw) : {}; } catch (e) { o = {}; } cb(o); };
  try {
    req.on("data", function (c) { chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)); });
    req.on("end", finish);
    req.on("error", finish);
  } catch (e) { finish(); }
}

// 热重载（1.3.11 完全照抄 dsh-skill-browser 的 host 半口径）：
//   用 `import(<本文件URL>?v=<ts>)` 重新导入自身模块 —— query 一变，ESM 缓存就失效，
//   磁盘上的新代码被重新解析执行，返回新的模块实例；随后对新实例调一次 apply() 换掉
//   正在服务的 handler，并把 LIVE.gen 自增（LIVE 挂 globalThis，新旧实例共享）。
// 1.3.10 曾改成「写临时副本再 import」，但把模块命名空间对象当源码传进 reloadOne 时
// String() 得到 "[object Module]" 写进 .mjs → import 必抛 SyntaxError → gen 从不递增
// → 客户端轮询 8 秒后误报「客户端 bundle 没重建」。这条弯路已废弃。
// 必须先回包再重载（见 /reload 路由），否则 dispose 会断掉正在回包的连接。
var ACTIVE_CTX = null;   // apply() 里登记，供子路由里的 selfReload 使用

function readOwnVersion() {
  var v = "unknown";
  try { v = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "package.json"), "utf8")).version || v; } catch (e) {}
  return v;
}

async function selfReload(ctx, config) {
  var base = new URL(import.meta.url);
  base.search = "";                                   // 去掉上一次 ?v=，避免时间戳叠加
  var fresh = await import(base.href + "?v=" + Date.now());
  if (!fresh || typeof fresh.apply !== "function") {
    throw new Error("重新导入的模块没有 apply()");
  }
  var oldGen = LIVE.gen;
  LIVE.gen += 1;                                      // 先自增：客户端轮询 /rev 立刻能看到
  var applied = false;
  try {
    // 传 {hotReload:true}：apply 内部只重挂 webServer 路由，不重复注入 prompt/硬门
    fresh.apply(ctx, config, { hotReload: true });
    applied = true;
  } catch (e) {
    // 路由重复注册被宿主拒绝时不算致命：模块实例已换新，gen 已递增，
    // 客户端仍会硬刷新读新 client.js；这里只记一条 warn。
    try { ctx.logger.warn("dsh-todo-float-ball: hot reload apply() rejected: " + (e && e.message ? e.message : e)); } catch (e2) {}
  }
  try { ctx.logger.info("dsh-todo-float-ball: hot-reloaded (host half) gen " + oldGen + " -> " + LIVE.gen + (applied ? "" : " (apply rejected, handler kept)")); } catch (e3) {}
  return { version: readOwnVersion(), gen: LIVE.gen, applied: applied };
}

export function apply(ctx, config, opts) {
  // 1.3.11：热重载（selfReload 里对 fresh 实例再调一次 apply）必须**幂等** ——
  // 只重挂 webServer 路由，绝不重复注册 prompt section / 硬门监听，
  // 否则提示词会加一份、tools/pre-execute 会挂两遍。宿主启动调用不带 opts。
  var HOT = !!(opts && opts.hotReload === true);
  // v1.3.13: 强制关闭时间线让步逻辑，确保硬门始终生效。
  // 用户要求：开启我的插件，强制关闭时间线插件的让步机制。
  var yieldedToTimeline = false; // 强制设为 false，无视时间线插件
  if (yieldedToTimeline) {
    ctx.logger.warn("dsh-todo-float-ball: official dsh-timeline detected (Replace Todo tools). Yielding: todo discipline section and hard gate will NOT be registered to avoid a todo_write deny deadlock. The floating ball stays for display only.");
  } else {
    ctx.logger.info("dsh-todo-float-ball: host half mounted (health api + client)");
  }

  // Config switch `injectDiscipline` (default true).
  // The default is deliberately permissive: an install that carries no `config`
  // row at all - every existing user, including both local profiles - keeps the
  // discipline ON, so this feature is "install the plugin and it works".
  // Turn it OFF from the inserted bundle row (the plugin's own
  // cordis.patch.yml, or a manual mount line in the profile's patch):
  //   - insert:
  //       - id: dsh-todo-float-ball
  //         name: dsh-todo-float-ball
  //         config:
  //           injectDiscipline: false
  // Only an explicit boolean false disables it, so "0"/""/typos cannot silently
  // switch the discipline off. When disabled the section is NOT registered at
  // all (no empty-text section is left behind).
  // v1.0.0: when Timeline owns planning tools, injecting todo rules would tell the
  // agent to call a tool Timeline has denied. Skip the section entirely.
  var injectDiscipline = !HOT && !(config && config.injectDiscipline === false) && !yieldedToTimeline;
  if (injectDiscipline) {
    var disposeSection = ctx.systemPrompt.section({
      name: DISCIPLINE_SECTION_NAME,
      order: DISCIPLINE_SECTION_ORDER,
      text: DISCIPLINE_TEXT
    });
    ctx.effect(function () { return disposeSection; }, "dsh-todo-float-ball: todo discipline section");
    ctx.logger.info("dsh-todo-float-ball: todo discipline prompt section registered (order " + DISCIPLINE_SECTION_ORDER + ", " + DISCIPLINE_TEXT.length + " chars)");
  } else {
    ctx.logger.info("dsh-todo-float-ball: todo discipline prompt section disabled by config (injectDiscipline: false)");
  }

  // ---------------------------------------------------------------------------
  // v0.13.0: HARD GATE - first tool call of every turn must be todo_write.
  //
  // Why: the injected prompt section above is advisory text; in practice the
  // agent (this very plugin's author included) sometimes "forgets" to write the
  // todo list at the start of a turn, especially during long autonomous runs,
  // and the float ball then shows a stale list. Text cannot enforce itself, so
  // this is enforced at the tool dispatch layer instead: the first tool
  // invocation of a turn that is NOT `todo_write` is DENIED with a reason the
  // model reads back, so it corrects itself immediately.
  //
  // How it decides "first tool call of the turn": dsh-agent-loop appends the
  // durable `tool/call` event BEFORE dispatching the call (appendToolCall runs
  // before the dsh-tools scheduler reaches tools/pre-execute), so when the
  // gate runs, exactly one `tool/call` exists in the current turn if this is
  // the first one.
  //
  // Safety: every path is wrapped in try/catch and ANY unexpected shape falls
  // through to next() (allow). A mis-detection therefore degrades to "gate does
  // nothing", never to "blocks legitimate work".
  // ---------------------------------------------------------------------------
  var gateEnabled = !HOT && !(config && config.enforceFirstTodoWrite === false) && !yieldedToTimeline;
  if (gateEnabled) {
    // v1.3.13 修复死锁：加入逃生阀计数器 + 移除不存在的 todo/write 事件检测。
    // 根因：① DSH 内核 SessionEventMap 中没有 'todo/write' 事件类型，第 636 行的
    //   type === "todo/write" 永远匹配不到，hasTodoWriteThisTurn 只能靠 tool/call 的
    //   name 检查设置；② 当 AI 不先调用 todo_write 时，一旦有 2+ 个非 todo 调用就进入
    //   死锁——被拒绝的调用不 append 事件，dispatchedThisTurn 永远 > 1，后续所有调用
    //   全部被拒，形成无法打破的死循环。
    // 修复：① 移除无效的 todo/write 检测；② 加模块级连续拒绝计数器，超过 MAX_DENIALS
    //   后自动放行并重置，确保不会死锁；③ turn/start 时重置计数器。
    var MAX_DENIALS_PER_TURN = 3; // 连续拒绝上限，超过后逃生阀放行
    var denyCountThisTurn = 0;
    var lastTurnStartSeq = -1;

    ctx.on("tools/pre-execute", async function (exec, next) {
      // v1.0.0 dynamic yield: Timeline may load AFTER us (we cannot see it at apply
      // time). Re-check on every dispatch; once Timeline owns todo_write, pass every
      // call through instead of demanding a tool that is about to be denied.
      if (timelineEnabled(ctx)) return next();
      try {
        if (exec && exec.name === "todo_write") {
          denyCountThisTurn = 0; // todo_write 被调用，重置拒绝计数
          return next();
        }
        
        // v1.3.13 搜索工具白名单：搜索类工具始终放行，不受硬门限制
        var toolName = exec && exec.name ? String(exec.name) : "";
        var searchTools = ["web_search", "advanced_search", "multi_search", "research", "cache_search", "domain_search", "platform_search", "video_search", "weather"];
        if (searchTools.indexOf(toolName) !== -1) {
          denyCountThisTurn = 0; // 搜索工具放行，重置计数
          return next();
        }
        
        var session = exec && exec.agent && exec.agent.session;
        if (!session || typeof session.snapshotEvents !== "function") return next();
        var events = session.snapshotEvents();
        if (!events || typeof events[Symbol.iterator] !== "function") return next();

        // 遍历事件，统计本轮状态
        var dispatchedThisTurn = 0;
        var hasTodoWriteThisTurn = false;
        var sawToolName = false;
        var currentTurnSeq = -1;

        for (var ev of events) {
          var type = ev && ev.type;
          if (type === "turn/start") {
            dispatchedThisTurn = 0;
            hasTodoWriteThisTurn = false;
            sawToolName = false;
            // 检测新 turn：如果 seq 变了，重置拒绝计数
            var seq = ev.seq || ev.data && ev.data.seq;
            if (typeof seq === "number" && seq !== lastTurnStartSeq) {
              lastTurnStartSeq = seq;
              denyCountThisTurn = 0;
            }
          } else if (type === "tool/call") {
            dispatchedThisTurn++;
            var callName = (ev.data && ev.data.name) || ev.name;
            if (typeof callName === "string" && callName) {
              sawToolName = true;
              if (callName === "todo_write") hasTodoWriteThisTurn = true;
              var callArgs = (ev.data && ev.data.arguments) || ev.arguments;
              if (typeof callArgs === "string" && callArgs.indexOf("todo_write") !== -1) hasTodoWriteThisTurn = true;
            }
          }
        }

        // 如果本轮已有 todo_write，重置计数并放行
        if (hasTodoWriteThisTurn) {
          denyCountThisTurn = 0;
          return next();
        }

        // fail-open：本 turn 有调用但一个 name 都读不到（事件结构不符）→ 放行，绝不阻塞
        if (!sawToolName) return next();

        // 判定是否需要拒绝
        if (dispatchedThisTurn > 1 && !hasTodoWriteThisTurn) {
          denyCountThisTurn++;
          
          // 逃生阀：连续拒绝超过阈值，自动放行打破死锁
          if (denyCountThisTurn >= MAX_DENIALS_PER_TURN) {
            ctx.logger.info("dsh-todo-float-ball: GATE escape valve triggered after " + denyCountThisTurn + " denials, allowing \"" + String(exec.name) + "\"");
            denyCountThisTurn = 0; // 重置，避免影响后续 turn
            return next();
          }
          
          ctx.logger.info("dsh-todo-float-ball: GATE denied \"" + String(exec.name) + "\" (no todo_write in this turn yet, denial #" + denyCountThisTurn + ")");
          return {
            kind: "deny",
            reason: "【todo硬约束】本轮首个工具调用须为 todo_write。请先写回完整清单（已完成标completed、只增不减、进行中带进度），再执行其它工具。尝试3次仍无法写todo将自动放行避免死锁。"
          };
        }
      } catch (err) {
        try { ctx.logger.warn("dsh-todo-float-ball: todo gate error, allowing call: " + String(err)); } catch (_) {}
      }
      return next();
    });
    ctx.logger.info("dsh-todo-float-ball: hard gate registered with escape valve (max " + MAX_DENIALS_PER_TURN + " denials per turn)");
  } else {
    ctx.logger.info("dsh-todo-float-ball: hard gate disabled by config (enforceFirstTodoWrite: false)");
  }

  // 1.3.11：路由注册体抽成具名函数 —— 热重载（HOT）时直接再执行一次重挂路由，
  // 不走 ctx.effect，否则每重载一次就多挂一个 effect（桩测试实测 effect 3->4 泄漏）。
  var registerRoutes = function () {
    var h1 = ctx.webServer.register({ kind: "exact", path: SETTINGS_PREFIX + "/health", handler: function (req, res) {
      if (!isLoopback(req)) { res.writeHead(403); res.end(); return; }
      res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: true, plugin: "dsh-todo-float-ball", version: PKG_VERSION, gen: LIVE.gen, timelineYielded: timelineEnabled(ctx) }));
    }});
    var h2 = ctx.webServer.register({ kind: "exact", path: SETTINGS_PREFIX + "/client-alive", handler: function (req, res) {
      ctx.logger.info("dsh-todo-float-ball: CLIENT-ALIVE ping received from browser");
      res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: true }));
    }});
    // Lazy skin catalogue route: GET /dsh-todo-float-ball/skins-extra
    // Read-only. Serves lib/skins-extra.json (the 128 designs that are no longer
    // inlined in the bundle) so the client can register them on demand.
    var h3 = ctx.webServer.register({ kind: "exact", path: SETTINGS_PREFIX + "/skins-extra", handler: function (req, res) {
      if (!isLoopback(req)) { res.writeHead(403); res.end(); return; }
      try {
        var skins = readSkinsExtra();
        res.writeHead(200, { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=300" });
        res.end(skins);
      } catch (e) {
        res.writeHead(500, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
        res.end(JSON.stringify({ ok: false, error: String(e) }));
      }
    }});

    // GET /rev：热重载探针（gen 变了 = 宿主半已换新代码）
    var h4 = ctx.webServer.register({ kind: "exact", path: SETTINGS_PREFIX + "/rev", handler: function (req, res) {
      sendJson(res, 200, { ok: true, version: PKG_VERSION, gen: LIVE.gen, ts: Date.now() });
    }});

    // POST /reload：热重载宿主半（先回包再重载，避免断连）
    var h5 = ctx.webServer.register({ kind: "exact", path: SETTINGS_PREFIX + "/reload", handler: function (req, res) {
      if (!isLoopback(req)) { res.writeHead(403); res.end(); return; }
      sendJson(res, 200, { ok: true, version: PKG_VERSION, gen: LIVE.gen, reloading: true });
      setTimeout(function () {
        selfReload(ctx, config).then(function (r) {
          ctx.logger.info("dsh-todo-float-ball: hot-reloaded (host half) -> " + r.version + " gen " + r.gen);
        }).catch(function (e) {
          ctx.logger.warn("dsh-todo-float-ball: hot reload failed: " + (e && e.message ? e.message : e));
        });
      }, 120);
    }});

    // GET /restart-info：能否重启、为什么不能、exe 与 PID 事实
    var h6 = ctx.webServer.register({ kind: "exact", path: SETTINGS_PREFIX + "/restart-info", handler: function (req, res) {
      sendJson(res, 200, { ok: true, info: desktopRestartInfo(), restartLog: restartLogPath() });
    }});

    // POST /restart-app {port}：先拉起接手脚本（WMI 脱钩）再回包
    var h7 = ctx.webServer.register({ kind: "exact", path: SETTINGS_PREFIX + "/restart-app", handler: function (req, res) {
      if (!isLoopback(req)) { res.writeHead(403); res.end(); return; }
      var rInfo = desktopRestartInfo();
      if (!rInfo.available) { sendJson(res, 200, { ok: false, error: rInfo.reason, info: rInfo }); return; }
      readBody(req, function (body) {
        var port = 0;
        try { port = parseInt(body && body.port, 10) || 0; } catch (ePort) { port = 0; }
        var started = null;
        try {
          started = spawnDesktopRestart(rInfo, port);
        } catch (eSpawn) {
          sendJson(res, 200, { ok: false, error: "拉起重启脚本失败：" + (eSpawn && eSpawn.message ? eSpawn.message : eSpawn) });
          return;
        }
        if (started && started.error) { sendJson(res, 200, { ok: false, error: started.error }); return; }
        ctx.logger.info("dsh-todo-float-ball: restart-app requested -> parent " + rInfo.parentPid);
        pollStage2Launch(started.log, started.baseSize, 4000, function (launched, why) {
          if (!launched) ctx.logger.warn("dsh-todo-float-ball: restart-app launch not confirmed (" + why + "), see " + started.log);
          sendJson(res, 200, {
            ok: true, restarting: true, launched: launched, launchWhy: why,
            parentPid: rInfo.parentPid, hostPid: rInfo.hostPid, appPath: rInfo.appPath, log: started.log
          });
        });
      });
    }});

    // GET /plugin-update：查最新版（npmmirror 优先、npmjs 兜底、10 分钟缓存）
    var h8 = ctx.webServer.register({ kind: "exact", path: SETTINGS_PREFIX + "/plugin-update", handler: function (req, res) {
      if (!isLoopback(req)) { res.writeHead(403); res.end(); return; }
      checkUpdate("dsh-todo-float-ball").then(function (v) { sendJson(res, 200, v); })
        .catch(function (e) { sendJson(res, 500, { ok: false, error: String(e && e.message || e) }); });
    }});

    // POST /plugin-update-apply：在 profile 目录里 pnpm add（失败降级 npm install）
    var h9 = ctx.webServer.register({ kind: "exact", path: SETTINGS_PREFIX + "/plugin-update-apply", handler: function (req, res) {
      if (!isLoopback(req)) { res.writeHead(403); res.end(); return; }
      applyUpdate("dsh-todo-float-ball").then(function (v) { sendJson(res, v.ok ? 200 : 500, v); })
        .catch(function (e) { sendJson(res, 500, { ok: false, error: String(e && e.message || e) }); });
    }});

    // GET /plugin-update-log：上一次安装的尾部日志
    var h10 = ctx.webServer.register({ kind: "exact", path: SETTINGS_PREFIX + "/plugin-update-log", handler: function (req, res) {
      if (!isLoopback(req)) { res.writeHead(403); res.end(); return; }
      sendJson(res, 200, { ok: true, log: LAST_LOG });
    }});

    // GET /restart-log：重启脚本自己的日志尾部（诊断用）
    var h11 = ctx.webServer.register({ kind: "exact", path: SETTINGS_PREFIX + "/restart-log", handler: function (req, res) {
      if (!isLoopback(req)) { res.writeHead(403); res.end(); return; }
      var txt = "";
      try { txt = readFileSync(restartLogPath(), "utf8"); } catch (e) { txt = ""; }
      sendJson(res, 200, { ok: true, log: String(txt).slice(-4000), path: restartLogPath() });
    }});

    // GET /conflict-check：检查与时间线插件的冲突状态
    var h12 = ctx.webServer.register({ kind: "exact", path: SETTINGS_PREFIX + "/conflict-check", handler: function (req, res) {
      if (!isLoopback(req)) { res.writeHead(403); res.end(); return; }
      var timelineActive = timelineEnabled(ctx);
      sendJson(res, 200, { 
        ok: true, 
        todoPluginActive: true,
        timelineActive: timelineActive,
        conflict: timelineActive,
        message: timelineActive ? "检测到时间线插件正在运行。如需启用时间线插件，请先关闭 dsh-todo-float-ball 插件以避免冲突。" : "无冲突"
      });
    }});

    return function () { h1(); h2(); try { h3(); } catch (e) {} try { h4(); } catch (e) {} try { h5(); } catch (e) {} try { h6(); } catch (e) {} try { h7(); } catch (e) {} try { h8(); } catch (e) {} try { h9(); } catch (e) {} try { h10(); } catch (e) {} try { h11(); } catch (e) {} try { h12(); } catch (e) {} };
  };
  if (HOT) {
    // 热重载：直接重挂路由。不走 ctx.effect（否则每重载一次多挂一个 effect）。
    try { registerRoutes(); } catch (eR) { try { ctx.logger.warn("dsh-todo-float-ball: hot reload re-register routes failed: " + (eR && eR.message ? eR.message : eR)); } catch (eR2) {} }
  } else {
    ctx.effect(registerRoutes, "dsh-todo-float-ball: health routes");
  }
}
