// Runs `cargo tauri <args>` on Windows, even when npm is started from WSL.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const args = process.argv.slice(2);
const isWsl = process.platform === "linux" && /microsoft/i.test(readFileSync("/proc/version", "utf8"));

let result;
if (isWsl) {
  // cmd.exe starts in the Windows equivalent of the current /mnt/c/... folder.
  result = spawnSync("cmd.exe", ["/c", "cargo", ...args], { stdio: "inherit" });
} else {
  result = spawnSync("cargo", args, { stdio: "inherit", shell: process.platform === "win32" });
}
process.exit(result.status ?? 1);
