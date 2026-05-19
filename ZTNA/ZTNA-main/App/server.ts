
import { BunFile } from "bun";

const port = process.env.PORT || 3000;
const AUTH_LOG_FILE = "./auth_logs.json";

// --- Interfaces ---
interface AuthLog {
  timestamp: string;
  username: string;
  userId: string;
  roles: string[];
  loginTime: string;
  country: string;
  ip: string;
  status: "success" | "denied_country" | "denied_role";
  reason?: string;
  riskScore?: number;
}

interface AnalyzeRequest {
  username: string;
  loginTime: string;
  ip: string;
  location: string;
  roles: string[];
}

// --- Helper Functions ---

/**
 * Reads authentication logs from the JSON file.
 * Returns an empty array if the file doesn't exist or is invalid.
 */
async function readLogs(): Promise<AuthLog[]> {
  try {
    const file = Bun.file(AUTH_LOG_FILE);
    if (await file.exists()) {
      return await file.json();
    }
    return [];
  } catch (error) {
    console.error("Error reading auth logs:", error);
    return [];
  }
}

/**
 * Writes authentication logs to the JSON file.
 */
async function writeLogs(logs: AuthLog[]): Promise<void> {
  try {
    await Bun.write(AUTH_LOG_FILE, JSON.stringify(logs, null, 2));
  } catch (error) {
    console.error("Error writing auth logs:", error);
  }
}

/**
 * Checks if a given date is within business hours (9 AM to 6 PM UTC).
 */
function isBusinessHours(date: Date): boolean {
  const hours = date.getUTCHours();
  return hours >= 9 && hours < 18;
}

/**
 * Calculates a risk score for a successful login attempt.
 */
function calculateRiskScore(log: Omit<AuthLog, "timestamp" | "riskScore">): number {
  if (log.status !== "success") {
    return 0; // No risk score for denied attempts
  }

  let score = 10; // Base score
  const loginDate = new Date(log.loginTime);

  // Risk factor: Outside business hours
  if (!isBusinessHours(loginDate)) {
    score += 20;
  }

  // Risk factor: Country
  if (log.country !== "India") {
    score += 30; // Higher risk for non-approved countries
  }

  // Risk factor: Role
  if (log.roles.some(r => r.toLowerCase().includes("admin"))) {
    score += 20; // Admin logins are inherently higher risk
  }

  return Math.min(score, 100); // Cap score at 100
}


// --- Main Server Logic ---

console.log("Starting server...");

Bun.serve({
  port,
  async fetch(req) {
    const url = new URL(req.url);
    const now = new Date();

    // --- Static File Serving ---
    try {
      let file: BunFile | undefined;
      if (url.pathname === "/" || url.pathname.includes("?code=")) {
        file = Bun.file("./public/index.html");
      } else if (url.pathname === "/app.js") {
        file = Bun.file("./public/app.js");
      } else if (url.pathname === "/styles.css") {
        file = Bun.file("./public/styles.css");
      }

      if (file && (await file.exists())) {
        return new Response(file, {
          headers: { "Content-Type": file.type },
        });
      }
    } catch (error) {
        console.error("Error serving static file:", error);
    }

    // --- API Endpoints ---

    // POST /log-auth
    if (url.pathname === "/log-auth" && req.method === "POST") {
      try {
        const logData = (await req.json()) as Omit<AuthLog, "timestamp">;
        const logs = await readLogs();

        const newLog: AuthLog = {
          ...logData,
          timestamp: now.toISOString(),
        };

        // Calculate risk score ONLY for successful logins
        if (newLog.status === "success") {
           newLog.riskScore = calculateRiskScore(newLog);
        }

        logs.push(newLog);
        await writeLogs(logs);

        return new Response(JSON.stringify({ status: "logged" }), {
          headers: { "Content-Type": "application/json" },
        });
      } catch (error) {
        console.error("Error in /log-auth:", error);
        return new Response(JSON.stringify({ error: "Failed to log event" }), { status: 500 });
      }
    }

    // GET /admin/logs
    if (url.pathname === "/admin/logs" && req.method === "GET") {
      const logs = await readLogs();
      return new Response(JSON.stringify(logs), {
        headers: { "Content-Type": "application/json" },
      });
    }

    // GET /admin/stats
    if (url.pathname === "/admin/stats" && req.method === "GET") {
        const logs = await readLogs();
        const today = now.toISOString().slice(0, 10);
  
        const successfulLoginsToday = logs.filter(
          log => log.status === "success" && log.loginTime.startsWith(today)
        );
  
        const scoredLogs = logs.filter(log => log.riskScore !== undefined && log.riskScore > 0);
        const averageRiskScore = scoredLogs.length > 0 
            ? Math.round(scoredLogs.reduce((acc, log) => acc + log.riskScore!, 0) / scoredLogs.length) 
            : 0;

        const stats = {
          totalLoginsToday: successfulLoginsToday.length,
          highRiskLoginsToday: successfulLoginsToday.filter(log => log.riskScore! >= 60).length,
          averageRiskScore: averageRiskScore,
          outsideBusinessHours: successfulLoginsToday.filter(log => !isBusinessHours(new Date(log.loginTime))).length,
        };
  
        return new Response(JSON.stringify(stats), {
          headers: { "Content-Type": "application/json" },
        });
    }

    // GET /manager/users
    if (url.pathname === "/manager/users" && req.method === "GET") {
        const logs = await readLogs();
        const successfulLogs = logs.filter(log => log.status === 'success');
        
        // Get the most recent successful login for each user
        const latestUserLogins = new Map<string, AuthLog>();
        for (const log of successfulLogs) {
            if (!latestUserLogins.has(log.userId) || new Date(log.loginTime) > new Date(latestUserLogins.get(log.userId)!.loginTime)) {
                latestUserLogins.set(log.userId, log);
            }
        }

        const userList = Array.from(latestUserLogins.values()).map(log => ({
            username: log.username,
            userId: log.userId,
            roles: log.roles,
            lastLoginTime: log.loginTime,
            country: log.country,
        }));

        return new Response(JSON.stringify(userList), {
            headers: { "Content-Type": "application/json" },
        });
    }

    // POST /analyze
    if (url.pathname === "/analyze" && req.method === "POST") {
        try {
            const { username, roles, location, loginTime } = (await req.json()) as AnalyzeRequest;
            const prompt = `Analyze the security of a login session for ${username}.\n- Roles: ${roles.join(", ") || "None"}\n- Location: ${location}\n- Time: ${loginTime}\nProvide a concise, one-paragraph summary (max 50 words) assessing the risk.`;
            
            const response = await fetch("http://localhost:11434/api/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ model: "tinydolphin", prompt: prompt, stream: false }),
            });

            if (!response.ok) throw new Error("Ollama service returned an error");
            
            const data = await response.json();
            const summary = data.response?.trim() || "No summary generated.";

            return new Response(JSON.stringify({ summary }), { headers: { "Content-Type": "application/json" } });

        } catch (error) {
            console.error("Error in /analyze:", error);
            return new Response(JSON.stringify({ summary: "Security analysis could not be completed." }), { status: 500 });
        }
    }

    // --- 404 Not Found ---
    return new Response("Not Found", { status: 404 });
  },
  error(error) {
    console.error("Server error:", error);
    return new Response("An unexpected error occurred", { status: 500 });
  },
});

console.log(`Server running at http://localhost:${port}`);
