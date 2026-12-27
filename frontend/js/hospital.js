// ======================================
// Blood Bank - Hospital Dashboard
// ======================================

const demoHospitalId = 1;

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

    try {
        const saved = sessionStorage.getItem("demoRequests");
        const requests = saved ? JSON.parse(saved) : [];

        if (Array.isArray(requests)) {
            return requests.filter(
                request =>
                    String(request.hospital_id) === String(demoHospitalId)
            );
        }
    } catch (error) {
        console.warn("Could not read hospital requests.", error);
    }

    return [];
}

// ======================================
// Dashboard Statistics
// ======================================

function renderStatistics() {

    const requests = getHospitalRequests();

    const availableUnits = getLiveInventory().reduce(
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

        const items = getLiveInventory().filter(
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

        const inventory = getLiveInventory().find(
            item =>
                item.inventory_id === request.inventory_id
        );

        const bloodGroup = inventory
            ? inventory.blood_group
            : "--";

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

// Initial page loading

document.addEventListener("DOMContentLoaded", () => {

    renderHospitalDashboard();

    // Update dynamic content when language changes

    const languageObserver = new MutationObserver(() => {
        renderHospitalDashboard();
    });

    languageObserver.observe(
        document.documentElement,
        {
            attributes: true,
            attributeFilter: ["lang"]
        }
    );
});
// Mobile sidebar toggle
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

