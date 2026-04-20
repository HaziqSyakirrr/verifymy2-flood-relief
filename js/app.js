window.VerifyMYApp = (() => {
    const STORAGE_KEY = "verifyMYData";
    const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
    const ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png", "pdf"];
    const REQUIRED_DOCUMENTS = [
        { id: "icFile", label: "Identity Card (IC)" },
        { id: "addressFile", label: "Proof of Address" },
        { id: "damageFile", label: "House Damage Photo" },
        { id: "supportFile", label: "Supporting Statement / Report" }
    ];

    function safeParseJSON(value) {
        try {
            return JSON.parse(value);
        } catch (error) {
            return null;
        }
    }

    function getStoredApplication() {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? safeParseJSON(raw) : null;
    }

    function saveApplication(data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    function clearApplication() {
        localStorage.removeItem(STORAGE_KEY);
    }

    function getPriorityClass(priority) {
        if (priority === "Low") return "priority-low";
        if (priority === "Medium") return "priority-medium";
        return "priority-high";
    }

    function getStatusClass(status) {
        return status === "Ready" ? "status-ready" : "status-incomplete";
    }

    function formatDateTime(value) {
        if (!value) {
            return "-";
        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "-";
        }

        return date.toLocaleString("en-MY", {
            year: "numeric",
            month: "short",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    function getFileExtension(fileName) {
        const segments = String(fileName).split(".");
        return segments.length > 1 ? segments.pop().toLowerCase() : "";
    }

    function isAllowedFile(file) {
        const extension = getFileExtension(file?.name || "");
        return ALLOWED_EXTENSIONS.includes(extension);
    }

    function buildApplicationId() {
        const randomChunk = Math.random().toString(36).slice(2, 8).toUpperCase();
        const timeChunk = Date.now().toString().slice(-6);
        return `APP-${timeChunk}-${randomChunk}`;
    }

    return {
        STORAGE_KEY,
        MAX_FILE_SIZE_BYTES,
        ALLOWED_EXTENSIONS,
        REQUIRED_DOCUMENTS,
        safeParseJSON,
        getStoredApplication,
        saveApplication,
        clearApplication,
        getPriorityClass,
        getStatusClass,
        formatDateTime,
        getFileExtension,
        isAllowedFile,
        buildApplicationId
    };
})();
