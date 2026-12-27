
const inventoryText = {

    en: {
        portal: "Blood Bank Portal",
        dashboard: "Dashboard",
        inventory: "Blood Inventory",
        incoming: "Incoming Requests",
        back: "Back to Sign In",
        staff: "Blood Bank Staff",
        title: "Blood Inventory",
        subtitle: "Manage blood stock and available quantities",
        add: "+ Add Inventory",
        edit: "Edit",
        delete: "Delete",
        editTitle: "Edit Inventory",
        demo: "Demo version - Backend not connected yet",
        total: "Total Blood Units",
        available: "Available Units",
        reserved: "Reserved Units",
        low: "Low Stock Items",
        filters: "Search and Filters",
        search: "Search",
        group: "Blood Group",
        component: "Component",
        status: "Stock Status",
        reset: "Reset",
        list: "Inventory List",
        totalShort: "Total",
        reservedShort: "Reserved",
        availableShort: "Available",
        minimum: "Minimum Stock",
        actions: "Actions",
        save: "Save Inventory",
        cancel: "Cancel",
        allGroups: "All Blood Groups",
        allStatuses: "All Statuses",
        good: "In Stock",
        lowStock: "Low Stock",
        out: "Out of Stock",
        results: "Results",
        empty: "No inventory items found",
        placeholder: "Blood group or component",
        saved: "Inventory saved successfully.",
        deleted: "Inventory deleted successfully.",
        confirmDelete: "Delete this inventory item?",
        invalid: "Enter valid quantities. Total cannot be less than reserved.",
        duplicate: "This blood group and component already exist.",
        protected: "Cannot delete inventory with reserved units or linked requests.",
        storageError: "Unable to save inventory data.",
        coming: "This page is not available yet.",
        whole: "Whole Blood",
        rbc: "Red Blood Cells",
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
        title: "إدارة مخزون الدم",
        subtitle: "إدارة مخزون الدم والكميات المتاحة",
        add: "+ إضافة مخزون",
        edit: "تعديل",
        delete: "حذف",
        editTitle: "تعديل المخزون",
        demo: "نسخة تجريبية - لم يتم الربط بالخادم بعد",
        total: "إجمالي وحدات الدم",
        available: "الوحدات المتاحة",
        reserved: "الوحدات المحجوزة",
        low: "عناصر المخزون المنخفض",
        filters: "خيارات البحث والتصفية",
        search: "البحث",
        group: "فصيلة الدم",
        component: "مكون الدم",
        status: "حالة المخزون",
        reset: "إعادة ضبط",
        list: "قائمة المخزون",
        totalShort: "الإجمالي",
        reservedShort: "المحجوز",
        availableShort: "المتاح",
        minimum: "الحد الأدنى",
        actions: "الإجراءات",
        save: "حفظ المخزون",
        cancel: "إلغاء",
        allGroups: "جميع الفصائل",
        allStatuses: "جميع الحالات",
        good: "متوفر",
        lowStock: "مخزون منخفض",
        out: "غير متوفر",
        results: "عدد النتائج",
        empty: "لا توجد عناصر مخزون",
        placeholder: "فصيلة الدم أو المكون",
        saved: "تم حفظ المخزون بنجاح.",
        deleted: "تم حذف عنصر المخزون بنجاح.",
        confirmDelete: "هل تريد حذف عنصر المخزون؟",
        invalid: "أدخل كميات صحيحة. الإجمالي لا يمكن أن يقل عن المحجوز.",
        duplicate: "فصيلة الدم والمكون موجودان مسبقاً.",
        protected: "لا يمكن حذف مخزون يحتوي على وحدات محجوزة أو طلبات مرتبطة.",
        storageError: "تعذر حفظ بيانات المخزون.",
        coming: "هذه الصفحة غير متاحة بعد.",
        whole: "الدم الكامل",
        rbc: "كريات الدم الحمراء",
        plasma: "البلازما",
        platelets: "الصفائح الدموية"
    }
};

const bankId = 11;

const inventoryStorageKey = "demoInventory";

const bloodGroups = [
    "A+", "A-", "B+", "B-",
    "AB+", "AB-", "O+", "O-"
];

const bloodComponents = {
    "Whole Blood": "whole",
    "Red Blood Cells": "rbc",
    "Plasma": "plasma",
    "Platelets": "platelets"
};

let inventoryLanguage = localStorage.getItem("language") === "en" ? "en" : "ar";

let inventoryData = [];

const $ = id => document.getElementById(id);

function t(key) {
    return inventoryText[inventoryLanguage][key] || key;
}

function loadInventory() {

    try {

        const saved = sessionStorage.getItem(inventoryStorageKey);

        if (saved) {

            const parsed = JSON.parse(saved);

            if (Array.isArray(parsed)) {
                inventoryData = parsed;
                return;
            }
        }

    } catch (error) {
        console.error(error);
    }

    inventoryData = searchInventory.map(item => ({ ...item }));
}

function saveInventory(nextData) {

    try {

        sessionStorage.setItem(
            inventoryStorageKey,
            JSON.stringify(nextData)
        );

        inventoryData = nextData;

        return true;

    } catch (error) {

        showMessage(t("storageError"), true);

        return false;
    }
}

function bankInventory() {

    return inventoryData.filter(item =>
        Number(item.institution_id) === bankId
    );
}

function available(item) {

    return Number(item.total_quantity) -
           Number(item.reserved_quantity);
}

function stockStatus(item) {

    if (available(item) <= 0) {
        return "out";
    }

    if (available(item) < Number(item.minimum_stock)) {
        return "lowStock";
    }

    return "good";
}

function componentName(component) {

    return t(bloodComponents[component] || component);
}

function renderStats() {

    const items = bankInventory();

    $("totalUnits").textContent = items.reduce(
        (sum, item) => sum + Number(item.total_quantity), 0
    );

    $("reservedUnits").textContent = items.reduce(
        (sum, item) => sum + Number(item.reserved_quantity), 0
    );

    $("availableUnits").textContent = items.reduce(
        (sum, item) => sum + available(item), 0
    );

    $("lowItems").textContent = items.filter(
        item => stockStatus(item) !== "good"
    ).length;
}

function setOptions(select, options) {

    const previous = select.value;

    select.replaceChildren();

    options.forEach(([value, label]) => {

        const option = document.createElement("option");

        option.value = value;
        option.textContent = label;

        select.appendChild(option);
    });

    if (options.some(option => option[0] === previous)) {
        select.value = previous;
    }
}

function renderFilters() {

    setOptions($("groupFilter"), [
        ["", t("allGroups")],
        ...bloodGroups.map(group => [group, group])
    ]);

    setOptions($("statusFilter"), [
        ["", t("allStatuses")],
        ["good", t("good")],
        ["lowStock", t("lowStock")],
        ["out", t("out")]
    ]);

    setOptions($("bloodGroup"),
        bloodGroups.map(group => [group, group])
    );

    setOptions($("bloodComponent"),
        Object.keys(bloodComponents).map(component =>
            [component, componentName(component)]
        )
    );
}

function addCell(row, value, className = "") {

    const cell = document.createElement("td");

    cell.textContent = value;
    cell.className = className;

    row.appendChild(cell);

    return cell;
}

function renderInventory() {

    const query = $("searchInput").value.trim().toLowerCase();

    const group = $("groupFilter").value;

    const status = $("statusFilter").value;

    const items = bankInventory().filter(item => {

        const searchable = [
            item.inventory_id,
            item.blood_group,
            item.blood_component,
            componentName(item.blood_component)
        ].join(" ").toLowerCase();

        return searchable.includes(query) &&
            (!group || item.blood_group === group) &&
            (!status || stockStatus(item) === status);
    });

    const body = $("inventoryBody");

    body.replaceChildren();

    $("resultCount").textContent =
        `${t("results")}: ${items.length}`;

    if (items.length === 0) {

        const row = document.createElement("tr");

        const cell = addCell(row, t("empty"));

        cell.colSpan = 9;

        body.appendChild(row);

        return;
    }

    items.forEach(item => {

        const row = document.createElement("tr");

        addCell(row, "#" + item.inventory_id);
        addCell(row, item.blood_group, "group");
        addCell(row, componentName(item.blood_component));
        addCell(row, item.total_quantity);
        addCell(row, item.reserved_quantity);
        addCell(row, available(item));
        addCell(row, item.minimum_stock);

        const statusCell = addCell(row, "");

        const badge = document.createElement("span");

        const status = stockStatus(item);

        badge.className = "stock-badge " + (
            status === "good" ? "stock-good" :
            status === "lowStock" ? "stock-low" :
            "stock-out"
        );

        badge.textContent = t(status);

        statusCell.appendChild(badge);

        const actionCell = addCell(row, "");

        const actions = document.createElement("div");

        actions.className = "row-actions";

        const editButton = document.createElement("button");

        editButton.textContent = t("edit");

        editButton.addEventListener("click", () =>
            openEdit(item.inventory_id)
        );

        const deleteButton = document.createElement("button");

        deleteButton.textContent = t("delete");

        deleteButton.addEventListener("click", () =>
            deleteInventory(item.inventory_id)
        );

        actions.append(editButton, deleteButton);

        actionCell.appendChild(actions);

        body.appendChild(row);
    });
}

function renderAll() {

    renderStats();

    renderInventory();
}

function showMessage(message, error = false) {

    $("inventoryMessage").textContent = message;

    $("inventoryMessage").className =
        error ? "error" : "";
}

function openAdd() {

    $("inventoryForm").reset();

    $("editId").value = "";

    $("reservedQuantity").value = 0;

    $("minimumStock").value = 10;

    $("dialogTitle").textContent = t("add");

    $("formError").textContent = "";

    $("inventoryDialog").showModal();
}

function openEdit(id) {

    const item = bankInventory().find(item =>
        String(item.inventory_id) === String(id)
    );

    if (!item) return;

    $("editId").value = item.inventory_id;
    $("bloodGroup").value = item.blood_group;
    $("bloodComponent").value = item.blood_component;
    $("totalQuantity").value = item.total_quantity;
    $("reservedQuantity").value = item.reserved_quantity;
    $("minimumStock").value = item.minimum_stock;

    $("dialogTitle").textContent = t("editTitle");

    $("formError").textContent = "";

    $("inventoryDialog").showModal();
}

function submitInventory(event) {

    event.preventDefault();

    const id = $("editId").value;

    const existing = bankInventory().find(item =>
        String(item.inventory_id) === id
    );

    const group = $("bloodGroup").value;

    const component = $("bloodComponent").value;

    const total = Number($("totalQuantity").value);

    const reserved = existing
        ? Number(existing.reserved_quantity)
        : 0;

    const minimum = Number($("minimumStock").value);

    if (
        !Number.isInteger(total) ||
        !Number.isInteger(minimum) ||
        total < reserved ||
        minimum < 0
    ) {

        $("formError").textContent = t("invalid");

        return;
    }

    const duplicate = bankInventory().some(item =>
        String(item.inventory_id) !== id &&
        item.blood_group === group &&
        item.blood_component === component
    );

    if (duplicate) {

        $("formError").textContent = t("duplicate");

        return;
    }

    if (existing &&
        (reserved > 0 || hasLinkedRequests(id)) &&
        (existing.blood_group !== group ||
         existing.blood_component !== component)) {

        $("formError").textContent = t("protected");

        return;
    }

    const item = {

        ...(existing || {}),

        inventory_id: existing
            ? existing.inventory_id
            : Date.now(),

        institution_id: bankId,

        bank_en: "Demo Blood Bank 1",

        bank_ar: "بنك الدم التجريبي 1",

        location: "Gaza",

        blood_group: group,

        blood_component: component,

        total_quantity: total,

        reserved_quantity: reserved,

        minimum_stock: minimum,

        last_updated: new Date().toISOString()
    };

    const nextData = existing

        ? inventoryData.map(old =>
            String(old.inventory_id) === id &&
            Number(old.institution_id) === bankId
                ? item
                : old
        )

        : [...inventoryData, item];

    if (!saveInventory(nextData)) return;

    $("inventoryDialog").close();

    showMessage(t("saved"));

    renderAll();
}

function hasLinkedRequests(id) {

    try {

        const requests = JSON.parse(
            sessionStorage.getItem("demoRequests") || "[]"
        );

        return requests.some(request =>
            String(request.inventory_id) === String(id)
        );

    } catch (error) {

        return true;
    }
}

function deleteInventory(id) {

    const item = bankInventory().find(item =>
        String(item.inventory_id) === String(id)
    );

    if (!item) return;

    if (
        Number(item.reserved_quantity) > 0 ||
        hasLinkedRequests(id)
    ) {

        showMessage(t("protected"), true);

        return;
    }

    if (!window.confirm(t("confirmDelete"))) return;

    const nextData = inventoryData.filter(item =>
        !(
            String(item.inventory_id) === String(id) &&
            Number(item.institution_id) === bankId
        )
    );

    if (!saveInventory(nextData)) return;

    showMessage(t("deleted"));

    renderAll();
}

function applyLanguage() {
    localStorage.setItem("language", inventoryLanguage);

    document.documentElement.lang = inventoryLanguage;

    document.documentElement.dir =
        inventoryLanguage === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-t]").forEach(element => {

        element.textContent = t(element.dataset.t);
    });

    $("languageBtn").textContent =
        inventoryLanguage === "ar" ? "English" : "العربية";

    $("bankName").textContent =
        inventoryLanguage === "ar"
            ? "بنك الدم التجريبي 1"
            : "Demo Blood Bank 1";

    $("searchInput").placeholder = t("placeholder");

    $("inventoryMessage").textContent = "";

    renderFilters();

    renderAll();
}

document.addEventListener("DOMContentLoaded", () => {

    loadInventory();

    applyLanguage();

    $("addBtn").addEventListener("click", openAdd);

    $("inventoryForm").addEventListener(
        "submit", submitInventory
    );

    $("cancelBtn").addEventListener("click", () =>
        $("inventoryDialog").close()
    );

    $("closeDialog").addEventListener("click", () =>
        $("inventoryDialog").close()
    );

    $("searchInput").addEventListener(
        "input", renderInventory
    );

    $("groupFilter").addEventListener(
        "change", renderInventory
    );

    $("statusFilter").addEventListener(
        "change", renderInventory
    );

    $("resetBtn").addEventListener("click", () => {

        $("searchInput").value = "";
        $("groupFilter").value = "";
        $("statusFilter").value = "";

        renderInventory();
    });

    $("languageBtn").addEventListener("click", () => {

        inventoryLanguage =
            inventoryLanguage === "ar" ? "en" : "ar";

        applyLanguage();
    });

    $("openMenu").addEventListener("click", () =>
        $("sidebar").classList.toggle("open")
    );

    $("closeMenu").addEventListener("click", () =>
        $("sidebar").classList.remove("open")
    );

    document.addEventListener("click", event => {

        if (
            !$("sidebar").contains(event.target) &&
            !$("openMenu").contains(event.target)
        ) {
            $("sidebar").classList.remove("open");
        }
    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            $("sidebar").classList.remove("open");
        }
    });

    

});


