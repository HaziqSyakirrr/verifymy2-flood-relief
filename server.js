const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json());
app.use(express.static(__dirname));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/index.html", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/checklist.html", (req, res) => {
  res.sendFile(path.join(__dirname, "checklist.html"));
});

app.get("/upload.html", (req, res) => {
  res.sendFile(path.join(__dirname, "upload.html"));
});

app.get("/results.html", (req, res) => {
  res.sendFile(path.join(__dirname, "results.html"));
});

app.get("/dashboard.html", (req, res) => {
  res.sendFile(path.join(__dirname, "dashboard.html"));
});

app.post("/api/gemini", async (req, res) => {
  try {
    const {
      applicantName = "Applicant",
      uploadedDocs = [],
      missingDocs = [],
      readinessScore = 0,
      priority = "Low",
      recommendation = ""
    } = req.body || {};

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        summary: "AI summary is unavailable right now. Please review the uploaded and missing documents above."
      });
    }

    const prompt = `
You are assisting a flood relief document readiness prototype called VerifyMY.

Write a short, clear, applicant-friendly summary in English.

Applicant Name: ${applicantName}
Uploaded Documents: ${uploadedDocs.join(", ") || "None"}
Missing Documents: ${missingDocs.join(", ") || "None"}
Readiness Score: ${readinessScore}%
Priority: ${priority}
Recommendation: ${recommendation}

Rules:
- Be concise and professional.
- Explain whether the application appears ready or incomplete.
- Mention missing documents if any.
- Do not invent facts.
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await response.json();
    const summary =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "AI summary is unavailable right now. Please review the uploaded and missing documents above.";

    res.json({ summary });
  } catch (error) {
    res.status(500).json({
      summary: "AI summary is unavailable right now. Please review the uploaded and missing documents above."
    });
  }
});

app.listen(PORT, () => {
  console.log(`VerifyMY running on port ${PORT}`);
});