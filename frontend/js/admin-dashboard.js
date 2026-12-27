
// ======================================
// Blood Bank - Admin Dashboard
// ======================================


// 1. Translations

const adminText = {

    en: {

        portal: "Admin Portal",
        dashboard: "Dashboard",
        institutions: "Institutions",
        users: "Users",
        back: "Back to Sign In",
        administrator: "System Administrator",
        role: "Admin",
        title: "Admin Dashboard",
        subtitle: "Monitor institutions, inventory and requests",
        refresh: "Refresh Data",
        updated: "Updated",
        demo: "Demo version - Backend not connected yet",

        hospitals: "Hospitals",
        bloodBanks: "Blood Banks",
        totalUsers: "Total Users",
        available: "Available Units",
        totalRequests: "Total Requests",
        pending: "Pending Requests",
        accepted: "Accepted Requests",
        completed: "Completed Requests",

        availability: "Blood Availability",
        availabilityDescription:
            "Available blood units across all blood banks",

        distribution: "Request Status Distribution",
        distributionDescription:
            "Overview of all blood requests",

        lowStock: "Low Stock Alerts",
        recent: "Recent Requests",

        requestId: "Request ID",
        hospital: "Hospital",
        bloodBank: "Blood Bank",
        bloodGroup: "Blood Group",
        quantity: "Quantity",
        priority: "Priority",
        status: "Status",

        quickActions: "Quick Actions",
        manageInstitutions: "Manage Institutions",
        institutionsDescription:
            "Manage hospitals and blood banks",

        manageUsers: "Manage Users",
        usersDescription:
            "Manage user accounts and roles",

        footer: "Blood Bank Management System",

        Pending: "Pending",
        Accepted: "Accepted",
        Completed: "Completed",
        Rejected: "Rejected",
        Cancelled: "Cancelled",

        Normal: "Normal",
        Urgent: "Urgent",
        Critical: "Critical",

        units: "units",
        minimum: "Minimum stock",
        noRequests: "No requests found",
        noAlerts: "No low stock alerts",
        demoHospital: "Demo Hospital",
        demoBank: "Demo Blood Bank",
        unknown: "Unknown",
        coming: "This page is not available yet."

    },

    ar: {

        portal: "بوابة مدير النظام",
        dashboard: "لوحة التحكم",
        institutions: "المؤسسات",
        users: "المستخدمون",
        back: "العودة لتسجيل الدخول",
        administrator: "مدير النظام",
        role: "مسؤول النظام",
        title: "لوحة تحكم مدير النظام",
        subtitle: "متابعة المؤسسات والمخزون والطلبات",
        refresh: "تحديث البيانات",
        updated: "تم التحديث",
        demo: "نسخة تجريبية - لم يتم ربط الخادم بعد",

        hospitals: "المستشفيات",
        bloodBanks: "بنوك الدم",
        totalUsers: "إجمالي المستخدمين",
        available: "الوحدات المتاحة",
        totalRequests: "إجمالي الطلبات",
        pending: "الطلبات المعلقة",
        accepted: "الطلبات المقبولة",
        completed: "الطلبات المكتملة",

        availability: "توفر فصائل الدم",
        availabilityDescription:
            "وحدات الدم المتاحة في جميع بنوك الدم",

        distribution: "توزيع حالات الطلبات",
        distributionDescription:
            "نظرة عامة على جميع طلبات الدم",

        lowStock: "تنبيهات انخفاض المخزون",
        recent: "أحدث الطلبات",

        requestId: "رقم الطلب",
        hospital: "المستشفى",
        bloodBank: "بنك الدم",
        bloodGroup: "فصيلة الدم",
        quantity: "الكمية",
        priority: "الأولوية",
        status: "الحالة",

        quickActions: "إجراءات سريعة",
        manageInstitutions: "إدارة المؤسسات",
        institutionsDescription:
            "إدارة المستشفيات وبنوك الدم",

        manageUsers: "إدارة المستخدمين",
        usersDescription:
            "إدارة حسابات المستخدمين والصلاحيات",

        footer: "نظام إدارة بنك الدم",

        Pending: "معلق",
        Accepted: "مقبول",
        Completed: "مكتمل",
        Rejected: "مرفوض",
        Cancelled: "ملغى",

        Normal: "عادي",
        Urgent: "عاجل",
        Critical: "حرج",

        units: "وحدة",
        minimum: "الحد الأدنى للمخزون",
        noRequests: "لا توجد طلبات",
        noAlerts: "لا توجد تنبيهات انخفاض المخزون",
        demoHospital: "مستشفى تجريبي",
        demoBank: "بنك دم تجريبي",
        unknown: "غير معروف",
        coming: "هذه الصفحة غير متاحة بعد."

    }

};


// 2. Language

let adminLanguage =
    localStorage.getItem("language") === "en"
        ? "en"
        : "ar";


function adTranslate(key) {

    return adminText[adminLanguage][key] || key;

}


// 3. Shared Data

let adminInventory = [];
let adminRequests = [];
let adminInstitutions = [];
let adminUsers = [];


function adReadStorage(key, fallback = []) {

    try {

        const saved = sessionStorage.getItem(key);

        if (saved !== null) {

            const data = JSON.parse(saved);

            if (Array.isArray(data)) {
                return data;
            }

        }

    } catch (error) {

        console.warn("Storage error:", key, error);

    }

    return fallback;

}


// 4. Demo Institutions

const defaultAdminInstitutions = [

    {
        institution_id: 1,
        name: "Demo Hospital 1",
        name_ar: "مستشفى تجريبي 1",
        institution_type: "Hospital",
        location: "Gaza",
        is_active: true
    },

    {
        institution_id: 11,
        name: "Demo Blood Bank 1",
        name_ar: "بنك دم تجريبي 1",
        institution_type: "Blood_Bank",
        location: "Gaza",
        is_active: true
    },

    {
        institution_id: 12,
        name: "Demo Blood Bank 2",
        name_ar: "بنك دم تجريبي 2",
        institution_type: "Blood_Bank",
        location: "Khan Younis",
        is_active: true
    },

    {
        institution_id: 13,
        name: "Demo Blood Bank 3",
        name_ar: "بنك دم تجريبي 3",
        institution_type: "Blood_Bank",
        location: "Deir Al-Balah",
        is_active: true
    },

    {
        institution_id: 14,
        name: "Demo Blood Bank 4",
        name_ar: "بنك دم تجريبي 4",
        institution_type: "Blood_Bank",
        location: "North Gaza",
        is_active: true
    },

    {
        institution_id: 15,
        name: "Demo Blood Bank 5",
        name_ar: "بنك دم تجريبي 5",
        institution_type: "Blood_Bank",
        location: "Rafah",
        is_active: true
    }

];


// 5. Demo Users

const defaultAdminUsers = [

    {
        user_id: 1,
        institution_id: null,
        full_name: "Demo Administrator",
        email: "admin@example.com",
        role: "Admin",
        is_active: true
    },

    {
        user_id: 2,
        institution_id: 1,
        full_name: "Demo Hospital Staff",
        email: "hospital@example.com",
        role: "Hospital_Staff",
        is_active: true
    },

    ...defaultAdminInstitutions
        .filter(item =>
            item.institution_type === "Blood_Bank"
        )
        .map((item, index) => ({

            user_id: index + 3,
            institution_id: item.institution_id,
            full_name: `Demo Bank Staff ${index + 1}`,
            email: `bank${index + 1}@example.com`,
            role: "Blood_Bank_Staff",
            is_active: true

        }))

];


// 6. Initialize Shared Demo Records

function adInitializeRecords(key, records) {

    try {

        if (sessionStorage.getItem(key) === null) {

            sessionStorage.setItem(
                key,
                JSON.stringify(records)
            );

        }

    } catch (error) {

        console.warn("Initialization error:", error);

    }

}


// 7. Load Data

function loadAdminData() {

    adminInventory =
        typeof getLiveInventory === "function"
            ? getLiveInventory()
            : adReadStorage("demoInventory");

    adminRequests =
        adReadStorage("demoRequests");

    adInitializeRecords(
        "demoInstitutions",
        defaultAdminInstitutions
    );

    adInitializeRecords(
        "demoUsers",
        defaultAdminUsers
    );

    adminInstitutions = adReadStorage(
        "demoInstitutions",
        defaultAdminInstitutions
    );

    adminUsers = adReadStorage(
        "demoUsers",
        defaultAdminUsers
    );

}


// 8. Utility Functions

function adElement(id) {

    return document.getElementById(id);

}


function adAvailable(item) {

    return Number(item.total_quantity || 0)
        - Number(item.reserved_quantity || 0);

}


function adEscape(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

}


function adInstitutionName(id, type) {

    const institution = adminInstitutions.find(
        item =>
            String(item.institution_id) === String(id)
    );

    if (institution) {

        return adminLanguage === "ar"
            ? institution.name_ar || institution.name
            : institution.name;

    }

    return `${adTranslate(type)} ${id}`;

}


function adBadgeClass(value) {

    const allowed = [
        "pending",
        "accepted",
        "completed",
        "rejected",
        "cancelled",
        "normal",
        "urgent",
        "critical"
    ];

    const name = String(value || "").toLowerCase();

    return allowed.includes(name) ? name : "normal";

}


// 9. Statistics

function renderAdminStatistics() {

    const hospitals = adminInstitutions.filter(
        item => item.institution_type === "Hospital"
    );

    const banks = adminInstitutions.filter(
        item => item.institution_type === "Blood_Bank"
    );

    const available = adminInventory.reduce(
        (total, item) => total + adAvailable(item),
        0
    );

    adElement("hospitalCount").textContent =
        hospitals.length;

    adElement("bankCount").textContent =
        banks.length;

    adElement("userCount").textContent =
        adminUsers.length;

    adElement("availableCount").textContent =
        available;

    adElement("requestCount").textContent =
        adminRequests.length;

    adElement("pendingCount").textContent =
        adminRequests.filter(
            item => item.status === "Pending"
        ).length;

    adElement("acceptedCount").textContent =
        adminRequests.filter(
            item => item.status === "Accepted"
        ).length;

    adElement("completedCount").textContent =
        adminRequests.filter(
            item => item.status === "Completed"
        ).length;

}


// 10. Blood Availability Chart

function renderBloodChart() {

    const groups = [
        "A+", "A-", "B+", "B-",
        "AB+", "AB-", "O+", "O-"
    ];

    const data = groups.map(group => ({

        group,

        quantity: adminInventory
            .filter(item => item.blood_group === group)
            .reduce(
                (total, item) =>
                    total + adAvailable(item),
                0
            )

    }));

    const maximum = Math.max(
        1,
        ...data.map(item => item.quantity)
    );

    adElement("bloodChart").innerHTML = data.map(
        item => `

            <div class="chart-row">

                <span class="chart-label">
                    ${adEscape(item.group)}
                </span>

                <div class="chart-track">

                    <div class="chart-fill"
                         style="width:
                         ${Math.max(0, item.quantity / maximum * 100)}%">
                    </div>

                </div>

                <span class="chart-value">
                    ${item.quantity}
                </span>

            </div>

        `
    ).join("");

}


// 11. Request Distribution Chart

function renderRequestChart() {

    const statuses = [
        "Pending",
        "Accepted",
        "Completed",
        "Rejected",
        "Cancelled"
    ];

    const total = adminRequests.length || 1;

    adElement("requestChart").innerHTML = statuses.map(
        status => {

            const count = adminRequests.filter(
                request => request.status === status
            ).length;

            const percentage = count / total * 100;

            return `

                <div class="chart-row">

                    <span class="chart-label">
                        ${adTranslate(status)}
                    </span>

                    <div class="chart-track">

                        <div class="chart-fill ${adBadgeClass(status)}"
                             style="width:${percentage}%">
                        </div>

                    </div>

                    <span class="chart-value">
                        ${count}
                    </span>

                </div>

            `;

        }
    ).join("");

}


// 12. Low Stock Alerts

function renderStockAlerts() {

    const lowStock = adminInventory.filter(
        item =>
            adAvailable(item) <= 0 ||
            adAvailable(item) <
                Number(item.minimum_stock || 0)
    );

    lowStock.sort(
        (a, b) => adAvailable(a) - adAvailable(b)
    );

    adElement("alertCount").textContent =
        lowStock.length;

    if (lowStock.length === 0) {

        adElement("stockAlerts").innerHTML = `
            <p class="empty-message">
                ${adTranslate("noAlerts")}
            </p>
        `;

        return;

    }

    adElement("stockAlerts").innerHTML =
        lowStock.map(item => {

            const available = adAvailable(item);

            const bankName = adInstitutionName(
                item.institution_id,
                "demoBank"
            );

            return `

                <div class="stock-alert
                    ${available <= 0 ? "empty-stock" : ""}">

                    <span class="stock-group">
                        ${adEscape(item.blood_group)}
                    </span>

                    <div class="stock-details">

                        <strong>
                            ${adEscape(bankName)}
                        </strong>

                        <p>
                            ${adTranslate("minimum")}:
                            ${adEscape(item.minimum_stock)}
                        </p>

                    </div>

                    <span class="stock-number">
                        ${available}
                        ${adTranslate("units")}
                    </span>

                </div>

            `;

        }).join("");

}


// 13. Recent Requests

function renderRecentAdminRequests() {

    const requests = [...adminRequests]
        .sort(
            (a, b) =>
                new Date(b.created_at) -
                new Date(a.created_at)
        )
        .slice(0, 10);

    const table = adElement("recentRequests");

    if (requests.length === 0) {

        table.innerHTML = `

            <tr>
                <td colspan="7"
                    class="empty-message">
                    ${adTranslate("noRequests")}
                </td>
            </tr>

        `;

        return;

    }

    table.innerHTML = requests.map(request => {

        const inventory = adminInventory.find(
            item =>
                String(item.inventory_id) ===
                String(request.inventory_id)
        );

        const hospital = adInstitutionName(
            request.hospital_id,
            "demoHospital"
        );

        const bank = adInstitutionName(
            request.blood_bank_id,
            "demoBank"
        );

        const group =
            inventory?.blood_group ||
            request.blood_group ||
            adTranslate("unknown");

        return `

            <tr>

                <td>
                    #${adEscape(request.request_id)}
                </td>

                <td>${adEscape(hospital)}</td>

                <td>${adEscape(bank)}</td>

                <td>${adEscape(group)}</td>

                <td>
                    ${adEscape(request.requested_quantity)}
                </td>

                <td>

                    <span class="status-badge
                        ${adBadgeClass(request.priority)}">

                        ${adEscape(adTranslate(request.priority))}

                    </span>

                </td>

                <td>

                    <span class="status-badge
                        ${adBadgeClass(request.status)}">

                        ${adEscape(adTranslate(request.status))}

                    </span>

                </td>

            </tr>

        `;

    }).join("");

}


// 14. Render Dashboard

function renderAdminDashboard() {

    renderAdminStatistics();
    renderBloodChart();
    renderRequestChart();
    renderStockAlerts();
    renderRecentAdminRequests();

}


// 15. Apply Language

function applyAdminLanguage() {

    document.documentElement.lang =
        adminLanguage;

    document.documentElement.dir =
        adminLanguage === "ar" ? "rtl" : "ltr";

    localStorage.setItem(
        "language",
        adminLanguage
    );

    document.querySelectorAll("[data-ad]")
        .forEach(element => {

            element.textContent = adTranslate(
                element.dataset.ad
            );

        });

    adElement("languageBtn").textContent =
        adminLanguage === "en"
            ? "العربية"
            : "English";

    renderAdminDashboard();

}


// 16. Events

document.addEventListener("DOMContentLoaded", () => {

    loadAdminData();

    applyAdminLanguage();


    // Language switch

    adElement("languageBtn")
        .addEventListener("click", () => {

            adminLanguage =
                adminLanguage === "en" ? "ar" : "en";

            applyAdminLanguage();

        });


    // Refresh

    adElement("refreshBtn")
        .addEventListener("click", () => {

            loadAdminData();

            renderAdminDashboard();

            const button = adElement("refreshBtn");

            button.textContent =
                "✓ " + adTranslate("updated");

            setTimeout(() => {

                button.textContent =
                    adTranslate("refresh");

            }, 800);

        });


    // Mobile sidebar

    adElement("openMenu")
        .addEventListener("click", () => {

            adElement("sidebar")
                .classList.add("open");

        });


    adElement("closeMenu")
        .addEventListener("click", () => {

            adElement("sidebar")
                .classList.remove("open");

        });


    document.addEventListener("click", event => {

        const sidebar = adElement("sidebar");

        if (
            !sidebar.contains(event.target) &&
            !adElement("openMenu").contains(event.target)
        ) {

            sidebar.classList.remove("open");

        }

    });


    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            adElement("sidebar")
                .classList.remove("open");

        }

    });


    // Temporary protection for unfinished pages

    document.querySelectorAll(
        'a[href="institutions.html"], a[href="users.html"]'
    ).forEach(link => {

        link.addEventListener("click", event => {

            if (link.dataset.ready !== "true") {

                event.preventDefault();

                alert(adTranslate("coming"));

            }

        });

    });

});


// 17. Reload data when returning to the page

window.addEventListener("pageshow", event => {

    if (event.persisted) {

        adminLanguage =
            localStorage.getItem("language") === "en"
                ? "en"
                : "ar";

        loadAdminData();

        applyAdminLanguage();

    }

});
