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
        demo: "Demo version - Backend not connected yet",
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
        demo: "نسخة تجريبية - لم يتم الربط بالخادم بعد",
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
const irBankId = 11;

let irRequests = [];
let irInventory = [];

const irGet = id => document.getElementById(id);

function irT(key) {
    return irText[irLanguage][key] || key;
}

function irRead(key, fallback = []) {

    const saved = sessionStorage.getItem(key);

    if (saved === null) {
        return JSON.parse(JSON.stringify(fallback));
    }

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
        throw new Error("Invalid storage data");
    }

    return parsed;
}

function irLoadData() {

    const initialInventory =
        typeof searchInventory !== "undefined"
            ? searchInventory
            : [];

    irInventory = irRead("demoInventory", initialInventory);

    irRequests = irRead("demoRequests").filter(request =>
        Number(request.blood_bank_id) === irBankId
    );
}

function irFindInventory(request) {

    return irInventory.find(item =>
        String(item.inventory_id) === String(request.inventory_id)
        && Number(item.institution_id) === irBankId
    );
}

function irHospitalName(request) {

    return irLanguage === "ar"
        ? request.hospital_ar || "مستشفى تجريبي " + request.hospital_id
        : request.hospital_en || request.hospital_name ||
          "Demo Hospital " + request.hospital_id;
}

function irComponent(value) {

    const components = {
        "Whole Blood": "wholeBlood",
        "Red Blood Cells": "redCells",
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

function irUpdateRequest(id, action) {

    try {

        irLoadData();

        const allRequests = irRead("demoRequests");

        const request = allRequests.find(r =>
            String(r.request_id) === String(id)
            && Number(r.blood_bank_id) === irBankId
        );

        if (!request) {
            irMessage("invalid", "error");
            return;
        }

        const transitions = {
            accept: ["Pending", "Accepted"],
            reject: ["Pending", "Rejected"],
            complete: ["Accepted", "Completed"],
            cancel: ["Accepted", "Cancelled"]
        };

        const transition = transitions[action];

        if (!transition || request.status !== transition[0]) {
            irMessage("invalid", "error");
            return;
        }

        const item = irFindInventory(request);

        const quantity = Number(request.requested_quantity);

        if (!Number.isInteger(quantity) || quantity <= 0) {
            irMessage("invalid", "error");
            return;
        }

        if (action !== "reject" && !item) {
            irMessage("missing", "error");
            return;
        }

        if (action !== "reject") {

            const total = Number(item.total_quantity);

            const reserved = Number(item.reserved_quantity);

            if (
                !Number.isInteger(total) ||
                !Number.isInteger(reserved) ||
                reserved < 0 ||
                total < reserved
            ) {
                irMessage("invalid", "error");
                return;
            }

            if (action === "accept") {

                if (total - reserved < quantity) {
                    irMessage("insufficient", "error");
                    return;
                }

                item.reserved_quantity = reserved + quantity;

            } else {

                if (reserved < quantity) {
                    irMessage("invalid", "error");
                    return;
                }

                item.reserved_quantity = reserved - quantity;

                if (action === "complete") {
                    item.total_quantity = total - quantity;
                }
            }
        }

        if (!window.confirm(irT("confirm"))) {
            irLoadData();
            return;
        }

        request.status = transition[1];

        request.updated_at = new Date().toISOString();

        if (item && action !== "reject") {
            item.last_updated = request.updated_at;
        }

        const previousInventory =
            sessionStorage.getItem("demoInventory");

        const previousRequests =
            sessionStorage.getItem("demoRequests");

        try {

            sessionStorage.setItem(
                "demoInventory",
                JSON.stringify(irInventory)
            );

            sessionStorage.setItem(
                "demoRequests",
                JSON.stringify(allRequests)
            );

        } catch (storageError) {

            if (previousInventory === null) {
                sessionStorage.removeItem("demoInventory");
            } else {
                sessionStorage.setItem(
                    "demoInventory", previousInventory
                );
            }

            if (previousRequests === null) {
                sessionStorage.removeItem("demoRequests");
            } else {
                sessionStorage.setItem(
                    "demoRequests", previousRequests
                );
            }

            throw storageError;
        }

        irLoadData();

        irRender();

        irMessage("success");

    } catch (error) {

        console.error(error);

        irMessage("error", "error");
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

    irGet("bankName").textContent =
        irLanguage === "ar"
            ? "بنك الدم التجريبي 1"
            : "Demo Blood Bank 1";

    irGet("searchInput").placeholder = irT("placeholder");

    irGet("message").textContent = "";
    irGet("message").className = "";

    irRender();
}

document.addEventListener("DOMContentLoaded", () => {

    try {

        irLoadData();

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

    irGet("refreshBtn").addEventListener("click", () => {

        try {

            irLoadData();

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

window.addEventListener("pageshow", event => {

    if (event.persisted) {

        irLanguage =
            localStorage.getItem("language") === "en" ? "en" : "ar";

        try {

            irLoadData();

            irApplyLanguage();

        } catch (error) {

            console.error(error);

            irMessage("error", "error");
        }
    }
});