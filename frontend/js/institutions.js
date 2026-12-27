// ======================================
// 1. Translations
// ======================================

const institutionText = {

    en: {
        portal: "Admin Portal",
        dashboard: "Dashboard",
        institutions: "Institutions",
        users: "Users",
        back: "Back to Sign In",
        admin: "System Administrator",
        title: "Institutions Management",
        subtitle: "Manage hospitals and blood banks",
        add: "+ Add Institution",
        addTitle: "Add Institution",
        editTitle: "Edit Institution",
        demo: "Loading server data...",
        total: "Total Institutions",
        hospitals: "Hospitals",
        banks: "Blood Banks",
        active: "Active Institutions",
        inactive: "Inactive Institutions",
        filters: "Search and Filters",
        search: "Search",
        searchPlaceholder: "Name, ID or location",
        type: "Institution Type",
        allTypes: "All Types",
        hospital: "hospital",
        bank: "Blood Bank",
        status: "Status",
        allStatuses: "All Statuses",
        activeStatus: "Active",
        inactiveStatus: "Inactive",
        reset: "Reset",
        list: "Institutions List",
        name: "Institution Name",
        nameEn: "Institution Name",
        nameAr: "Arabic Name",
        location: "Location",
        phone: "Phone",
        actions: "Actions",
        edit: "Edit",
        enable: "Activate",
        disable: "Deactivate",
        cancel: "Cancel",
        save: "Save Institution",
        results: "Results",
        empty: "No institutions found",
        added: "Institution added successfully",
        updated: "Institution updated successfully",
        activated: "Institution activated successfully",
        deactivated: "Institution deactivated successfully",
        confirmEnable: "Activate this institution?",
        confirmDisable: "Deactivate this institution?",
        duplicate: "An institution with this name already exists",
        required: "Please complete the required fields",
        storageError: "Unable to save institution data",
        linked: "Institution type cannot be changed after creation",
        usersComing: "Users Management is not available yet"
    },

    ar: {
        portal: "بوابة الإدارة",
        dashboard: "لوحة التحكم",
        institutions: "المؤسسات",
        users: "المستخدمون",
        back: "العودة لتسجيل الدخول",
        admin: "مسؤول النظام",
        title: "إدارة المؤسسات",
        subtitle: "إدارة المستشفيات وبنوك الدم",
        add: "+ إضافة مؤسسة",
        addTitle: "إضافة مؤسسة",
        editTitle: "تعديل المؤسسة",
        demo: "جاري تحميل بيانات الخادم...",
        total: "إجمالي المؤسسات",
        hospitals: "المستشفيات",
        banks: "بنوك الدم",
        active: "المؤسسات النشطة",
        inactive: "المؤسسات غير النشطة",
        filters: "البحث والتصفية",
        search: "البحث",
        searchPlaceholder: "الاسم أو الرقم أو الموقع",
        type: "نوع المؤسسة",
        allTypes: "جميع الأنواع",
        hospital: "مستشفى",
        bank: "بنك دم",
        status: "الحالة",
        allStatuses: "جميع الحالات",
        activeStatus: "نشطة",
        inactiveStatus: "غير نشطة",
        reset: "إعادة تعيين",
        list: "قائمة المؤسسات",
        name: "اسم المؤسسة",
        nameEn: "اسم المؤسسة",
        nameAr: "الاسم بالعربية",
        location: "الموقع",
        phone: "رقم الهاتف",
        actions: "الإجراءات",
        edit: "تعديل",
        enable: "تفعيل",
        disable: "تعطيل",
        cancel: "إلغاء",
        save: "حفظ المؤسسة",
        results: "النتائج",
        empty: "لا توجد مؤسسات",
        added: "تمت إضافة المؤسسة بنجاح",
        updated: "تم تعديل المؤسسة بنجاح",
        activated: "تم تفعيل المؤسسة بنجاح",
        deactivated: "تم تعطيل المؤسسة بنجاح",
        confirmEnable: "هل تريد تفعيل هذه المؤسسة؟",
        confirmDisable: "هل تريد تعطيل هذه المؤسسة؟",
        duplicate: "توجد مؤسسة بهذا الاسم مسبقًا",
        required: "يرجى تعبئة الحقول المطلوبة",
        storageError: "تعذر حفظ بيانات المؤسسة",
        linked: "لا يمكن تغيير نوع المؤسسة بعد إنشائها",
        usersComing: "واجهة إدارة المستخدمين غير متاحة بعد"
    }

};


// ======================================
// 2. Shared Settings
// ======================================

let institutionsReady = false;

let institutionLanguage =
    localStorage.getItem("language") === "en" ? "en" : "ar";

let institutions = [];

const el = id => document.getElementById(id);

function tr(key) {

    return institutionText[institutionLanguage][key] || key;

}


// ======================================
// 3. Default Demo Institutions
// ======================================




// ======================================
// 4. Storage
// ======================================

async function loadInstitutions() {

    if (!BB_AUTH.getToken()) {
        window.location.replace("../index.html");
        return false;
    }

    try {

        const user = await BB_AUTH.me();

        if (user.role !== "admin") {
            BB_AUTH.logout();
            window.location.replace("../index.html");
            return false;
        }

        institutions = await BB_API.request("/api/institutions");

        institutionsReady = true;

        document.querySelector(".demo-banner").hidden = true;

        applyLanguage();

        return true;

    } catch (error) {

        institutionsReady = false;

        if (error.status === 401 || error.status === 403) {
            BB_AUTH.logout();
            window.location.replace("../index.html");
        }

        showMessage("storageError", "error");

        return false;
    }
}





// ======================================
// 5. Helper Functions
// ======================================

function isActive(item) {

    return item.is_active === true ||
           item.is_active === 1 ||
           item.is_active === "true" ||
           item.is_active === "1";

}


function institutionName(item) {

    if (institutionLanguage === "ar") {

        return item.name_ar || item.name;

    }

    return item.name;

}


function translateLocation(location) {

    const locations = {

        "Gaza": "غزة",
        "Khan Younis": "خان يونس",
        "Deir Al-Balah": "دير البلح",
        "North Gaza": "شمال غزة",
        "Rafah": "رفح"

    };

    return institutionLanguage === "ar"
        ? locations[location] || location
        : location;

}


function showMessage(key, type = "success") {

    const message = el("message");

    message.textContent = tr(key);
    message.className = type;
    message.hidden = false;

}


function showFormError(key) {

    el("formError").textContent = tr(key);
    el("formError").hidden = false;

}


// ======================================
// 6. Statistics
// ======================================

function renderStatistics() {

    el("totalCount").textContent = institutions.length;

    el("hospitalCount").textContent =
        institutions.filter(item =>
            item.institution_type === "hospital"
        ).length;

    el("bankCount").textContent =
        institutions.filter(item =>
            item.institution_type === "blood_bank"
        ).length;

    el("activeCount").textContent =
        institutions.filter(isActive).length;

    el("inactiveCount").textContent =
        institutions.filter(item => !isActive(item)).length;

}


// ======================================
// 7. Filters
// ======================================

function getFilteredInstitutions() {

    const search =
        el("searchInput").value.trim().toLowerCase();

    const type = el("typeFilter").value;

    const status = el("statusFilter").value;

    return institutions.filter(item => {

        const searchable = [

            item.institution_id,
            item.name,
            item.name_ar,
            item.location,
            translateLocation(item.location),
            item.phone

        ].join(" ").toLowerCase();

        const matchesSearch =
            !search || searchable.includes(search);

        const matchesType =
            !type || item.institution_type === type;

        const matchesStatus =
            !status ||
            (status === "active" && isActive(item)) ||
            (status === "inactive" && !isActive(item));

        return matchesSearch &&
               matchesType &&
               matchesStatus;

    });

}


// ======================================
// 8. Render Table
// ======================================

function addCell(row, value) {

    const cell = document.createElement("td");

    cell.textContent = value ?? "—";

    row.appendChild(cell);

    return cell;

}


function renderInstitutions() {
    if (!institutionsReady) return;

    const records = getFilteredInstitutions();

    const tbody = el("institutionRows");

    tbody.replaceChildren();

    el("resultCount").textContent =
        `${tr("results")}: ${records.length}`;

    if (records.length === 0) {

        const row = document.createElement("tr");

        const cell = addCell(row, tr("empty"));

        cell.colSpan = 7;
        cell.className = "empty-row";

        tbody.appendChild(row);

        return;

    }

    records.forEach(item => {

        const row = document.createElement("tr");

        addCell(row, `#${item.institution_id}`);

        addCell(row, institutionName(item));

        addCell(
            row,
            tr(item.institution_type === "hospital"
                ? "hospital" : "bank")
        );

        addCell(row, translateLocation(item.location));

        addCell(row, item.phone || "—");

        // Status

        const statusCell = addCell(row, "");

        const badge = document.createElement("span");

        badge.className =
            `badge ${isActive(item) ? "active" : "inactive"}`;

        badge.textContent =
            tr(isActive(item) ? "activeStatus" : "inactiveStatus");

        statusCell.appendChild(badge);

        // Actions

        const actionCell = addCell(row, "");

        const actions = document.createElement("div");

        actions.className = "action-buttons";

        const editButton = document.createElement("button");

        editButton.className = "action-btn";

        editButton.textContent = tr("edit");

        editButton.addEventListener("click", () => {

            openEditDialog(item.institution_id);

        });

        const toggleButton = document.createElement("button");

        toggleButton.className =
            `action-btn ${isActive(item) ? "" : "enable"}`;

        toggleButton.textContent =
            tr(isActive(item) ? "disable" : "enable");

        toggleButton.addEventListener("click", () => {

            toggleInstitution(item.institution_id);

        });

        actions.append(editButton, toggleButton);

        actionCell.appendChild(actions);

        tbody.appendChild(row);

    });

}


function renderPage() {
    if (!institutionsReady) return;

    renderStatistics();

    renderInstitutions();

}


// ======================================
// 9. Add Institution
// ======================================

function openAddDialog() {
    if (!institutionsReady) return;

    el("institutionForm").reset();

    el("institutionId").value = "";

    el("institutionType").disabled = false;

    el("dialogTitle").textContent = tr("addTitle");

    el("formError").hidden = true;

    el("institutionDialog").showModal();

}


// ======================================
// 10. Edit Institution
// ======================================

function openEditDialog(id) {
    if (!institutionsReady) return;

    const item = institutions.find(record =>

        String(record.institution_id) === String(id)

    );

    if (!item) return;

    el("institutionId").value = item.institution_id;

    el("nameEn").value = item.name || "";

    

    el("institutionType").value = item.institution_type;

    // Keep institution type unchanged after creation.

    el("institutionType").disabled = true;

    el("institutionLocation").value = item.location || "";

    el("institutionPhone").value = item.phone || "";

    el("institutionStatus").value =
        isActive(item) ? "active" : "inactive";

    el("dialogTitle").textContent = tr("editTitle");

    el("formError").hidden = true;

    el("institutionDialog").showModal();

}


// ======================================
// 11. Save Institution
// ======================================

async function handleInstitutionSubmit(event) {

    event.preventDefault();

    if (!institutionsReady) return;

    const id = el("institutionId").value;

    const body = {
        name: el("nameEn").value.trim(),
        institution_type: el("institutionType").value,
        location: el("institutionLocation").value.trim(),
        phone: el("institutionPhone").value.trim() || null,
        is_active: el("institutionStatus").value === "active"
    };

    if (!body.name || !body.location) {
        showFormError("required");
        return;
    }

    const existing = institutions.find(item =>
        String(item.institution_id) === id
    );

    if (existing && isActive(existing) !== body.is_active) {
        if (!confirm(tr(body.is_active ? "confirmEnable" : "confirmDisable"))) return;
    }

    const button = el("institutionForm").querySelector('button[type="submit"]');

    if (button) button.disabled = true;

    try {

        await BB_API.request(
            id ? "/api/institutions/" + id : "/api/institutions",
            {
                method: id ? "PUT" : "POST",
                body: body
            }
        );

        el("institutionDialog").close();

        if (await loadInstitutions()) {
            showMessage(id ? "updated" : "added");
        }

    } catch (error) {

        showFormError("storageError");

    } finally {

        if (button) button.disabled = false;
    }
}


// ======================================
// 12. Activate / Deactivate
// ======================================

async function toggleInstitution(id) {

    if (!institutionsReady) return;

    const item = institutions.find(record =>
        String(record.institution_id) === String(id)
    );

    if (!item) return;

    const active = !isActive(item);

    if (!confirm(tr(active ? "confirmEnable" : "confirmDisable"))) return;

    try {

        await BB_API.request(
            "/api/institutions/" + id,
            {
                method: "PUT",
                body: { is_active: active }
            }
        );

        if (await loadInstitutions()) {
            showMessage(active ? "activated" : "deactivated");
        }

    } catch (error) {

        showMessage("storageError", "error");
    }
}


// ======================================
// 13. Language
// ======================================

function applyLanguage() {

    document.documentElement.lang = institutionLanguage;

    document.documentElement.dir =
        institutionLanguage === "ar" ? "rtl" : "ltr";

    localStorage.setItem("language", institutionLanguage);

    document.querySelectorAll("[data-t]").forEach(element => {

        element.textContent = tr(element.dataset.t);

    });

    el("languageBtn").textContent =
        institutionLanguage === "ar" ? "English" : "العربية";

    el("searchInput").placeholder = tr("searchPlaceholder");

    el("message").hidden = true;

    renderPage();

}


// ======================================
// 14. Events
// ======================================

document.addEventListener("DOMContentLoaded", () => {

    loadInstitutions();

    applyLanguage();

    el("addBtn").addEventListener("click", openAddDialog);

    el("institutionForm").addEventListener(
        "submit",
        handleInstitutionSubmit
    );

    el("closeDialog").addEventListener("click", () => {

        el("institutionDialog").close();

    });

    el("cancelBtn").addEventListener("click", () => {

        el("institutionDialog").close();

    });

    el("searchInput").addEventListener(
        "input",
        renderInstitutions
    );

    el("typeFilter").addEventListener(
        "change",
        renderInstitutions
    );

    el("statusFilter").addEventListener(
        "change",
        renderInstitutions
    );

    el("resetBtn").addEventListener("click", () => {

        el("searchInput").value = "";

        el("typeFilter").value = "";

        el("statusFilter").value = "";

        renderInstitutions();

    });

    el("languageBtn").addEventListener("click", () => {

        institutionLanguage =
            institutionLanguage === "ar" ? "en" : "ar";

        applyLanguage();

    });

    el("openMenu").addEventListener("click", () => {

        el("sidebar").classList.add("open");

    });

    el("closeMenu").addEventListener("click", () => {

        el("sidebar").classList.remove("open");

    });

    document.addEventListener("click", event => {

        if (

            el("sidebar").classList.contains("open") &&

            !el("sidebar").contains(event.target) &&

            !el("openMenu").contains(event.target)

        ) {

            el("sidebar").classList.remove("open");

        }

    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            el("sidebar").classList.remove("open");

        }

    });

    // Temporary link until Users Management is created.

    

});


// ======================================
// 15. Restore Data on Browser Back
// ======================================

window.addEventListener("pageshow", event => {

    if (event.persisted) {

        loadInstitutions();

        institutionLanguage =
            localStorage.getItem("language") === "en"
                ? "en" : "ar";

        applyLanguage();

    }

});
