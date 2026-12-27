
// =====================================
// Blood Bank - My Requests
// =====================================

// 1. Arabic and English translations

const mrTranslations = {

    ar: {
        brand: "بنك الدم",
        portal: "بوابة المستشفى",
        dashboard: "لوحة التحكم",
        bloodSearch: "البحث عن الدم",
        newRequest: "طلب جديد",
        myRequests: "طلباتي",
        notifications: "الإشعارات",
        backToLogin: "العودة لتسجيل الدخول",
        hospital: "المستشفى",
        hospitalStaff: "موظف المستشفى",

        subtitle: "متابعة وإدارة طلبات الدم الخاصة بالمستشفى",
        addRequest: "+ طلب جديد",
        demo: "جاري تحميل الطلبات من الخادم...",

        total: "إجمالي الطلبات",
        pending: "قيد الانتظار",
        accepted: "مقبولة",
        completed: "مكتملة",
        rejected: "مرفوضة",
        cancelled: "ملغاة",

        filters: "خيارات البحث والتصفية",
        search: "البحث",
        searchPlaceholder: "رقم الطلب أو الفصيلة أو البنك",
        status: "الحالة",
        priority: "الأولوية",
        allStatuses: "جميع الحالات",
        allPriorities: "جميع الأولويات",

        normal: "عادي",
        urgent: "عاجل",
        critical: "حرج",
        reset: "إعادة تعيين",

        requestList: "قائمة الطلبات",
        requestId: "رقم الطلب",
        bloodBank: "بنك الدم",
        bloodGroup: "الفصيلة",
        quantity: "الكمية",
        date: "التاريخ",
        actions: "الإجراءات",
        cancel: "إلغاء الطلب",
        results: "عدد النتائج",

        noRequests: "لا توجد طلبات",
        noRequestsMessage: "لا توجد طلبات مطابقة لخيارات البحث",

        confirmCancel: "هل أنت متأكد من إلغاء هذا الطلب؟",
        cancelSuccess: "تم إلغاء الطلب بنجاح.",
        cancelError: "تعذر إلغاء الطلب.",
        storageError: "تعذر تحميل البيانات من الخادم.",
        comingSoon: "هذه الصفحة قيد التطوير"
    },

    en: {
        brand: "Blood Bank",
        portal: "Hospital Portal",
        dashboard: "Dashboard",
        bloodSearch: "Blood Search",
        newRequest: "New Request",
        myRequests: "My Requests",
        notifications: "Notifications",
        backToLogin: "Back to Sign In",
        hospital: "Hospital",
        hospitalStaff: "Hospital Staff",

        subtitle: "Monitor and manage hospital blood requests",
        addRequest: "+ New Request",
        demo: "Loading requests from server...",

        total: "Total Requests",
        pending: "Pending",
        accepted: "Accepted",
        completed: "Completed",
        rejected: "Rejected",
        cancelled: "Cancelled",

        filters: "Search and Filters",
        search: "Search",
        searchPlaceholder: "Request ID, blood group or bank",
        status: "Status",
        priority: "Priority",
        allStatuses: "All Statuses",
        allPriorities: "All Priorities",

        normal: "Normal",
        urgent: "Urgent",
        critical: "Critical",
        reset: "Reset",

        requestList: "Request List",
        requestId: "Request ID",
        bloodBank: "Blood Bank",
        bloodGroup: "Blood Group",
        quantity: "Quantity",
        date: "Date",
        actions: "Actions",
        cancel: "Cancel Request",
        results: "Results",

        noRequests: "No Requests Found",
        noRequestsMessage: "No requests match your filters",

        confirmCancel: "Are you sure you want to cancel this request?",
        cancelSuccess: "Request cancelled successfully.",
        cancelError: "Unable to cancel this request.",
        storageError: "Unable to load data from the server.",
        comingSoon: "This page is under development"
    }
};


// 2. Current language

let mrLanguage =
    localStorage.getItem("language") === "en"
        ? "en"
        : "ar";

let mrRequests = [];

let mrReady = false;


// 3. Translation function

function mrTranslate(key) {

    return mrTranslations[mrLanguage][key] || key;

}


// 4. Load demo requests

async function loadRequests() {

    if (!BB_AUTH.getToken()) {
        window.location.replace("../index.html");
        return false;
    }

    try {

        const user = await BB_AUTH.me();

        if (user.role !== "hospital") {
            BB_AUTH.logout();
            window.location.replace("../index.html");
            return false;
        }

        mrRequests = await BB_API.request("/api/requests");

        mrTranslations.ar.hospital = user.institution_name;
        mrTranslations.en.hospital = user.institution_name;

        mrReady = true;

        document.querySelector(".mr-demo").hidden = true;

        applyRequestListLanguage();

        return true;

    } catch (error) {

        mrReady = false;

        if (error.status === 401 || error.status === 403) {
            BB_AUTH.logout();
            window.location.replace("../index.html");
            return false;
        }

        showNotice("storageError", true);

        return false;
    }
}


// 5. Hospital requests

function getHospitalRequests() {
    return mrRequests;
}


// 6. Get inventory details




function getRequestBankName(request) {
    return request.blood_bank_name || "-";
}


function getRequestBloodGroup(request) {
    return request.blood_group || "-";
}


// 7. Statistics

function updateRequestStatistics() {
    if (!mrReady) return;

    const requests = getHospitalRequests();

    document.getElementById("totalCount")
        .textContent = requests.length;

    document.getElementById("pendingCount")
        .textContent = requests.filter(request =>
            request.status === "Pending"
        ).length;

    document.getElementById("acceptedCount")
        .textContent = requests.filter(request =>
            request.status === "Accepted"
        ).length;

    document.getElementById("completedCount")
        .textContent = requests.filter(request =>
            request.status === "Completed"
        ).length;
}


// 8. Date format

function formatRequestDate(value) {

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return date.toLocaleDateString(
        mrLanguage === "ar" ? "ar" : "en-GB"
    );
}


// 9. Filter requests

function filterRequests() {
    if (!mrReady) return;

    const search =
        document.getElementById("searchInput")
            .value.trim().toLowerCase();

    const status =
        document.getElementById("statusFilter").value;

    const priority =
        document.getElementById("priorityFilter").value;

    const filtered = getHospitalRequests().filter(request => {

        const searchableText = [

            request.request_id,
            getRequestBloodGroup(request),
            getRequestBankName(request)

        ].join(" ").toLowerCase();

        const matchesSearch =
            !search || searchableText.includes(search);

        const matchesStatus =
            !status || request.status === status;

        const matchesPriority =
            !priority || request.priority === priority;

        return matchesSearch &&
               matchesStatus &&
               matchesPriority;

    });

    filtered.sort((a, b) =>
        new Date(b.created_at) - new Date(a.created_at)
    );

    renderRequests(filtered);
}


// 10. Create table cells

function createRequestCell(row, value, className = "") {

    const cell = document.createElement("td");

    cell.textContent = value;

    if (className) {
        cell.className = className;
    }

    row.appendChild(cell);

    return cell;
}


function createBadgeCell(row, value) {

    const cell = document.createElement("td");

    const badge = document.createElement("span");

    const key = String(value).toLowerCase();

    badge.className = "mr-badge mr-" + key;

    badge.textContent = mrTranslate(key);

    cell.appendChild(badge);

    row.appendChild(cell);
}


// 11. Display requests

function renderRequests(requests) {

    const body = document.getElementById("requestsBody");

    const emptyState = document.getElementById("emptyState");

    body.innerHTML = "";

    document.getElementById("resultCount").textContent =
        mrTranslate("results") + ": " + requests.length;

    emptyState.hidden = requests.length !== 0;

    requests.forEach(request => {

        const row = document.createElement("tr");

        createRequestCell(row, "#" + request.request_id);

        createRequestCell(row, getRequestBankName(request));

        createRequestCell(
            row,
            getRequestBloodGroup(request),
            "mr-group"
        );

        createRequestCell(row, request.requested_quantity);

        createBadgeCell(row, request.priority);

        createBadgeCell(row, request.status);

        createRequestCell(
            row,
            formatRequestDate(request.created_at)
        );

        const actions = document.createElement("td");

        // Hospital can cancel pending requests only

        if (request.status === "Pending") {

            const button = document.createElement("button");

            button.type = "button";

            button.className = "mr-cancel-btn";

            button.textContent = mrTranslate("cancel");

            button.addEventListener("click", () => {

                cancelRequest(request.request_id);

            });

            actions.appendChild(button);

        } else {

            actions.textContent = "—";
        }

        row.appendChild(actions);

        body.appendChild(row);
    });
}


// 12. Notification messages

function showNotice(key, isError = false) {

    const notice = document.getElementById("requestNotice");

    notice.textContent = mrTranslate(key);

    notice.classList.toggle("error", isError);

    notice.hidden = false;
}


// 13. Cancel request

async function cancelRequest(requestId) {

    if (!mrReady) return;

    const request = mrRequests.find(item =>
        String(item.request_id) === String(requestId)
    );

    if (!request || request.status !== "Pending") return;

    if (!window.confirm(mrTranslate("confirmCancel"))) return;

    try {

        await BB_API.request(
            "/api/requests/" + requestId + "/status",
            {
                method: "PATCH",
                body: { status: "Cancelled" }
            }
        );

        if (await loadRequests()) {
            showNotice("cancelSuccess");
        }

    } catch (error) {
        showNotice("cancelError", true);
    }
}


// 14. Apply language

function applyRequestListLanguage() {

    document.documentElement.lang = mrLanguage;

    document.documentElement.dir =
        mrLanguage === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-mr]")
        .forEach(element => {

            element.textContent =
                mrTranslate(element.dataset.mr);

        });

    document.getElementById("languageBtn").textContent =
        mrLanguage === "ar" ? "English" : "العربية";

    document.getElementById("searchInput").placeholder =
        mrTranslate("searchPlaceholder");

    document.title =
        mrTranslate("brand") + " | " +
        mrTranslate("myRequests");

    localStorage.setItem("language", mrLanguage);

    document.getElementById("requestNotice").hidden = true;

    updateRequestStatistics();

    filterRequests();
}


// 15. Mobile sidebar

function initializeRequestSidebar() {

    const sidebar = document.getElementById("sidebar");

    const menuBtn = document.getElementById("menuBtn");

    const closeBtn = document.getElementById("closeSidebarBtn");

    function closeSidebar() {

        sidebar.classList.remove("open");

        menuBtn.setAttribute("aria-expanded", "false");
    }

    menuBtn.addEventListener("click", () => {

        const opened = sidebar.classList.toggle("open");

        menuBtn.setAttribute("aria-expanded", String(opened));

    });

    closeBtn.addEventListener("click", closeSidebar);

    document.addEventListener("click", event => {

        if (
            sidebar.classList.contains("open") &&
            !sidebar.contains(event.target) &&
            !menuBtn.contains(event.target)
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


// 16. Initialize page

document.addEventListener("DOMContentLoaded", () => {

    applyRequestListLanguage();
    loadRequests();

    initializeRequestSidebar();

    document.getElementById("searchInput")
        .addEventListener("input", filterRequests);

    document.getElementById("statusFilter")
        .addEventListener("change", filterRequests);

    document.getElementById("priorityFilter")
        .addEventListener("change", filterRequests);

    document.getElementById("filterForm")
        .addEventListener("submit", event => {

            event.preventDefault();

            filterRequests();

        });

    document.getElementById("filterForm")
        .addEventListener("reset", () => {

            setTimeout(filterRequests, 0);

        });

    document.getElementById("languageBtn")
        .addEventListener("click", () => {

            mrLanguage =
                mrLanguage === "ar" ? "en" : "ar";

            applyRequestListLanguage();

        });

    document.getElementById("notificationsBtn")
        .addEventListener("click", () => {

            window.location.href = "notifications.html";

        });
});


