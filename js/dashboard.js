document.addEventListener("DOMContentLoaded", () => {
    const data = window.VerifyMYApp.getStoredApplication();
    const card = document.querySelector(".card");

    if (!data) {
        card.innerHTML = `
            <div class="empty-state">
                <h1>No Dashboard Data Found</h1>
                <p class="subtitle">Please complete the upload and review process first.</p>
                <a href="upload.html" class="btn">Go to Upload Page</a>
            </div>
        `;
        return;
    }

    document.getElementById("dashName").textContent = data.applicantName || "-";
    document.getElementById("dashId").textContent = data.applicationId || "-";
    document.getElementById("dashGeneratedAt").textContent = window.VerifyMYApp.formatDateTime(data.createdAt);
    document.getElementById("dashScore").textContent = `${data.readinessScore ?? 0}%`;
    document.getElementById("dashRecommendation").textContent = data.recommendation || "-";
    document.getElementById("dashUploadedCount").textContent = `${data.uploadedCount || 0}/${data.totalDocs || 4}`;

    const statusElement = document.getElementById("dashStatus");
    statusElement.textContent = data.status || "-";
    statusElement.className = `kpi-value ${window.VerifyMYApp.getStatusClass(data.status)}`;

    const priorityElement = document.getElementById("dashPriority");
    priorityElement.textContent = data.priority || "-";
    priorityElement.className = `kpi-value ${window.VerifyMYApp.getPriorityClass(data.priority)}`;

    const dashIssues = document.getElementById("dashIssues");
    dashIssues.innerHTML = "";

    if (Array.isArray(data.missingDocs) && data.missingDocs.length > 0) {
        data.missingDocs.forEach((docLabel) => {
            const li = document.createElement("li");
            li.textContent = docLabel;
            dashIssues.appendChild(li);
        });
    } else {
        const li = document.createElement("li");
        li.textContent = "No major issues detected.";
        dashIssues.appendChild(li);
    }

    const resetButton = document.getElementById("resetAppBtn");

    if (resetButton) {
        resetButton.addEventListener("click", () => {
            window.VerifyMYApp.clearApplication();
            window.location.href = "index.html";
        });
    }
});
