document.addEventListener("DOMContentLoaded", async () => {
    const data = window.VerifyMYApp.getStoredApplication();
    const card = document.querySelector(".card");

    if (!data) {
        card.innerHTML = `
            <div class="empty-state">
                <h1>No Review Data Found</h1>
                <p class="subtitle">Please return to the upload page and submit your documents first.</p>
                <a href="upload.html" class="btn">Go to Upload Page</a>
            </div>
        `;
        return;
    }

    document.getElementById("resultName").textContent = data.applicantName || "-";
    document.getElementById("resultId").textContent = data.applicationId || "-";
    document.getElementById("resultGeneratedAt").textContent = window.VerifyMYApp.formatDateTime(data.createdAt);
    document.getElementById("readinessScore").textContent = `${data.readinessScore ?? 0}%`;
    document.getElementById("recommendationText").textContent = data.recommendation || "-";

    const uploadedDocsList = document.getElementById("uploadedDocsList");
    const missingDocsList = document.getElementById("missingDocsList");
    const aiSummary = document.getElementById("aiSummary");

    uploadedDocsList.innerHTML = "";
    missingDocsList.innerHTML = "";

    const uploadedCount = Number(data.uploadedCount) || 0;
    const totalDocs = Number(data.totalDocs) || 4;

    document.getElementById("uploadedCount").textContent = `${uploadedCount}/${totalDocs}`;

    const statusElement = document.getElementById("statusText");
    statusElement.textContent = data.status || "-";
    statusElement.className = `kpi-value ${window.VerifyMYApp.getStatusClass(data.status)}`;

    const priorityElement = document.getElementById("priorityText");
    priorityElement.textContent = data.priority || "-";
    priorityElement.className = `kpi-value ${window.VerifyMYApp.getPriorityClass(data.priority)}`;

    if (Array.isArray(data.uploadedDocs) && data.uploadedDocs.length > 0) {
        data.uploadedDocs.forEach((docLabel) => {
            const li = document.createElement("li");
            const fileName = data.uploadedFileMap?.[docLabel];
            li.textContent = fileName ? `${docLabel} — ${fileName}` : docLabel;
            uploadedDocsList.appendChild(li);
        });
    } else {
        const li = document.createElement("li");
        li.textContent = "No documents uploaded.";
        uploadedDocsList.appendChild(li);
    }

    if (Array.isArray(data.missingDocs) && data.missingDocs.length > 0) {
        data.missingDocs.forEach((docLabel) => {
            const li = document.createElement("li");
            li.textContent = docLabel;
            missingDocsList.appendChild(li);
        });
    } else {
        const li = document.createElement("li");
        li.textContent = "No missing documents.";
        missingDocsList.appendChild(li);
    }

    aiSummary.textContent = "Generating AI summary...";

    try {
        const response = await fetch("/api/gemini", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                applicantName: data.applicantName,
                uploadedDocs: data.uploadedDocs,
                missingDocs: data.missingDocs,
                readinessScore: data.readinessScore,
                priority: data.priority,
                recommendation: data.recommendation
            })
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
            aiSummary.textContent = result.summary || "AI summary is unavailable right now. Please review the uploaded and missing documents above.";
            return;
        }

        aiSummary.textContent = result.summary || "AI summary is unavailable right now. Please review the uploaded and missing documents above.";
    } catch (error) {
        aiSummary.textContent = "AI summary is unavailable right now. Please review the uploaded and missing documents above.";
    }
});
