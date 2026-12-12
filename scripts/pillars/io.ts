import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

/** Resolve a submodule's checked-out short HEAD SHA, falling back if Git is unavailable. */
export function submoduleShortSha(submoduleDir: string, fallback: string): string {
  try {
    return (
      execFileSync("git", ["-C", submoduleDir, "rev-parse", "--short", "HEAD"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }).trim() || fallback
    );
  } catch {
    return fallback;
  }
}

export function writeText(target: string, content: string): void {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content, "utf8");
}

export function readText(target: string): string {
  return fs.readFileSync(target, "utf8");
}

export function yamlFrontmatter(entries: Record<string, unknown>): string {
  const lines: string[] = ["---"];
  for (const [key, value] of Object.entries(entries)) {
    if (value === undefined) continue;
    if (typeof value === "string") {
      lines.push(`${key}: ${JSON.stringify(value)}`);
    } else if (Array.isArray(value)) {
      lines.push(`${key}:`);
      for (const item of value) {
        lines.push(`  - ${JSON.stringify(item)}`);
      }
    } else if (typeof value === "object" && value !== null) {
      lines.push(`${key}:`);
      for (const [k, v] of Object.entries(value as Record<string, string>)) {
        lines.push(`  ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
      }
    }
  }
  lines.push("---", "");
  return lines.join("\n");
}
