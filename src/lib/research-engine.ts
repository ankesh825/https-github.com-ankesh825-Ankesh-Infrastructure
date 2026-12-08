import * as cheerio from "cheerio";
import robotsParser from "robots-parser";
import { prisma } from "./prisma";

const USER_AGENT = "AnkeshInfraResearchBot/1.0 (+public-business-research)";

const BLOCKED_HOSTS = new Set([
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "::1",
  "169.254.169.254",
]);

export function isSafePublicHttpUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    const host = parsed.hostname.toLowerCase();
    if (BLOCKED_HOSTS.has(host)) return null;
    if (
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      host.startsWith("169.254.") ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      host.endsWith(".local") ||
      host.endsWith(".internal")
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

async function checkRobotsAllowed(targetUrl: URL): Promise<boolean> {
  const robotsUrl = `${targetUrl.origin}/robots.txt`;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(robotsUrl, {
      headers: { "User-Agent": USER_AGENT },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      // No robots.txt (404/etc.) permits standard public GET access
      return true;
    }
    const txt = await res.text();
    const robots = robotsParser(robotsUrl, txt);
    return robots.isAllowed(targetUrl.toString(), USER_AGENT) !== false;
  } catch {
    return true;
  }
}

function extractPublicMetadata(html: string, url: URL) {
  const $ = cheerio.load(html);
  $("script, style, noscript").remove();

  const title = ($("title").first().text() || url.hostname).trim().slice(0, 200);
  const metaDesc = ($('meta[name="description"]').attr("content") || "").trim().slice(0, 400);
  const headings = $("h1, h2")
    .slice(0, 6)
    .map((_, el) => $(el).text().replace(/\s+/g, " ").trim())
    .get()
    .filter((h) => h.length > 2);

  const bodyText = $("body").text().replace(/\s+/g, " ").trim();
  const emails = Array.from(
    new Set(bodyText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) ?? [])
  ).slice(0, 3);

  const hasChallenge =
    /captcha|cf-challenge|verify you are human|access denied|sign in to continue/i.test(bodyText.slice(0, 2000));

  return {
    title,
    metaDesc,
    headings,
    emails,
    excerpt: bodyText.slice(0, 500),
    hasChallenge,
  };
}

export async function runPublicWebResearchTask(taskId: string, targetUrls: string[]) {
  const task = await prisma.researchTask.findUnique({ where: { id: taskId } });
  if (!task) throw new Error("Research task not found");

  await prisma.researchTask.update({
    where: { id: taskId },
    data: { status: "RUNNING" },
  });

  const seenNormalized = new Set<string>();
  let discoveredCount = 0;
  let visitedCount = 0;
  let failedCount = 0;
  let duplicateCount = 0;

  for (const raw of targetUrls.slice(0, 10)) {
    const parsed = isSafePublicHttpUrl(raw);
    if (!parsed) {
      failedCount += 1;
      await prisma.researchSource.create({
        data: {
          taskId,
          url: raw.slice(0, 300),
          domain: "invalid-or-blocked",
          robotsAllowed: false,
          fetchStatus: "FAILED",
          errorMessage: "Invalid or non-public URL rejected by SSRF guard.",
        },
      });
      continue;
    }

    discoveredCount += 1;
    const normalized = `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, "");
    if (seenNormalized.has(normalized)) {
      duplicateCount += 1;
      await prisma.researchSource.create({
        data: {
          taskId,
          url: parsed.toString(),
          domain: parsed.hostname,
          robotsAllowed: true,
          fetchStatus: "DUPLICATE",
          errorMessage: "Duplicate URL within task.",
        },
      });
      continue;
    }
    seenNormalized.add(normalized);

    const allowed = await checkRobotsAllowed(parsed);
    if (!allowed) {
      failedCount += 1;
      await prisma.researchSource.create({
        data: {
          taskId,
          url: parsed.toString(),
          domain: parsed.hostname,
          robotsAllowed: false,
          fetchStatus: "BLOCKED_ROBOTS",
          errorMessage: "Disallowed by site robots.txt policy.",
        },
      });
      continue;
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 9000);
      const response = await fetch(parsed.toString(), {
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "text/html,application/xhtml+xml",
        },
        signal: controller.signal,
        redirect: "follow",
      });
      clearTimeout(timer);

      if (!response.ok) {
        failedCount += 1;
        await prisma.researchSource.create({
          data: {
            taskId,
            url: parsed.toString(),
            domain: parsed.hostname,
            httpStatus: response.status,
            robotsAllowed: true,
            fetchStatus: "FAILED",
            errorMessage: `HTTP ${response.status} — did not bypass access restrictions.`,
          },
        });
        continue;
      }

      const html = await response.text();
      const extracted = extractPublicMetadata(html, parsed);

      if (extracted.hasChallenge) {
        failedCount += 1;
        await prisma.researchSource.create({
          data: {
            taskId,
            url: parsed.toString(),
            domain: parsed.hostname,
            httpStatus: response.status,
            robotsAllowed: true,
            fetchStatus: "FAILED",
            errorMessage: "Anti-bot / login gate detected; halted per safety policy.",
          },
        });
        continue;
      }

      visitedCount += 1;
      await prisma.researchSource.create({
        data: {
          taskId,
          url: parsed.toString(),
          domain: parsed.hostname,
          httpStatus: response.status,
          robotsAllowed: true,
          fetchStatus: "SUCCESS",
        },
      });

      const confidence =
        extracted.metaDesc && extracted.headings.length > 0 ? "HIGH" : "MEDIUM";

      await prisma.researchRecord.upsert({
        where: {
          taskId_sourcePageUrl: {
            taskId,
            sourcePageUrl: parsed.toString(),
          },
        },
        update: {},
        create: {
          taskId,
          companyOrSiteName: extracted.title,
          officialUrl: parsed.origin,
          sourcePageUrl: parsed.toString(),
          category: task.category,
          confidence,
          verificationStatus: "PENDING_VERIFICATION",
          extractedInfo: JSON.stringify({
            metaDescription: extracted.metaDesc,
            headings: extracted.headings,
            publicEmailsFound: extracted.emails,
            excerpt: extracted.excerpt,
            note: "Extracted from public webpage. Treat as untrusted external data until Founder/Manager verification.",
          }),
        },
      });
    } catch (err) {
      failedCount += 1;
      await prisma.researchSource.create({
        data: {
          taskId,
          url: parsed.toString(),
          domain: parsed.hostname,
          robotsAllowed: true,
          fetchStatus: "FAILED",
          errorMessage: err instanceof Error ? err.message : "Network fetch failed",
        },
      });
    }
  }

  const updated = await prisma.researchTask.update({
    where: { id: taskId },
    data: {
      status: "COMPLETED",
      discoveredCount,
      visitedCount,
      failedCount,
      duplicateCount,
      completedAt: new Date(),
      summaryReport: `Processed ${discoveredCount} URL(s): ${visitedCount} successfully extracted, ${duplicateCount} duplicate(s), ${failedCount} failed/blocked. All extracted records are awaiting human verification.`,
    },
    include: {
      sources: true,
      records: true,
    },
  });

  return updated;
}
