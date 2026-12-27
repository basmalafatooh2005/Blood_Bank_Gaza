document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("loginForm");
    const button = form.querySelector('button[type="submit"]');
    const notice = document.querySelector(".demo-notice");

    const messages = {
        ar: {
            waiting: "جاري تسجيل الدخول...",
            invalid: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
            forbidden: "الحساب غير مفعل أو الوصول غير مسموح.",
            server: "الخادم أو قاعدة البيانات غير متاحة حاليا.",
            failed: "تعذر الاتصال بالخادم.",
            success: "تم تسجيل الدخول بنجاح.",
            role: "صلاحية المستخدم غير معروفة."
        },
        en: {
            waiting: "Signing in...",
            invalid: "Invalid email or password.",
            forbidden: "Account disabled or access denied.",
            server: "Server or database is currently unavailable.",
            failed: "Unable to connect to the server.",
            success: "Signed in successfully.",
            role: "Unknown user role."
        }
    };

    const routes = {
        hospital: "pages/hospital-dashboard.html",
        blood_bank: "pages/blood-bank-dashboard.html",
        admin: "pages/admin-dashboard.html"
    };

    BB_AUTH.logout();

    notice.removeAttribute("data-i18n");
    notice.setAttribute("role", "status");
    notice.textContent = "";

    function showMessage(key, error = false) {
        const lang = document.documentElement.lang === "en"
            ? "en" : "ar";

        notice.textContent = messages[lang][key];
        notice.style.color = error ? "#b91c1c" : "#15803d";
    }

    form.addEventListener("submit", async event => {

        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        button.disabled = true;
        showMessage("waiting");

        try {

            const user = await BB_AUTH.login(email, password);
            const target = routes[user.role];

            if (!target) {
                BB_AUTH.logout();
                showMessage("role", true);
                return;
            }

            showMessage("success");
            window.location.href = target;

        } catch (error) {

            BB_AUTH.logout();

            if (error.status === 401) {
                showMessage("invalid", true);
            } else if (error.status === 403) {
                showMessage("forbidden", true);
            } else if (error.status >= 500) {
                showMessage("server", true);
            } else {
                showMessage("failed", true);
            }

        } finally {

            button.disabled = false;

        }
    });
});
