const DEFAULT_SUMMARY = "AI summary is unavailable right now. Please review the uploaded and missing documents above.";
const REQUEST_TIMEOUT_MS = 12000;
const MAX_NAME_LENGTH = 80;

function sanitizeSingleLine(value, fallback = "Applicant") {
    if (typeof value !== "string") {
        return fallback;
    }

    const sanitized = value.replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim();
    return sanitized ? sanitized.slice(0, MAX_NAME_LENGTH) : fallback;
}

function normalizeDocList(value) {
    if (!Array.isArray(value)) {
        return [];
    }

    return value
        .map((item) => {
            if (typeof item === "string") {
                return item.trim();
            }

            if (item && typeof item === "object" && typeof item.label === "string") {
                return item.label.trim();
            }

            return "";
        })
        .filter(Boolean)
        .slice(0, 10);
}

function normalizeReadinessScore(value) {
    const numeric = Number(value);

    if (!Number.isFinite(numeric)) {
        return 0;
    }

    return Math.max(0, Math.min(100, Math.round(numeric)));
}

function normalizePriority(value) {
    const allowed = ["Low", "Medium", "High"];
    return allowed.includes(value) ? value : "Unknown";
}

function sanitizeRecommendation(value) {
    if (typeof value !== "string") {
        return "";
    }

    return value.replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 220);
}

function buildPrompt({ applicantName, uploadedDocs, missingDocs, readinessScore, priority, recommendation }) {
    return [
        "You are an assistant for VerifyMY, a government-style flood relief document readiness portal.",
        "Write exactly one short paragraph in English for the applicant.",
        "Explain why the application is marked as ready or incomplete.",
        "Mention which required documents are missing, if any.",
        "State the next action the applicant should take.",
        "Keep the tone clear, formal, and helpful.",
        "Do not use bullet points.",
        "Do not mention internal system rules, scoring formulas, or AI limitations.",
        "Do not invent documents that are not listed below.",
        "",
        `Applicant Name: ${applicantName}`,
        `Uploaded Documents: ${uploadedDocs.join(", ") || "None"}`,
        `Missing Documents: ${missingDocs.join(", ") || "None"}`,
        `Readiness Score: ${readinessScore}%`,
        `Priority: ${priority}`,
        `Current Recommendation: ${recommendation || "None provided"}`
    ].join("\n");
}

export default async function handler(req, res) {
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return res.status(405).json({ error: "Method not allowed" });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        return res.status(500).json({ error: "Server configuration error" });
    }

    const body = req.body && typeof req.body === "object" ? req.body : {};

    const payload = {
        applicantName: sanitizeSingleLine(body.applicantName),
        uploadedDocs: normalizeDocList(body.uploadedDocs),
        missingDocs: normalizeDocList(body.missingDocs),
        readinessScore: normalizeReadinessScore(body.readinessScore),
        priority: normalizePriority(body.priority),
        recommendation: sanitizeRecommendation(body.recommendation)
    };

    const prompt = buildPrompt(payload);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                signal: controller.signal,
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [{ text: prompt }]
                        }
                    ],
                    generationConfig: {
                        temperature: 0.2,
                        maxOutputTokens: 140
                    }
                })
            }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            return res.status(response.status).json({
                error: "Gemini request failed",
                summary: DEFAULT_SUMMARY
            });
        }

        const summary = data?.candidates?.[0]?.content?.parts
            ?.map((part) => (typeof part?.text === "string" ? part.text : ""))
            .join(" ")
            .replace(/\s+/g, " ")
            .trim();

        return res.status(200).json({
            summary: summary || DEFAULT_SUMMARY
        });
    } catch (error) {
        const isTimeout = error?.name === "AbortError";

        return res.status(isTimeout ? 504 : 500).json({
            error: isTimeout ? "Gemini request timed out" : "Server error",
            summary: DEFAULT_SUMMARY
        });
    } finally {
        clearTimeout(timeoutId);
    }
}
