window.BB_AUTH = {
    async login(email, password) {
        const data = await BB_API.request("/api/auth/login", {
            method: "POST",
            auth: false,
            body: { email, password }
        });

        if (!data?.access_token || !data?.user) {
            throw new Error("Invalid login response");
        }

        sessionStorage.setItem(
            "bb_access_token",
            data.access_token
        );

        sessionStorage.setItem(
            "bb_user",
            JSON.stringify(data.user)
        );

        return data.user;
    },

    getToken() {
        return sessionStorage.getItem("bb_access_token");
    },

    getUser() {
        try {
            return JSON.parse(
                sessionStorage.getItem("bb_user") || "null"
            );
        } catch {
            return null;
        }
    },

    async me() {
        return BB_API.request("/api/auth/me");
    },

    logout() {
        sessionStorage.removeItem("bb_access_token");
        sessionStorage.removeItem("bb_user");
    }
};
