/* Blood Bank - Incoming Requests */

const irText = {

    en: {
        portal: "Blood Bank Portal",
        dashboard: "Dashboard",
        inventory: "Blood Inventory",
        incoming: "Incoming Requests",
        back: "Back to Sign In",
        staff: "Blood Bank Staff",
        subtitle: "Manage incoming hospital blood requests",
        refresh: "Refresh",
        refreshed: "Updated",
        demo: "Loading incoming requests...",
        total: "Total Requests",
        pending: "Pending",
        accepted: "Accepted",
        completed: "Completed",
        rejected: "Rejected",
        cancelled: "Cancelled",
        filters: "Search and Filters",
        search: "Search",
        placeholder: "Request ID, hospital or blood group",
        status: "Status",
        priority: "Priority",
        allStatuses: "All Statuses",
        allPriorities: "All Priorities",
        normal: "Normal",
        urgent: "Urgent",
        critical: "Critical",
        reset: "Reset",
        requestList: "Incoming Request List",
        requestId: "Request ID",
        hospital: "Hospital",
        group: "Blood Group",
        component: "Component",
        quantity: "Quantity",
        date: "Date",
        actions: "Actions",
        accept: "Accept",
        reject: "Reject",
        complete: "Complete",
        cancel: "Cancel",
        results: "Results",
        empty: "No incoming requests found",
        success: "Request updated successfully",
        insufficient: "Insufficient available blood units",
        invalid: "This action is not available",
        missing: "Inventory item not found",
        error: "Unable to update request data",
        confirm: "Confirm this request action?",
        wholeBlood: "Whole Blood",
        redCells: "Red Blood Cells",
        plasma: "Plasma",
        platelets: "Platelets"
    },

    ar: {
        portal: "بوابة بنك الدم",
        dashboard: "لوحة التحكم",
        inventory: "مخزون الدم",
        incoming: "الطلبات الواردة",
        back: "العودة لتسجيل الدخول",
        staff: "موظف بنك الدم",
        subtitle: "إدارة طلبات الدم الواردة من المستشفيات",
        refresh: "تحديث",
        refreshed: "تم التحديث",
        demo: "جاري تحميل الطلبات الواردة...",
        total: "إجمالي الطلبات",
        pending: "قيد الانتظار",
        accepted: "مقبولة",
        completed: "مكتملة",
        rejected: "مرفوضة",
        cancelled: "ملغاة",
        filters: "خيارات البحث والتصفية",
        search: "البحث",
        placeholder: "رقم الطلب أو المستشفى أو الفصيلة",
        status: "الحالة",
        priority: "الأولوية",
        allStatuses: "جميع الحالات",
        allPriorities: "جميع الأولويات",
        normal: "عادي",
        urgent: "عاجل",
        critical: "حرج",
        reset: "إعادة ضبط",
        requestList: "قائمة الطلبات الواردة",
        requestId: "رقم الطلب",
        hospital: "المستشفى",
        group: "الفصيلة",
        component: "مكون الدم",
        quantity: "الكمية",
        date: "التاريخ",
        actions: "الإجراءات",
        accept: "قبول",
        reject: "رفض",
        complete: "إتمام",
        cancel: "إلغاء",
        results: "عدد النتائج",
        empty: "لا توجد طلبات واردة",
        success: "تم تحديث الطلب بنجاح",
        insufficient: "وحدات الدم المتاحة غير كافية",
        invalid: "هذا الإجراء غير متاح",
        missing: "عنصر المخزون غير موجود",
        error: "تعذر تحديث بيانات الطلب",
        confirm: "هل تريد تأكيد هذا الإجراء؟",
        wholeBlood: "الدم الكامل",
        redCells: "كريات الدم الحمراء",
        plasma: "البلازما",
        platelets: "الصفائح الدموية"
    }
};

let irLanguage =
    localStorage.getItem("language") === "en" ? "en" : "ar";

// Match the existing Blood Inventory demo account
let irBankId = null;
let irUser = null;
let irReady = false;
let irUpdating = false;

let irRequests = [];
let irInventory = [];

const irGet = id => document.getElementById(id);

function irT(key) {
    return irText[irLanguage][key] || key;
}



async function irLoadData() {

    if (!BB_AUTH.getToken()) {
        window.location.replace("../index.html");
        return;
    }

    try {

        irUser = await BB_AUTH.me();

        if (irUser.role !== "blood_bank") {
            BB_AUTH.logout();
            window.location.replace("../index.html");
            return;
        }

        irBankId = irUser.institution_id;

        const results = await Promise.all([
            BB_API.request("/api/requests"),
            BB_API.request("/api/inventory?institution_id=" + irBankId)
        ]);

        irRequests = results[0];
        irInventory = results[1];

        irReady = true;

        document.querySelector(".ir-demo").hidden = true;

    } catch (error) {

        irReady = false;

        if (error.status === 401 || error.status === 403) {
            BB_AUTH.logout();
            window.location.replace("../index.html");
        }

        throw error;
    }
}

function irFindInventory(request) {

    return irInventory.find(item =>
        String(item.inventory_id) === String(request.inventory_id)
        && Number(item.institution_id) === irBankId
    );
}

function irHospitalName(request) {
    return request.hospital_name || "-";
}

function irComponent(value) {

    const components = {
        "Whole Blood": "wholeBlood",
        "Red Cells": "redCells",
        "RBC": "redCells",
        "Plasma": "plasma",
        "Platelets": "platelets"
    };

    return components[value]
        ? irT(components[value])
        : value || "—";
}

function irMessage(key, type = "success") {

    const message = irGet("message");

    message.textContent = irT(key);
    message.className = "ir-message " + type;
}

function irStatistics() {

    irGet("totalCount").textContent = irRequests.length;

    irGet("pendingCount").textContent =
        irRequests.filter(r => r.status === "Pending").length;

    irGet("acceptedCount").textContent =
        irRequests.filter(r => r.status === "Accepted").length;

    irGet("completedCount").textContent =
        irRequests.filter(r => r.status === "Completed").length;
}

function irCell(row, value) {

    const cell = document.createElement("td");

    cell.textContent = value ?? "—";

    row.appendChild(cell);

    return cell;
}

function irBadge(row, value) {

    const cell = document.createElement("td");

    const badge = document.createElement("span");

    const key = String(value || "").toLowerCase();

    badge.className = "ir-badge " + key;

    badge.textContent = irT(key);

    cell.appendChild(badge);
    row.appendChild(cell);
}

function irActionButton(container, request, action) {

    const button = document.createElement("button");

    button.type = "button";

    button.className = "ir-action " + action;

    button.textContent = irT(action);

    button.addEventListener("click", () => {
        irUpdateRequest(request.request_id, action);
    });

    container.appendChild(button);
}

function irRender() {
    if (!irReady) return;

    irStatistics();

    const search =
        irGet("searchInput").value.trim().toLowerCase();

    const status = irGet("statusFilter").value;

    const priority = irGet("priorityFilter").value;

    const filtered = irRequests.filter(request => {

        const item = irFindInventory(request);

        const searchable = [
            request.request_id,
            irHospitalName(request),
            item?.blood_group,
            request.blood_group
        ].join(" ").toLowerCase();

        return searchable.includes(search)
            && (!status || request.status === status)
            && (!priority || request.priority === priority);
    });

    filtered.sort((a, b) =>
        new Date(b.created_at) - new Date(a.created_at)
    );

    irGet("resultCount").textContent =
        irT("results") + ": " + filtered.length;

    const body = irGet("requestRows");

    body.replaceChildren();

    if (!filtered.length) {

        const row = document.createElement("tr");

        const cell = irCell(row, irT("empty"));

        cell.colSpan = 9;

        cell.className = "ir-empty";

        body.appendChild(row);

        return;
    }

    filtered.forEach(request => {

        const item = irFindInventory(request);

        const row = document.createElement("tr");

        irCell(row, "#" + request.request_id);

        irCell(row, irHospitalName(request));

        irCell(row,
            item?.blood_group || request.blood_group || "—"
        );

        irCell(row,
            irComponent(
                item?.blood_component || request.blood_component
            )
        );

        irCell(row, request.requested_quantity);

        irBadge(row, request.priority);

        irBadge(row, request.status);

        const date = new Date(request.created_at);

        irCell(row,
            Number.isNaN(date.getTime())
                ? "—"
                : date.toLocaleDateString("en-GB")
        );

        const actionCell = document.createElement("td");

        const actions = document.createElement("div");

        actions.className = "ir-actions";

        if (request.status === "Pending") {

            irActionButton(actions, request, "accept");
            irActionButton(actions, request, "reject");

        } else if (request.status === "Accepted") {

            irActionButton(actions, request, "complete");
            irActionButton(actions, request, "cancel");

        } else {

            actions.textContent = "—";
        }

        actionCell.appendChild(actions);

        row.appendChild(actionCell);

        body.appendChild(row);
    });
}

async function irUpdateRequest(id, action) {

    if (!irReady || irUpdating) return;

    const transitions = {
        accept: "Accepted",
        reject: "Rejected",
        complete: "Completed",
        cancel: "Cancelled"
    };

    const status = transitions[action];

    if (!status) return;

    if (!window.confirm(irT("confirm"))) return;

    irUpdating = true;

    try {

        await BB_API.request(
            "/api/requests/" + id + "/status",
            {
                method: "PATCH",
                body: { status: status }
            }
        );

        await irLoadData();

        irRender();

        irMessage("success");

    } catch (error) {

        irMessage("error", "error");

        console.error(error);

    } finally {

        irUpdating = false;
    }
}

function irApplyLanguage() {

    document.documentElement.lang = irLanguage;

    document.documentElement.dir =
        irLanguage === "ar" ? "rtl" : "ltr";

    localStorage.setItem("language", irLanguage);

    document.querySelectorAll("[data-t]").forEach(element => {

        element.textContent = irT(element.dataset.t);
    });

    irGet("languageBtn").textContent =
        irLanguage === "ar" ? "English" : "العربية";

    irGet("bankName").textContent = irUser?.institution_name || "-";

    irGet("searchInput").placeholder = irT("placeholder");

    irGet("message").textContent = "";
    irGet("message").className = "";

    irRender();
}

document.addEventListener("DOMContentLoaded", async () => {

    try {

        await irLoadData();

        irApplyLanguage();

    } catch (error) {

        console.error(error);

        irMessage("error", "error");
    }

    irGet("languageBtn").addEventListener("click", () => {

        irLanguage = irLanguage === "ar" ? "en" : "ar";

        irApplyLanguage();
    });

    irGet("searchInput").addEventListener("input", irRender);

    irGet("statusFilter").addEventListener("change", irRender);

    irGet("priorityFilter").addEventListener("change", irRender);

    irGet("resetBtn").addEventListener("click", () => {

        irGet("searchInput").value = "";

        irGet("statusFilter").value = "";

        irGet("priorityFilter").value = "";

        irRender();
    });

    irGet("refreshBtn").addEventListener("click", async () => {

        try {

            await irLoadData();

            irRender();

            const button = irGet("refreshBtn");

            button.textContent = "✓ " + irT("refreshed");

            button.disabled = true;

            setTimeout(() => {

                button.textContent = irT("refresh");

                button.disabled = false;

            }, 800);

        } catch (error) {

            console.error(error);

            irMessage("error", "error");
        }
    });

    irGet("openMenu").addEventListener("click", () => {

        irGet("sidebar").classList.add("open");
    });

    irGet("closeMenu").addEventListener("click", () => {

        irGet("sidebar").classList.remove("open");
    });

    document.addEventListener("click", event => {

        if (
            !irGet("sidebar").contains(event.target) &&
            !irGet("openMenu").contains(event.target)
        ) {
            irGet("sidebar").classList.remove("open");
        }
    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            irGet("sidebar").classList.remove("open");
        }
    });
});

window.addEventListener("pageshow", async event => {

    if (event.persisted) {

        irLanguage =
            localStorage.getItem("language") === "en" ? "en" : "ar";

        try {

            await irLoadData();

            irApplyLanguage();

        } catch (error) {

            console.error(error);

            irMessage("error", "error");
        }
    }
});
