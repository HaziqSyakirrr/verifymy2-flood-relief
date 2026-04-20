document.addEventListener("DOMContentLoaded", () => {
    const uploadForm = document.getElementById("uploadForm");
    const applicantNameInput = document.getElementById("applicantName");
    const formMessage = document.getElementById("formMessage");
    const submitButton = document.getElementById("runCheckBtn");

    const {
        REQUIRED_DOCUMENTS,
        MAX_FILE_SIZE_BYTES,
        isAllowedFile,
        saveApplication,
        buildApplicationId
    } = window.VerifyMYApp;

    function showMessage(message) {
        formMessage.textContent = message;
        formMessage.hidden = false;
    }

    function clearMessage() {
        formMessage.textContent = "";
        formMessage.hidden = true;
    }

    function updateFileFeedback(inputId) {
        const input = document.getElementById(inputId);
        const feedback = document.getElementById(`${inputId}Feedback`);

        if (!input || !feedback) {
            return;
        }

        if (input.files && input.files.length > 0) {
            feedback.textContent = `Selected file: ${input.files[0].name}`;
        } else {
            feedback.textContent = "No file selected.";
        }
    }

    REQUIRED_DOCUMENTS.forEach((documentConfig) => {
        const input = document.getElementById(documentConfig.id);

        if (!input) {
            return;
        }

        input.addEventListener("change", () => {
            clearMessage();
            updateFileFeedback(documentConfig.id);
        });

        updateFileFeedback(documentConfig.id);
    });

    applicantNameInput.addEventListener("input", clearMessage);

    uploadForm.addEventListener("submit", (event) => {
        event.preventDefault();
        clearMessage();

        const applicantName = applicantNameInput.value.trim();

        if (!applicantName) {
            showMessage("Please enter the applicant name before running the readiness check.");
            applicantNameInput.focus();
            return;
        }

        const uploadedDocs = [];
        const missingDocs = [];
        const uploadedFileMap = {};
        const validationErrors = [];

        REQUIRED_DOCUMENTS.forEach((documentConfig) => {
            const input = document.getElementById(documentConfig.id);
            const file = input?.files?.[0] || null;

            if (!file) {
                missingDocs.push(documentConfig.label);
                return;
            }

            if (!isAllowedFile(file)) {
                validationErrors.push(`${documentConfig.label} must be uploaded as JPG, JPEG, PNG, or PDF.`);
                return;
            }

            if (file.size > MAX_FILE_SIZE_BYTES) {
                validationErrors.push(`${documentConfig.label} exceeds the 5 MB file size limit.`);
                return;
            }

            uploadedDocs.push(documentConfig.label);
            uploadedFileMap[documentConfig.label] = file.name;
        });

        if (validationErrors.length > 0) {
            showMessage(validationErrors[0]);
            return;
        }

        if (uploadedDocs.length === 0) {
            showMessage("Please upload at least one valid document before running the readiness check.");
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Processing...";

        const totalDocs = REQUIRED_DOCUMENTS.length;
        const uploadedCount = uploadedDocs.length;
        const readinessScore = Math.round((uploadedCount / totalDocs) * 100);

        let recommendation = "";
        let priority = "";
        let status = "";

        if (readinessScore === 100) {
            recommendation = "Application appears ready for officer review.";
            priority = "Low";
            status = "Ready";
        } else if (readinessScore === 75) {
            recommendation = "One required document is missing. Please complete the upload before submission.";
            priority = "Medium";
            status = "Incomplete";
        } else {
            recommendation = "Application is incomplete. Please upload the missing documents before proceeding.";
            priority = "High";
            status = "Incomplete";
        }

        const applicationData = {
            applicantName,
            uploadedDocs,
            missingDocs,
            uploadedFileMap,
            readinessScore,
            recommendation,
            priority,
            status,
            uploadedCount,
            totalDocs,
            applicationId: buildApplicationId(),
            createdAt: new Date().toISOString()
        };

        saveApplication(applicationData);
        window.location.href = "results.html";
    });
});
