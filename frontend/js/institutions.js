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
        demo: "Demo version - Backend not connected yet",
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
        hospital: "Hospital",
        bank: "Blood Bank",
        status: "Status",
        allStatuses: "All Statuses",
        activeStatus: "Active",
        inactiveStatus: "Inactive",
        reset: "Reset",
        list: "Institutions List",
        name: "Institution Name",
        nameEn: "English Name",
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
        demo: "نسخة تجريبية - لم يتم الربط بالخادم بعد",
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
        nameEn: "الاسم بالإنجليزية",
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

const institutionStorageKey = "demoInstitutions";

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

const defaultInstitutions = [

    {
        institution_id: 1,
        name: "Demo Hospital 1",
        name_ar: "المستشفى التجريبي 1",
        institution_type: "Hospital",
        location: "Gaza",
        phone: "",
        is_active: true
    },

    ...["Gaza", "Khan Younis", "Deir Al-Balah",
        "North Gaza", "Rafah"].map((location, index) => ({

        institution_id: 11 + index,
        name: `Demo Blood Bank ${index + 1}`,
        name_ar: `بنك الدم التجريبي ${index + 1}`,
        institution_type: "Blood_Bank",
        location: location,
        phone: "",
        is_active: true

    }))

];


// ======================================
// 4. Storage
// ======================================

function loadInstitutions() {

    try {

        const saved =
            sessionStorage.getItem(institutionStorageKey);

        if (saved !== null) {

            const records = JSON.parse(saved);

            if (Array.isArray(records)) {

                institutions = records;
                return;

            }

        }

        institutions = defaultInstitutions.map(item => ({
            ...item
        }));

        saveInstitutions(institutions);

    } catch (error) {

        institutions = defaultInstitutions.map(item => ({
            ...item
        }));

        showMessage("storageError", "error");

    }

}


function saveInstitutions(records) {

    try {

        sessionStorage.setItem(
            institutionStorageKey,
            JSON.stringify(records)
        );

        institutions = records;

        return true;

    } catch (error) {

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
            item.institution_type === "Hospital"
        ).length;

    el("bankCount").textContent =
        institutions.filter(item =>
            item.institution_type === "Blood_Bank"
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
            tr(item.institution_type === "Hospital"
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

    renderStatistics();

    renderInstitutions();

}


// ======================================
// 9. Add Institution
// ======================================

function openAddDialog() {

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

    loadInstitutions();

    const item = institutions.find(record =>

        String(record.institution_id) === String(id)

    );

    if (!item) return;

    el("institutionId").value = item.institution_id;

    el("nameEn").value = item.name || "";

    el("nameAr").value = item.name_ar || "";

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

function handleInstitutionSubmit(event) {

    event.preventDefault();

    loadInstitutions();

    const id = el("institutionId").value;

    const name = el("nameEn").value.trim();

    const nameAr = el("nameAr").value.trim();

    const location =
        el("institutionLocation").value.trim();

    const phone =
        el("institutionPhone").value.trim();

    if (!name || !nameAr || !location) {

        showFormError("required");

        return;

    }

    const duplicate = institutions.some(item =>

        String(item.institution_id) !== String(id) &&

        (
            String(item.name || "").toLowerCase() ===
                name.toLowerCase() ||

            String(item.name_ar || "").trim() === nameAr
        )

    );

    if (duplicate) {

        showFormError("duplicate");

        return;

    }

    const existing = institutions.find(item =>

        String(item.institution_id) === String(id)

    );

    const record = {

        ...(existing || {}),

        institution_id: existing
            ? existing.institution_id
            : Math.max(
                0,
                ...institutions.map(item =>
                    Number(item.institution_id) || 0
                )
            ) + 1,

        name: name,

        name_ar: nameAr,

        institution_type: existing
            ? existing.institution_type
            : el("institutionType").value,

        location: location,

        phone: phone,

        is_active:
            el("institutionStatus").value === "active"

    };

    if (existing &&
        isActive(existing) !== record.is_active) {

        const confirmed = confirm(

            tr(record.is_active
                ? "confirmEnable"
                : "confirmDisable")

        );

        if (!confirmed) return;

    }

    const updatedRecords = existing

        ? institutions.map(item =>

            String(item.institution_id) === String(id)
                ? record
                : item

        )

        : [...institutions, record];

    if (!saveInstitutions(updatedRecords)) {

        showFormError("storageError");

        return;

    }

    el("institutionDialog").close();

    renderPage();

    showMessage(existing ? "updated" : "added");

}


// ======================================
// 12. Activate / Deactivate
// ======================================

function toggleInstitution(id) {

    loadInstitutions();

    const item = institutions.find(record =>

        String(record.institution_id) === String(id)

    );

    if (!item) return;

    const newStatus = !isActive(item);

    const confirmed = confirm(

        tr(newStatus ? "confirmEnable" : "confirmDisable")

    );

    if (!confirmed) return;

    const updatedRecords = institutions.map(record =>

        String(record.institution_id) === String(id)

            ? { ...record, is_active: newStatus }

            : record

    );

    if (!saveInstitutions(updatedRecords)) return;

    renderPage();

    showMessage(newStatus ? "activated" : "deactivated");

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

    const usersLink =
        document.querySelector('a[href="users.html"]');

    usersLink.addEventListener("click", event => {

        event.preventDefault();

        alert(tr("usersComing"));

    });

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