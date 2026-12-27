window.BB_API = {
    async request(path, options = {}) {
        const headers = new Headers(options.headers || {});

        const token = sessionStorage.getItem("bb_access_token");

        headers.set("Accept", "application/json");

        if (token && options.auth !== false) {
            headers.set("Authorization", "Bearer " + token);
        }

        const settings = {
            method: options.method || "GET",
            headers: headers
        };

        if (options.body !== undefined) {
            headers.set("Content-Type", "application/json");
            settings.body = JSON.stringify(options.body);
        }

        const response = await fetch(
            window.BB_CONFIG.API_BASE_URL + path,
            settings
        );

        const data = response.status === 204
            ? null
            : await response.json().catch(() => null);

        if (!response.ok) {
            const error = new Error(
                typeof data?.detail === "string"
                    ? data.detail
                    : "API request failed"
            );

            error.status = response.status;
            error.data = data;
            throw error;
        }

        return data;
    }
};
