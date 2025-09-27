import { serve } from "bun";
import { sign } from "jsonwebtoken";
import { readFileSync } from "fs";
import crypto from "crypto";
import { IssueReasoner } from "./reasoner";

const APP_ID = process.env.GITHUB_APP_ID || "2020403";
const PRIVATE_KEY_PATH = process.env.PRIVATE_KEY_PATH || "./issue.pem";
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || "";
const PORT = process.env.PORT || 3000;

const reasoner = new IssueReasoner();

interface GitHubIssue {
  number: number;
  title: string;
  body: string;
  user: { login: string };
  html_url: string;
}

interface WebhookPayload {
  action: string;
  issue: GitHubIssue;
  repository: {
    name: string;
    full_name: string;
    owner: { login: string };
  };
  installation: { id: number };
}

function generateGitHubAppJWT(): string {
  try {
    const privateKey = readFileSync(PRIVATE_KEY_PATH, "utf8");
    const issuedAt = Math.floor(Date.now() / 1000);
    const expirationTime = issuedAt + 10 * 60;

    const payload = {
      iat: issuedAt,
      exp: expirationTime,
      iss: APP_ID,
    };

    return sign(payload, privateKey, { algorithm: "RS256" });
  } catch (error) {
    console.error("Error generating JWT:", error);
    throw error;
  }
}

async function getInstallationAccessToken(installationId: number): Promise<string> {
  const jwt = generateGitHubAppJWT();
  
  const response = await fetch(`https://api.github.com/app/installations/${installationId}/access_tokens`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${jwt}`,
      "Accept": "application/vnd.github+json",
      "User-Agent": "issue-commenter/1.0.0",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to get installation token: ${response.status}`);
  }

  const data = await response.json() as { token: string };
  return data.token;
}

async function commentOnIssue(owner: string, repo: string, issueNumber: number, comment: string, token: string) {
  const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/issues/${issueNumber}/comments`, {
    method: "POST",
    headers: {
      "Authorization": `token ${token}`,
      "Accept": "application/vnd.github+json",
      "Content-Type": "application/json",
      "User-Agent": "issue-commenter/1.0.0",
    },
    body: JSON.stringify({ body: comment }),
  });

  if (!response.ok) {
    throw new Error(`Failed to comment on issue: ${response.status}`);
  }

  return response.json();
}

function verifyWebhookSignature(payload: string, signature: string): boolean {
  if (!WEBHOOK_SECRET) return true;

  const expectedSignature = crypto
    .createHmac("sha256", WEBHOOK_SECRET)
    .update(payload)
    .digest("hex");

  const actualSignature = signature.replace("sha256=", "");
  return crypto.timingSafeEqual(Buffer.from(expectedSignature), Buffer.from(actualSignature));
}

async function handleIssueOpened(payload: WebhookPayload) {
  console.log(`Issue opened: #${payload.issue.number} - ${payload.issue.title}`);

  try {
    const token = await getInstallationAccessToken(payload.installation.id);

    // Use reasoner to analyze the issue and generate intelligent response
    const reasoning = await reasoner.analyzeIssue(
      payload.issue.title,
      payload.issue.body || "",
      payload.issue.user.login
    );

    console.log(`Reasoner analysis:`, reasoning);

    const comment = `👋 Thanks for opening this issue, @${payload.issue.user.login}!\n\n${reasoning.conclusion}\n\n_Confidence: ${Math.round(reasoning.totalConfidence * 100)}%_`;

    await commentOnIssue(
      payload.repository.owner.login,
      payload.repository.name,
      payload.issue.number,
      comment,
      token
    );

    console.log(`Commented on issue #${payload.issue.number} with reasoned response`);
  } catch (error) {
    console.error("Error handling issue opened:", error);
  }
}

async function handleIssueClosed(payload: WebhookPayload) {
  console.log(`Issue closed: #${payload.issue.number} - ${payload.issue.title}`);
}

async function handleIssueReopened(payload: WebhookPayload) {
  console.log(`Issue reopened: #${payload.issue.number} - ${payload.issue.title}`);
}

serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);

    if (url.pathname === "/webhook" && req.method === "POST") {
      const signature = req.headers.get("x-hub-signature-256") || "";
      const body = await req.text();

      if (!verifyWebhookSignature(body, signature)) {
        console.error("Invalid webhook signature");
        return new Response("Unauthorized", { status: 401 });
      }

      try {
        const payload: WebhookPayload = JSON.parse(body);
        
        if (payload.action === "opened") {
          await handleIssueOpened(payload);
        } else if (payload.action === "closed") {
          await handleIssueClosed(payload);
        } else if (payload.action === "reopened") {
          await handleIssueReopened(payload);
        }

        return new Response("OK", { status: 200 });
      } catch (error) {
        console.error("Error processing webhook:", error);
        return new Response("Internal Server Error", { status: 500 });
      }
    }

    if (url.pathname === "/health") {
      return new Response("OK", { status: 200 });
    }

    return new Response("Not Found", { status: 404 });
  },
});

console.log(`🚀 GitHub Issue Listener running on port ${PORT}`);
console.log(`📡 Webhook endpoint: http://localhost:${PORT}/webhook`);
console.log(`🏥 Health check: http://localhost:${PORT}/health`);
