
// =====================================
// Blood Bank - Bank Dashboard
// =====================================

// 1. Translations

const bankTranslations = {

    en: {
        brand: "Blood Bank",
        portal: "Blood Bank Portal",
        dashboard: "Dashboard",
        inventory: "Blood Inventory",
        incoming: "Incoming Requests",
        back: "Back to Sign In",
        staff: "Blood Bank Staff",
        bank: "Demo Blood Bank",
        subtitle: "Monitor blood inventory and incoming requests",
        refresh: "Refresh",
        demo: "Demo version - Backend not connected yet",
        total: "Total Blood Units",
        available: "Available Units",
        reserved: "Reserved Units",
        pending: "Pending Requests",
        critical: "Critical Requests",
        lowStock: "Low Stock Items",
        availability: "Blood Availability",
        manageInventory: "Manage Inventory",
        alerts: "Stock Alerts",
        recent: "Recent Incoming Requests",
        viewAll: "View All Requests",
        requestId: "Request ID",
        hospital: "Hospital",
        group: "Blood Group",
        quantity: "Quantity",
        priority: "Priority",
        status: "Status",
        units: "Units",
        inStock: "In Stock",
        low: "Low Stock",
        noStock: "Out of Stock",
        noAlerts: "No low stock alerts",
        noRequests: "No incoming requests found",
        noInventory: "Shared inventory data is unavailable",
        remaining: "Available units",
        minimum: "Minimum stock",
        demoHospital: "Demo Hospital",
        comingSoon: "This page is not available yet",
        storageError: "Unable to load demo requests",
        Pending: "Pending",
        Accepted: "Accepted",
        Completed: "Completed",
        Rejected: "Rejected",
        Cancelled: "Cancelled",
        Normal: "Normal",
        Urgent: "Urgent",
        Critical: "Critical"
    },

    ar: {
        brand: "بنك الدم",
        portal: "بوابة بنك الدم",
        dashboard: "لوحة التحكم",
        inventory: "مخزون الدم",
        incoming: "الطلبات الواردة",
        back: "العودة لتسجيل الدخول",
        staff: "موظف بنك الدم",
        bank: "بنك دم تجريبي",
        subtitle: "متابعة مخزون الدم والطلبات الواردة",
        refresh: "تحديث",
        demo: "نسخة تجريبية - لم يتم الربط بالخادم بعد",
        total: "إجمالي وحدات الدم",
        available: "الوحدات المتاحة",
        reserved: "الوحدات المحجوزة",
        pending: "الطلبات قيد الانتظار",
        critical: "الطلبات الحرجة",
        lowStock: "عناصر المخزون المنخفض",
        availability: "توفر فصائل الدم",
        manageInventory: "إدارة المخزون",
        alerts: "تنبيهات المخزون",
        recent: "أحدث الطلبات الواردة",
        viewAll: "عرض جميع الطلبات",
        requestId: "رقم الطلب",
        hospital: "المستشفى",
        group: "فصيلة الدم",
        quantity: "الكمية",
        priority: "الأولوية",
        status: "الحالة",
        units: "وحدة",
        inStock: "متوفر",
        low: "مخزون منخفض",
        noStock: "غير متوفر",
        noAlerts: "لا توجد تنبيهات انخفاض المخزون",
        noRequests: "لا توجد طلبات واردة",
        noInventory: "بيانات المخزون المشتركة غير متاحة",
        remaining: "الوحدات المتاحة",
        minimum: "الحد الأدنى للمخزون",
        demoHospital: "مستشفى تجريبي",
        comingSoon: "هذه الصفحة غير متاحة بعد",
        storageError: "تعذر تحميل الطلبات التجريبية",
        Pending: "قيد الانتظار",
        Accepted: "مقبول",
        Completed: "مكتمل",
        Rejected: "مرفوض",
        Cancelled: "ملغى",
        Normal: "عادي",
        Urgent: "عاجل",
        Critical: "حرج"
    }
};


// 2. Page variables

let bankLanguage =
    localStorage.getItem("language") === "en" ? "en" : "ar";

const bankGroups = [
    "A+", "A-", "B+", "B-",
    "AB+", "AB-", "O+", "O-"
];

let currentBankId = null;
let bankInventory = [];
let bankRequests = [];


// 3. Translation

function bankTranslate(key) {
    return bankTranslations[bankLanguage][key] || key;
}


// 4. Read shared inventory

function getSharedBankInventory() {

    try {
        const saved = sessionStorage.getItem("demoInventory");

        if (saved !== null) {
            const inventory = JSON.parse(saved);

            if (Array.isArray(inventory)) {
                return inventory;
            }
        }
    } catch (error) {
        console.warn("Could not read saved inventory.", error);
    }


    if (
        typeof searchInventory !== "undefined" &&
        Array.isArray(searchInventory)
    ) {
        return searchInventory;
    }

    return [];
}


// 5. Read demo requests

function getSavedBankRequests() {

    try {

        const saved = sessionStorage.getItem("demoRequests");

        const requests = saved ? JSON.parse(saved) : [];

        if (!Array.isArray(requests)) {
            throw new Error("Invalid requests");
        }

        return requests;

    } catch (error) {

        showBankNotice("storageError");

        return [];
    }
}


// 6. Load bank data

function loadBankData() {

    const inventory = getSharedBankInventory();
    const requests = getSavedBankRequests();

    const savedId =
        sessionStorage.getItem("demoBloodBankId");

    currentBankId = savedId ||
        requests.find(r => r.blood_bank_id != null)
            ?.blood_bank_id ||
        inventory[0]?.institution_id ||
        null;

    if (currentBankId !== null) {

        sessionStorage.setItem(
            "demoBloodBankId",
            String(currentBankId)
        );
    }

    bankInventory = inventory.filter(item =>

        currentBankId !== null &&
        String(item.institution_id) ===
        String(currentBankId)

    );

    bankRequests = requests.filter(request =>

        currentBankId !== null &&
        String(request.blood_bank_id) ===
        String(currentBankId)

    );
}


// 7. Available quantity

function bankAvailable(item) {

    return Math.max(
        0,
        Number(item.total_quantity || 0) -
        Number(item.reserved_quantity || 0)
    );
}


// 8. Low stock check

function isBankLowStock(item) {

    const minimum = Number(item.minimum_stock ?? 5);

    return bankAvailable(item) <= minimum;
}


// 9. Institution name

function getBankInstitutionName(id, fallback) {

    const institutions =
        typeof mockInstitutions !== "undefined" &&
        Array.isArray(mockInstitutions)
            ? mockInstitutions
            : [];

    const institution = institutions.find(item =>

        String(item.institution_id) === String(id)

    );

    if (!institution) {

        const bank = getSharedBankInventory().find(item =>
            String(item.institution_id) === String(id)
        );

        if (bank) {
            return bankLanguage === "ar"
                ? bank.bank_ar
                : bank.bank_en;
        }

        return fallback;
    }

    return (
        bankLanguage === "ar"
            ? institution.name_ar
            : institution.name_en
    ) ||
        institution.name ||
        institution.institution_name ||
        fallback;
}


// 10. Update statistics

function renderBankStatistics() {

    const total = bankInventory.reduce(
        (sum, item) =>
            sum + Number(item.total_quantity || 0),
        0
    );

    const reserved = bankInventory.reduce(
        (sum, item) =>
            sum + Number(item.reserved_quantity || 0),
        0
    );

    const available = bankInventory.reduce(
        (sum, item) => sum + bankAvailable(item),
        0
    );

    const pending = bankRequests.filter(
        item => item.status === "Pending"
    ).length;

    const critical = bankRequests.filter(
        item =>
            item.priority === "Critical" &&
            ["Pending", "Accepted"].includes(item.status)
    ).length;

    const lowStock = bankInventory.filter(
        isBankLowStock
    ).length;

    const hasInventory = bankInventory.length > 0;

    document.getElementById("totalUnits").textContent =
        hasInventory ? total : "—";

    document.getElementById("availableUnits").textContent =
        hasInventory ? available : "—";

    document.getElementById("reservedUnits").textContent =
        hasInventory ? reserved : "—";

    document.getElementById("pendingRequests").textContent =
        pending;

    document.getElementById("criticalRequests").textContent =
        critical;

    document.getElementById("lowStockCount").textContent =
        hasInventory ? lowStock : "—";

    document.getElementById("bankName").textContent =
        getBankInstitutionName(
            currentBankId,
            bankTranslate("bank") +
            (currentBankId ? " #" + currentBankId : "")
        );
}


// 11. Blood availability cards

function renderBankAvailability() {

    const container =
        document.getElementById("bloodAvailability");

    container.replaceChildren();

    bankGroups.forEach(group => {

        const items = bankInventory.filter(
            item => item.blood_group === group
        );

        const available = items.reduce(
            (sum, item) => sum + bankAvailable(item),
            0
        );

        const known = bankInventory.length > 0;

        const low = known && (
            available === 0 ||
            items.some(isBankLowStock)
        );

        const card = document.createElement("article");

        card.className =
            "bank-blood-card" + (low ? " low" : "");

        const title = document.createElement("h3");
        title.textContent = group;

        const number = document.createElement("strong");
        number.textContent = known ? available : "—";

        const units = document.createElement("p");
        units.textContent = bankTranslate("units");

        const status = document.createElement("small");

        status.textContent = !known
            ? "—"
            : bankTranslate(
                available === 0
                    ? "noStock"
                    : low ? "low" : "inStock"
            );

        card.append(title, number, units, status);

        container.appendChild(card);
    });
}


// 12. Stock alerts

function renderBankAlerts() {

    const container =
        document.getElementById("stockAlerts");

    container.replaceChildren();

    const lowItems =
        bankInventory.filter(isBankLowStock);

    if (!bankInventory.length || !lowItems.length) {

        const message = document.createElement("p");

        message.className = "bank-empty";

        message.textContent = bankTranslate(
            bankInventory.length
                ? "noAlerts"
                : "noInventory"
        );

        container.appendChild(message);

        return;
    }

    lowItems.forEach(item => {

        const alert = document.createElement("div");

        alert.className = "bank-alert";

        const icon = document.createElement("span");

        icon.className = "bank-alert-icon";
        icon.textContent = "!";

        const message = document.createElement("span");

        message.textContent =

            item.blood_group + " - " +

            (item.blood_component || "") + " | " +

            bankTranslate("remaining") + ": " +

            bankAvailable(item) + " | " +

            bankTranslate("minimum") + ": " +

            Number(item.minimum_stock ?? 5);

        alert.append(icon, message);

        container.appendChild(alert);
    });
}


// 13. Table helper

function addBankTableCell(row, value, pill = false) {

    const cell = document.createElement("td");

    if (pill) {

        const badge = document.createElement("span");

        badge.className =
            "bank-pill " + String(value).toLowerCase();

        badge.textContent = bankTranslate(value);

        cell.appendChild(badge);

    } else {

        cell.textContent = value ?? "—";
    }

    row.appendChild(cell);
}


// 14. Recent requests

function renderBankRequests() {

    const table =
        document.getElementById("recentRequests");

    table.replaceChildren();

    const recent = [...bankRequests]
        .sort((a, b) =>
            new Date(b.created_at) -
            new Date(a.created_at)
        )
        .slice(0, 5);

    recent.forEach(request => {

        const inventory = bankInventory.find(item =>

            String(item.inventory_id) ===
            String(request.inventory_id)

        );

        const row = document.createElement("tr");

        addBankTableCell(
            row,
            "#" + request.request_id
        );

        addBankTableCell(
            row,
            getBankInstitutionName(
                request.hospital_id,
                bankTranslate("demoHospital")
            )
        );

        addBankTableCell(
            row,
            inventory?.blood_group ||
            request.blood_group ||
            "—"
        );

        addBankTableCell(
            row,
            request.requested_quantity
        );

        addBankTableCell(
            row,
            request.priority || "Normal",
            true
        );

        addBankTableCell(
            row,
            request.status || "Pending",
            true
        );

        table.appendChild(row);
    });

    document.getElementById("emptyRequests").hidden =
        recent.length > 0;
}


// 15. Render dashboard

function renderBankDashboard() {

    renderBankStatistics();
    renderBankAvailability();
    renderBankAlerts();
    renderBankRequests();
}


// 16. Language

function applyBankLanguage() {

    document.documentElement.lang = bankLanguage;

    document.documentElement.dir =
        bankLanguage === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-bb]")
        .forEach(element => {

            element.textContent =
                bankTranslate(element.dataset.bb);
        });

    document.getElementById("languageBtn").textContent =
        bankLanguage === "ar" ? "English" : "العربية";

    localStorage.setItem("language", bankLanguage);

    document.title =
        bankTranslate("brand") + " | " +
        bankTranslate("dashboard");

    renderBankDashboard();
}


// 17. Notice

function showBankNotice(key) {

    const notice =
        document.getElementById("bankNotice");

    notice.textContent = bankTranslate(key);

    notice.hidden = false;
}


// 18. Mobile sidebar

function initializeBankSidebar() {

    const sidebar = document.getElementById("sidebar");

    const menu = document.getElementById("menuBtn");

    const close = document.getElementById("closeSidebarBtn");

    function closeSidebar() {

        sidebar.classList.remove("open");

        menu.setAttribute("aria-expanded", "false");
    }

    menu.addEventListener("click", () => {

        const opened = sidebar.classList.toggle("open");

        menu.setAttribute("aria-expanded", String(opened));
    });

    close.addEventListener("click", closeSidebar);

    document.addEventListener("click", event => {

        if (
            sidebar.classList.contains("open") &&
            !sidebar.contains(event.target) &&
            !menu.contains(event.target)
        ) {
            closeSidebar();
        }
    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            closeSidebar();
        }
    });
}


// 19. Initialize

document.addEventListener("DOMContentLoaded", () => {

    loadBankData();

    applyBankLanguage();

    initializeBankSidebar();

    document.getElementById("languageBtn")
        .addEventListener("click", () => {

            bankLanguage =
                bankLanguage === "ar" ? "en" : "ar";

            applyBankLanguage();
        });

    document.getElementById("refreshBtn")
    .addEventListener("click", async () => {

        const btn = document.getElementById("refreshBtn");

        btn.disabled = true;
        btn.style.opacity = "0.65";
        btn.style.cursor = "wait";

        btn.textContent = bankLanguage === "ar"
            ? "جاري التحديث..."
            : "Refreshing...";

        await new Promise(resolve => setTimeout(resolve, 400));

        try {

            loadBankData();
            renderBankDashboard();

            btn.textContent = bankLanguage === "ar"
                ? "تم التحديث ✓"
                : "Updated ✓";

            btn.style.background = "#15803d";
            btn.style.opacity = "1";

        } catch (error) {

            console.error(error);

            btn.textContent = bankLanguage === "ar"
                ? "فشل التحديث"
                : "Update failed";

        } finally {

            setTimeout(() => {

                btn.textContent = bankLanguage === "ar"
                    ? "تحديث"
                    : "Refresh";

                btn.style.background = "";
                btn.style.opacity = "";
                btn.style.cursor = "";
                btn.disabled = false;

            }, 1200);
        }
    });

    document.querySelectorAll("[data-coming]")
        .forEach(button => {

            button.addEventListener("click", () => {

                alert(bankTranslate("comingSoon"));
            });
        });
});




