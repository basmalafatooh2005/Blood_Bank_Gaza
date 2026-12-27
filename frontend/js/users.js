
// ======================================
// 1. Translations
// ======================================

const userText = {

    en: {
        portal: "Admin Portal",
        dashboard: "Dashboard",
        institutions: "Institutions",
        users: "Users",
        back: "Back to Sign In",
        administrator: "System Administrator",

        title: "Users Management",
        subtitle: "Manage user accounts, roles and institutions",
        demo: "Demo version - Backend not connected yet",

        addUser: "+ Add User",
        editUser: "Edit User",
        totalUsers: "Total Users",
        admins: "Administrators",
        hospitalStaff: "Hospital Staff",
        bankStaff: "Blood Bank Staff",
        activeUsers: "Active Users",
        inactiveUsers: "Inactive Users",

        filters: "Search and Filters",
        search: "Search",
        searchPlaceholder: "Name, email or ID",
        role: "Role",
        status: "Status",
        allRoles: "All Roles",
        allStatuses: "All Statuses",
        reset: "Reset",

        usersList: "Users List",
        results: "Results",
        fullName: "Full Name",
        email: "Email",
        institution: "Institution",
        actions: "Actions",

        admin: "Admin",
        active: "Active",
        inactive: "Inactive",
        edit: "Edit",
        activate: "Activate",
        deactivate: "Deactivate",

        selectInstitution: "Select Institution",
        noInstitution: "Not required",
        unknown: "Unknown",
        save: "Save",
        cancel: "Cancel",

        passwordNote:
            "Account credentials will be managed by the backend.",

        added: "User added successfully",
        updated: "User updated successfully",
        activated: "User activated successfully",
        deactivated: "User deactivated successfully",

        duplicateEmail: "This email is already registered.",
        requiredFields: "Please complete all required fields.",
        invalidInstitution: "Please select a valid active institution.",
        lastAdmin: "At least one active administrator must remain.",
        confirmDeactivate: "Deactivate this user?",
        confirmActivate: "Activate this user?",
        storageError: "Unable to save the changes.",
        noResults: "No users found.",
        initialize:
            "Open Admin Dashboard first to initialize demo data.",

        footer: "Blood Bank Management System"
    },

    ar: {
        portal: "بوابة مدير النظام",
        dashboard: "لوحة التحكم",
        institutions: "المؤسسات",
        users: "المستخدمون",
        back: "العودة لتسجيل الدخول",
        administrator: "مدير النظام",

        title: "إدارة المستخدمين",
        subtitle: "إدارة حسابات المستخدمين والصلاحيات والمؤسسات",
        demo: "نسخة تجريبية - لم يتم الربط مع الخادم بعد",

        addUser: "+ إضافة مستخدم",
        editUser: "تعديل المستخدم",
        totalUsers: "إجمالي المستخدمين",
        admins: "مديرو النظام",
        hospitalStaff: "موظفو المستشفيات",
        bankStaff: "موظفو بنوك الدم",
        activeUsers: "المستخدمون النشطون",
        inactiveUsers: "المستخدمون غير النشطين",

        filters: "البحث والتصفية",
        search: "بحث",
        searchPlaceholder: "الاسم أو البريد الإلكتروني أو الرقم",
        role: "الصلاحية",
        status: "الحالة",
        allRoles: "جميع الصلاحيات",
        allStatuses: "جميع الحالات",
        reset: "إعادة ضبط",

        usersList: "قائمة المستخدمين",
        results: "النتائج",
        fullName: "الاسم الكامل",
        email: "البريد الإلكتروني",
        institution: "المؤسسة",
        actions: "الإجراءات",

        admin: "مدير النظام",
        active: "نشط",
        inactive: "غير نشط",
        edit: "تعديل",
        activate: "تفعيل",
        deactivate: "تعطيل",

        selectInstitution: "اختر المؤسسة",
        noInstitution: "غير مطلوب",
        unknown: "غير معروف",
        save: "حفظ",
        cancel: "إلغاء",

        passwordNote:
            "سيتم إدارة بيانات تسجيل الدخول من خلال الخادم.",

        added: "تمت إضافة المستخدم بنجاح",
        updated: "تم تعديل المستخدم بنجاح",
        activated: "تم تفعيل المستخدم بنجاح",
        deactivated: "تم تعطيل المستخدم بنجاح",

        duplicateEmail: "البريد الإلكتروني مسجل مسبقًا.",
        requiredFields: "يرجى تعبئة جميع الحقول المطلوبة.",
        invalidInstitution: "يرجى اختيار مؤسسة نشطة وصالحة.",
        lastAdmin: "يجب أن يبقى مدير نظام نشط واحد على الأقل.",
        confirmDeactivate: "هل تريد تعطيل هذا المستخدم؟",
        confirmActivate: "هل تريد تفعيل هذا المستخدم؟",
        storageError: "تعذر حفظ التغييرات.",
        noResults: "لا يوجد مستخدمون مطابقون.",
        initialize:
            "افتح لوحة تحكم مدير النظام أولًا لتهيئة البيانات التجريبية.",

        footer: "نظام إدارة بنوك الدم"
    }

};


// ======================================
// 2. Application State
// ======================================

let userLanguage =
    localStorage.getItem("language") === "en"
        ? "en"
        : "ar";

let users = [];
let institutions = [];
let editingUserId = null;
let lastMessage = null;

const $ = id => document.getElementById(id);

function ut(key) {
    return userText[userLanguage][key] || key;
}


// ======================================
// 3. Shared Demo Storage
// ======================================

function readUserStorage(key) {

    try {

        const data = JSON.parse(
            sessionStorage.getItem(key) || "[]"
        );

        return Array.isArray(data) ? data : [];

    } catch (error) {

        console.error("Unable to read demo data:", key);

        return [];

    }

}

function loadUserData() {

    users = readUserStorage("demoUsers");

    institutions = readUserStorage("demoInstitutions");

}

function saveUsers(updatedUsers) {

    try {

        sessionStorage.setItem(
            "demoUsers",
            JSON.stringify(updatedUsers)
        );

        users = updatedUsers;

        return true;

    } catch (error) {

        showMessage("storageError", "error");

        return false;

    }

}


// ======================================
// 4. Data Helpers
// ======================================

function normalizeRole(role) {

    const value = String(role || "")
        .toLowerCase()
        .replace(/[\s_-]+/g, "");

    if (value === "admin" ||
        value === "administrator") {

        return "Admin";

    }

    if (value === "hospital" ||
        value === "hospitalstaff") {

        return "Hospital_Staff";

    }

    if (value === "bloodbank" ||
        value === "bloodbankstaff" ||
        value === "bankstaff") {

        return "Blood_Bank_Staff";

    }

    return String(role || "");

}

function roleLabel(role) {

    switch (normalizeRole(role)) {

        case "Admin":
            return ut("admin");

        case "Hospital_Staff":
            return ut("hospitalStaff");

        case "Blood_Bank_Staff":
            return ut("bankStaff");

        default:
            return role || ut("unknown");

    }

}

function roleClass(role) {

    switch (normalizeRole(role)) {

        case "Admin":
            return "admin";

        case "Hospital_Staff":
            return "hospital";

        case "Blood_Bank_Staff":
            return "bank";

        default:
            return "";

    }

}

function isActive(record) {

    return record.is_active === true ||
           record.is_active === 1 ||
           record.is_active === "true" ||
           record.is_active === "1";

}

function getUserName(user) {

    if (userLanguage === "ar" && user.full_name_ar) {
        return user.full_name_ar;
    }

    return user.full_name || user.name || ut("unknown");

}

function getInstitution(id) {

    return institutions.find(item =>
        String(item.institution_id) === String(id)
    );

}

function getInstitutionName(id) {

    if (id === null || id === undefined || id === "") {
        return "—";
    }

    const institution = getInstitution(id);

    if (!institution) {
        return ut("unknown");
    }

    if (userLanguage === "ar") {

        return institution.name_ar ||
               institution.name ||
               ut("unknown");

    }

    return institution.name ||
           institution.name_en ||
           ut("unknown");

}

function institutionMatchesRole(institution, role) {

    const type = String(institution.institution_type)
        .toLowerCase()
        .replace(/[\s_-]+/g, "");

    if (role === "Hospital_Staff") {
        return type === "hospital";
    }

    if (role === "Blood_Bank_Staff") {
        return type === "bloodbank";
    }

    return false;

}


// ======================================
// 5. Statistics
// ======================================

function renderUserStatistics() {

    $("totalUsers").textContent = users.length;

    $("adminCount").textContent = users.filter(user =>
        normalizeRole(user.role) === "Admin"
    ).length;

    $("hospitalCount").textContent = users.filter(user =>
        normalizeRole(user.role) === "Hospital_Staff"
    ).length;

    $("bankCount").textContent = users.filter(user =>
        normalizeRole(user.role) === "Blood_Bank_Staff"
    ).length;

    $("activeCount").textContent = users.filter(
        isActive
    ).length;

    $("inactiveCount").textContent = users.filter(
        user => !isActive(user)
    ).length;

}


// ======================================
// 6. Search and Filters
// ======================================

function getFilteredUsers() {

    const search = $("searchInput").value
        .trim()
        .toLowerCase();

    const role = $("roleFilter").value;

    const status = $("statusFilter").value;

    return users.filter(user => {

        const searchText = [

            user.user_id,
            user.full_name,
            user.full_name_ar,
            user.name,
            user.email,
            getInstitutionName(user.institution_id)

        ].join(" ").toLowerCase();

        const matchesSearch =
            !search || searchText.includes(search);

        const matchesRole =
            !role || normalizeRole(user.role) === role;

        const matchesStatus =
            !status ||
            (status === "active" && isActive(user)) ||
            (status === "inactive" && !isActive(user));

        return matchesSearch &&
               matchesRole &&
               matchesStatus;

    });

}


// ======================================
// 7. Render Users Table
// ======================================

function createCell(row, value) {

    const cell = document.createElement("td");

    cell.textContent = value;

    row.appendChild(cell);

    return cell;

}

function createBadge(value, className) {

    const badge = document.createElement("span");

    badge.className = "badge " + className;

    badge.textContent = value;

    return badge;

}

function createActionButton(text, action, id, extraClass = "") {

    const button = document.createElement("button");

    button.type = "button";

    button.className = "small-btn " + extraClass;

    button.textContent = text;

    button.dataset.action = action;

    button.dataset.id = id;

    return button;

}

function renderUsers() {

    const filteredUsers = getFilteredUsers();

    const rows = $("userRows");

    rows.replaceChildren();

    $("resultCount").textContent =
        `${ut("results")}: ${filteredUsers.length}`;

    if (filteredUsers.length === 0) {

        const row = document.createElement("tr");

        const cell = createCell(row, ut("noResults"));

        cell.colSpan = 7;

        cell.className = "empty-row";

        rows.appendChild(row);

        return;

    }

    filteredUsers.forEach(user => {

        const row = document.createElement("tr");

        createCell(row, "#" + user.user_id);

        createCell(row, getUserName(user));

        createCell(row, user.email || "—");

        const roleCell = createCell(row, "");

        roleCell.appendChild(
            createBadge(
                roleLabel(user.role),
                roleClass(user.role)
            )
        );

        createCell(
            row,
            getInstitutionName(user.institution_id)
        );

        const statusCell = createCell(row, "");

        statusCell.appendChild(
            createBadge(
                isActive(user) ? ut("active") : ut("inactive"),
                isActive(user) ? "active" : "inactive"
            )
        );

        const actionsCell = createCell(row, "");

        const actions = document.createElement("div");

        actions.className = "action-group";

        actions.appendChild(
            createActionButton(
                ut("edit"),
                "edit",
                user.user_id
            )
        );

        actions.appendChild(
            createActionButton(
                isActive(user)
                    ? ut("deactivate")
                    : ut("activate"),

                "toggle",

                user.user_id,

                isActive(user) ? "" : "activate"
            )
        );

        actionsCell.appendChild(actions);

        rows.appendChild(row);

    });

}

function renderUserPage() {

    renderUserStatistics();

    renderUsers();

}


// ======================================
// 8. Institution Selection
// ======================================

function updateInstitutionOptions(selectedId = "") {

    const role = $("userRole").value;

    const select = $("institutionSelect");

    select.replaceChildren();

    if (role === "Admin") {

        select.add(
            new Option(ut("noInstitution"), "")
        );

        select.disabled = true;

        select.required = false;

        return;

    }

    select.disabled = false;

    select.required = true;

    select.add(
        new Option(ut("selectInstitution"), "")
    );

    institutions.filter(institution =>

        institutionMatchesRole(institution, role) &&

        (
            isActive(institution) ||
            String(institution.institution_id) ===
                String(selectedId)
        )

    ).forEach(institution => {

        const option = new Option(

            getInstitutionName(institution.institution_id),

            institution.institution_id

        );

        select.add(option);

    });

    select.value = String(selectedId || "");

}


// ======================================
// 9. Messages
// ======================================

function showMessage(key, type = "success") {

    lastMessage = { key, type };

    const message = $("message");

    message.textContent = ut(key);

    message.className = "message " + type;

    message.hidden = false;

}

function showFormError(key) {

    $("formError").textContent = ut(key);

    $("formError").hidden = false;

}

function clearFormError() {

    $("formError").hidden = true;

    $("formError").textContent = "";

}


// ======================================
// 10. Add and Edit Modal
// ======================================

function openUserModal(id = null) {

    loadUserData();

    if (!sessionStorage.getItem("demoUsers") ||
        !sessionStorage.getItem("demoInstitutions")) {

        showMessage("initialize", "error");

        return;

    }

    editingUserId = id;

    $("userForm").reset();

    clearFormError();

    $("userId").value = id === null ? "" : id;

    $("modalTitle").textContent =
        id === null ? ut("addUser") : ut("editUser");

    if (id !== null) {

        const user = users.find(item =>
            String(item.user_id) === String(id)
        );

        if (!user) return;

        $("fullName").value =
            user.full_name || user.name || "";

        $("email").value = user.email || "";

        $("userRole").value =
            normalizeRole(user.role);

        $("userStatus").value =
            isActive(user) ? "active" : "inactive";

        updateInstitutionOptions(
            user.institution_id
        );

    } else {

        $("userRole").value = "Hospital_Staff";

        $("userStatus").value = "active";

        updateInstitutionOptions();

    }

    $("userModal").hidden = false;

    document.body.style.overflow = "hidden";

    $("fullName").focus();

}

function closeUserModal() {

    $("userModal").hidden = true;

    document.body.style.overflow = "";

    editingUserId = null;

    clearFormError();

}


// ======================================
// 11. Protect Last Active Administrator
// ======================================

function hasActiveAdmin(records) {

    return records.some(user =>

        normalizeRole(user.role) === "Admin" &&

        isActive(user)

    );

}

function getStoredRole(role, existingUser = null) {

    // Preserve the existing role format used by demo data.

    if (existingUser &&
        normalizeRole(existingUser.role) === role) {

        return existingUser.role;

    }

    const matchingUser = users.find(user =>
        normalizeRole(user.role) === role
    );

    return matchingUser ? matchingUser.role : role;

}


// ======================================
// 12. Add and Update User
// ======================================

function submitUserForm(event) {

    event.preventDefault();

    clearFormError();

    loadUserData();

    const fullName = $("fullName").value.trim();

    const email = $("email").value
        .trim()
        .toLowerCase();

    const role = $("userRole").value;

    const institutionId = $("institutionSelect").value;

    const active = $("userStatus").value === "active";

    if (!fullName || !email || !role) {

        showFormError("requiredFields");

        return;

    }

    const duplicate = users.some(user =>

        String(user.email || "").toLowerCase() === email &&

        String(user.user_id) !== String(editingUserId)

    );

    if (duplicate) {

        showFormError("duplicateEmail");

        return;

    }

    if (role !== "Admin") {

        const institution = getInstitution(institutionId);

        if (!institution ||
            !institutionMatchesRole(institution, role) ||
            (active && !isActive(institution))) {

            showFormError("invalidInstitution");

            return;

        }

    }

    const existingUser = users.find(user =>
        String(user.user_id) === String(editingUserId)
    );

    if (editingUserId !== null && !existingUser) {

        showFormError("storageError");

        return;

    }

    const userRecord = {

        ...(existingUser || {}),

        user_id: existingUser
            ? existingUser.user_id
            : Math.max(
                0,
                ...users.map(user => Number(user.user_id) || 0)
            ) + 1,

        full_name: fullName,

        email: email,

        role: getStoredRole(role, existingUser),

        institution_id: role === "Admin"
            ? null
            : getInstitution(institutionId).institution_id,

        is_active: active

    };

    if (existingUser &&
        fullName !== existingUser.full_name) {

        userRecord.full_name_ar = fullName;

        if ("name" in existingUser) {
            userRecord.name = fullName;
        }

    }

    let updatedUsers;

    if (editingUserId === null) {

        updatedUsers = [...users, userRecord];

    } else {

        updatedUsers = users.map(user =>

            String(user.user_id) === String(editingUserId)

                ? userRecord

                : user

        );

    }

    if (hasActiveAdmin(users) &&
        !hasActiveAdmin(updatedUsers)) {

        showFormError("lastAdmin");

        return;

    }

    const messageKey =
        editingUserId === null ? "added" : "updated";

    if (!saveUsers(updatedUsers)) {

        showFormError("storageError");

        return;

    }

    closeUserModal();

    renderUserPage();

    showMessage(messageKey);

}


// ======================================
// 13. Activate and Deactivate Users
// ======================================

function toggleUserStatus(id) {

    loadUserData();

    const user = users.find(item =>
        String(item.user_id) === String(id)
    );

    if (!user) return;

    const newStatus = !isActive(user);

    const role = normalizeRole(user.role);

    if (newStatus && role !== "Admin") {

        const institution =
            getInstitution(user.institution_id);

        if (!institution ||
            !isActive(institution) ||
            !institutionMatchesRole(institution, role)) {

            showMessage("invalidInstitution", "error");

            return;

        }

    }

    const updatedUsers = users.map(item =>

        String(item.user_id) === String(id)

            ? { ...item, is_active: newStatus }

            : item

    );

    if (hasActiveAdmin(users) &&
        !hasActiveAdmin(updatedUsers)) {

        showMessage("lastAdmin", "error");

        return;

    }

    const confirmation = window.confirm(

        newStatus
            ? ut("confirmActivate")
            : ut("confirmDeactivate")

    );

    if (!confirmation) return;

    if (saveUsers(updatedUsers)) {

        renderUserPage();

        showMessage(
            newStatus ? "activated" : "deactivated"
        );

    }

}


// ======================================
// 14. Language Support
// ======================================

function applyUserLanguage() {

    document.documentElement.lang = userLanguage;

    document.documentElement.dir =
        userLanguage === "ar" ? "rtl" : "ltr";

    localStorage.setItem("language", userLanguage);

    document.querySelectorAll("[data-t]")
        .forEach(element => {

            element.textContent =
                ut(element.dataset.t);

        });

    document.querySelectorAll("[data-placeholder]")
        .forEach(element => {

            element.placeholder =
                ut(element.dataset.placeholder);

        });

    $("languageBtn").textContent =
        userLanguage === "en" ? "العربية" : "English";

    if (!$("userModal").hidden) {

        const selected = $("institutionSelect").value;

        $("modalTitle").textContent =
            editingUserId === null
                ? ut("addUser")
                : ut("editUser");

        updateInstitutionOptions(selected);

        clearFormError();

    }

    if (lastMessage) {

        showMessage(
            lastMessage.key,
            lastMessage.type
        );

    }

    renderUserPage();

}


// ======================================
// 15. Event Listeners
// ======================================

function initializeUserEvents() {

    $("searchInput").addEventListener(
        "input",
        renderUsers
    );

    $("roleFilter").addEventListener(
        "change",
        renderUsers
    );

    $("statusFilter").addEventListener(
        "change",
        renderUsers
    );

    $("resetBtn").addEventListener("click", () => {

        $("searchInput").value = "";

        $("roleFilter").value = "";

        $("statusFilter").value = "";

        renderUsers();

    });

    $("addUserBtn").addEventListener(
        "click",
        () => openUserModal()
    );

    $("closeModal").addEventListener(
        "click",
        closeUserModal
    );

    $("cancelModal").addEventListener(
        "click",
        closeUserModal
    );

    $("userRole").addEventListener("change", () => {

        clearFormError();

        updateInstitutionOptions();

    });

    $("userForm").addEventListener(
        "submit",
        submitUserForm
    );

    $("userRows").addEventListener("click", event => {

        const button = event.target.closest(
            "button[data-action]"
        );

        if (!button) return;

        const id = button.dataset.id;

        if (button.dataset.action === "edit") {

            openUserModal(id);

        }

        if (button.dataset.action === "toggle") {

            toggleUserStatus(id);

        }

    });

    $("languageBtn").addEventListener("click", () => {

        userLanguage =
            userLanguage === "en" ? "ar" : "en";

        applyUserLanguage();

    });

    $("openMenu").addEventListener("click", () => {

        $("sidebar").classList.add("open");

    });

    $("closeMenu").addEventListener("click", () => {

        $("sidebar").classList.remove("open");

    });

    document.addEventListener("click", event => {

        if (!$("sidebar").contains(event.target) &&
            !$("openMenu").contains(event.target)) {

            $("sidebar").classList.remove("open");

        }

    });

    $("userModal").addEventListener("click", event => {

        if (event.target === $("userModal")) {

            closeUserModal();

        }

    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            closeUserModal();

            $("sidebar").classList.remove("open");

        }

    });

    window.addEventListener("pageshow", event => {

        if (event.persisted) {

            loadUserData();

            userLanguage =
                localStorage.getItem("language") === "en"
                    ? "en"
                    : "ar";

            applyUserLanguage();

        }

    });

}


// ======================================
// 16. Initialize Page
// ======================================

loadUserData();

initializeUserEvents();

applyUserLanguage();

if (!sessionStorage.getItem("demoUsers") ||
    !sessionStorage.getItem("demoInstitutions")) {

    showMessage("initialize", "error");

}
