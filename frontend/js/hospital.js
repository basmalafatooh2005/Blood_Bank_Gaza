// ======================================
// Blood Bank - Hospital Dashboard
// ======================================

let hospitalInventory = [];
let hospitalRequests = [];
let hospitalStats = null;
let hospitalLoaded = false;

// Get current language

function dashboardTranslate(key) {
    const lang = document.documentElement.lang === "en"
        ? "en"
        : "ar";

    return translations[lang][key] || key;
}

// Calculate available blood units

function getAvailableQuantity(item) {
    return item.total_quantity - item.reserved_quantity;
}

// Get hospital requests

function getHospitalRequests() {
    return hospitalRequests;
}

// ======================================
// Dashboard Statistics
// ======================================

function renderStatistics() {

    const requests = getHospitalRequests();

    const availableUnits = hospitalInventory.reduce(
        (total, item) => total + getAvailableQuantity(item),
        0
    );

    const activeRequests = requests.filter(
        request =>
            request.status === "Pending" ||
            request.status === "Accepted"
    );

    const urgentRequests = activeRequests.filter(
        request =>
            request.priority === "Urgent" ||
            request.priority === "Critical"
    );

    const completedRequests = requests.filter(
        request => request.status === "Completed"
    );

    document.getElementById("availableUnits").textContent =
        availableUnits;

    document.getElementById("activeRequests").textContent =
        activeRequests.length;

    document.getElementById("urgentRequests").textContent =
        urgentRequests.length;

    document.getElementById("completedRequests").textContent =
        completedRequests.length;
}

// ======================================
// Blood Availability Cards
// ======================================

function renderBloodAvailability() {

    const bloodGrid = document.getElementById("bloodGrid");

    bloodGrid.innerHTML = "";

    const bloodGroups = [
        "A+", "A-", "B+", "B-",
        "AB+", "AB-", "O+", "O-"
    ];

    bloodGroups.forEach(group => {

        const items = hospitalInventory.filter(
            item => item.blood_group === group
        );

        const available = items.reduce(
            (total, item) =>
                total + getAvailableQuantity(item),
            0
        );

        const minimum = items.reduce(
            (total, item) =>
                total + item.minimum_stock,
            0
        );

        const isLowStock = available < minimum;

        const card = document.createElement("article");

        card.className = "blood-card";

        if (isLowStock) {
            card.classList.add("low-stock");
        }

        card.innerHTML = `
            <h3>${group}</h3>

            <strong>${available}</strong>

            <span>${dashboardTranslate("units")}</span>

            <small class="stock-label">
                ${dashboardTranslate(
                    available === 0
                        ? "outOfStock"
                        : isLowStock
                            ? "lowStock"
                            : "inStock"
                )}
            </small>
        `;

        bloodGrid.appendChild(card);
    });
}

// ======================================
// Recent Requests Table
// ======================================

function renderRecentRequests() {

    const tableBody =
        document.getElementById("recentRequestsBody");

    tableBody.innerHTML = "";

    const requests = [...getHospitalRequests()]
        .sort(
            (a, b) =>
                new Date(b.created_at) -
                new Date(a.created_at)
        )
        .slice(0, 5);

    requests.forEach(request => {

        const inventory = hospitalInventory.find(
            item =>
                item.inventory_id === request.inventory_id
        );

        const bloodGroup = request.blood_group || inventory?.blood_group || "--";

        const status = request.status.toLowerCase();

        const priority = request.priority.toLowerCase();

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>#${request.request_id}</td>

            <td dir="ltr">${bloodGroup}</td>

            <td>${request.requested_quantity}</td>

            <td>
                <span class="priority-${priority}">
                    ${dashboardTranslate(priority)}
                </span>
            </td>

            <td>
                <span class="status-badge status-${status}">
                    ${dashboardTranslate(status)}
                </span>
            </td>
        `;

        tableBody.appendChild(row);
    });
}

// ======================================
// Render Dashboard
// ======================================

function renderHospitalDashboard() {

    renderStatistics();

    renderBloodAvailability();

    renderRecentRequests();
}

// Load real hospital data from Backend

async function loadHospitalDashboard() {

    if (!BB_AUTH.getToken()) {
        window.location.replace("../index.html");
        return;
    }

    const notice = document.querySelector(".demo-notice");

    notice.removeAttribute("data-i18n");
    notice.setAttribute("role", "status");

    const ar = document.documentElement.lang === "ar";

    notice.textContent = ar
        ? "جاري تحميل البيانات..."
        : "Loading data...";

    try {

        const user = await BB_AUTH.me();

        if (user.role !== "hospital") {
            BB_AUTH.logout();
            window.location.replace("../index.html");
            return;
        }

        const [stats, inventory, requests] = await Promise.all([
            BB_API.request("/api/dashboard"),
            BB_API.request("/api/inventory"),
            BB_API.request("/api/requests")
        ]);

        hospitalStats = stats;
        hospitalInventory = inventory;
        hospitalRequests = requests;
        hospitalLoaded = true;

        const institution = document.querySelector(
            "[data-i18n='demoHospital']"
        );

        institution.removeAttribute("data-i18n");
        institution.textContent = user.institution_name || "";

        notice.hidden = true;

        renderHospitalDashboard();

    } catch (error) {

        hospitalLoaded = false;

        if (error.status === 401 || error.status === 403) {
            BB_AUTH.logout();
            window.location.replace("../index.html");
            return;
        }

        notice.hidden = false;

        notice.textContent = document.documentElement.lang === "ar"
            ? "تعذر تحميل بيانات المستشفى."
            : "Unable to load hospital data.";

        console.error(error);
    }
}

document.addEventListener("DOMContentLoaded", () => {

    loadHospitalDashboard();

    const observer = new MutationObserver(() => {
        if (hospitalLoaded) {
            renderHospitalDashboard();
        }
    });

    observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["lang"]
    });
});

// // Mobile sidebar toggle
document.addEventListener("DOMContentLoaded", () => {

    const menuBtn = document.getElementById("menuBtn");
    const sidebar = document.getElementById("sidebar");

    if (menuBtn && sidebar) {

        menuBtn.addEventListener("click", () => {

            const isOpen = sidebar.classList.toggle("open");

            menuBtn.setAttribute("aria-expanded", isOpen);

        });

    }

});
// Close sidebar when clicking outside
document.addEventListener("click", (event) => {

    const sidebar = document.getElementById("sidebar");
    const menuBtn = document.getElementById("menuBtn");

    if (!sidebar || !menuBtn) return;

    if (
        sidebar.classList.contains("open") &&
        !sidebar.contains(event.target) &&
        !menuBtn.contains(event.target)
    ) {
        sidebar.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
    }

});
// Close sidebar when clicking outside
document.addEventListener("click", (event) => {

    const sidebar = document.getElementById("sidebar");
    const menuBtn = document.getElementById("menuBtn");

    if (!sidebar || !menuBtn) return;

    if (
        sidebar.classList.contains("open") &&
        !sidebar.contains(event.target) &&
        !menuBtn.contains(event.target)
    ) {
        sidebar.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
    }

});

// Close mobile sidebar
document.addEventListener("DOMContentLoaded", () => {

    const closeBtn = document.getElementById("closeSidebarBtn");
    const sidebar = document.getElementById("sidebar");
    const menuBtn = document.getElementById("menuBtn");

    if (closeBtn && sidebar && menuBtn) {

        closeBtn.addEventListener("click", () => {

            sidebar.classList.remove("open");

            menuBtn.setAttribute("aria-expanded", "false");

        });

    }

});


