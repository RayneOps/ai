import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const SRC = path.resolve(__dirname, "../..");

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [full] : [];
  });
}

const FILES = sourceFiles(SRC).map((file) => ({ file: path.relative(SRC, file), text: readFileSync(file, "utf8") }));

const ROUTING_ONLY = new Set<string>();

const DISCONTINUED = /openorbit|forgemind|aeryn|venturepilot|raynechat|operyn|orvia|novracademy/i;

const BANNED_PHRASES = [
  "subject to confirmation",
  "coming soon",
  "unlock your potential",
  "revolutionize your business",
  "cutting-edge",
  "seamless innovation",
  "transform your digital journey",
  "empowering businesses",
];

describe("source content", () => {
  it("names no discontinued product or pilot outside the 410 routing list", () => {
    for (const { file, text } of FILES) {
      if (ROUTING_ONLY.has(file)) continue;
      expect(text, file).not.toMatch(DISCONTINUED);
    }
  });

  it("uses none of the banned marketing phrases", () => {
    for (const { file, text } of FILES) {
      for (const phrase of BANNED_PHRASES) expect(text.toLowerCase(), `${file}: ${phrase}`).not.toContain(phrase);
    }
  });

  it("makes no claim of past projects, clients or typical buyers", () => {
    for (const { file, text } of FILES) {
      expect(text, file).not.toMatch(/every system we build|we usually recommend|buyers usually|most engagements|our clients|past clients have|we have delivered/i);
    }
  });

  it("never uses the retired apex host for the site's own absolute URLs", () => {
    for (const { file, text } of FILES) {
      if (ROUTING_ONLY.has(file)) continue;
      expect(text, file).not.toMatch(/https:\/\/rayneops\.dev\/\S*[^"]|"https:\/\/rayneops\.dev"/);
    }
  });

  it("never describes the business as Company 2 or Company Two", () => {
    for (const { file, text } of FILES) expect(text, file).not.toMatch(/company\s*(2|two)/i);
  });

  it("makes no incorporation or registration claim", () => {
    for (const { file, text } of FILES) {
      if (file === path.normalize("lib/config/legal.ts")) continue;
      expect(text, file).not.toMatch(/\bCAC\b|incorporated in|registered company|limited company|\bRC ?\d{4,}/);
    }
  });

  it("contains no budget field", () => {
    for (const { file, text } of FILES) expect(text, file).not.toMatch(/budget/i);
  });

  it("keeps the WhatsApp destination in one place, with the correct international number", () => {
    const uses = FILES.filter(({ text }) => text.includes("wa.me/"));
    expect(uses.map(({ file }) => file)).toEqual([path.normalize("lib/config/site.ts")]);
    expect(uses[0].text).toContain('"https://wa.me/2348070804833"');
  });

  it("keeps the old analytics and consent code out", () => {
    for (const { file, text } of FILES) expect(text, file).not.toMatch(/next-themes|trackEvent|CookieBanner|react-hook-form/);
  });

  it("has no newsletter, subscription or mailing-list code outside the 410 routing list", () => {
    for (const { file, text } of FILES) {
      if (ROUTING_ONLY.has(file)) continue;
      expect(text, file).not.toMatch(/newsletter|unsubscri|mailing.list|insights|subscriber|email-preferences|emailBlacklisted|early.access/i);
    }
  });

  it("never calls the Brevo contacts or lists APIs", () => {
    for (const { file, text } of FILES) expect(text, file).not.toMatch(/api\.brevo\.com\/v3\/(contacts|lists)/);
  });

  it("keeps Brevo transactional email", () => {
    const uses = FILES.filter(({ text }) => text.includes("api.brevo.com/v3/smtp/email"));
    expect(uses.map(({ file }) => file)).toEqual([path.normalize("lib/email/transactional.ts")]);
  });
});
