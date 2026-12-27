let liveRequestInventory = [];
let requestReady = false;
// Blood Bank - New Request Page

const requestText = {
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
        requestSubtitle: "إرسال طلب للحصول على وحدات الدم",
        requestDemo: "جاري تحميل بيانات الخادم...",
        requestDetails: "تفاصيل طلب الدم",
        selectInventory: "اختيار مخزون الدم",
        bloodBank: "بنك الدم",
        bloodGroup: "فصيلة الدم",
        bloodComponent: "مكون الدم",
        availableUnits: "الوحدات المتاحة",
        requestedQuantity: "الكمية المطلوبة",
        priority: "الأولوية",
        normal: "عادي",
        urgent: "عاجل",
        critical: "حرج",
        submitRequest: "إرسال الطلب",
        cancel: "إلغاء",
        selectOption: "اختر مخزون الدم",
        units: "وحدة",
        success: "تم إرسال طلب الدم بنجاح",
        invalidQuantity: "الكمية المطلوبة غير صحيحة أو تتجاوز المخزون المتاح",
        selectError: "يرجى اختيار مخزون الدم",
        storageError: "تعذر إرسال طلب الدم",
        unavailable: "هذه الصفحة غير متاحة بعد"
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
        requestSubtitle: "Submit a request for blood units",
        requestDemo: "Loading server data...",
        requestDetails: "Blood Request Details",
        selectInventory: "Select Blood Inventory",
        bloodBank: "Blood Bank",
        bloodGroup: "Blood Group",
        bloodComponent: "Blood Component",
        availableUnits: "Available Units",
        requestedQuantity: "Requested Quantity",
        priority: "Priority",
        normal: "Normal",
        urgent: "Urgent",
        critical: "Critical",
        submitRequest: "Submit Request",
        cancel: "Cancel",
        selectOption: "Select blood inventory",
        units: "Units",
        success: "Blood request submitted successfully",
        invalidQuantity: "Invalid quantity or insufficient stock",
        selectError: "Please select blood inventory",
        storageError: "Unable to submit blood request",
        unavailable: "This page is not available yet"
    }
};

let requestLanguage = localStorage.getItem("language") === "en" ? "en" : "ar";

const requestComponents = {
    "Whole Blood": "الدم الكامل",
    "Red Cells": "كريات الدم الحمراء",
    "RBC": "كريات الدم الحمراء",
    "Plasma": "البلازما",
    "Platelets": "الصفائح الدموية"
};

// Get translated text
function requestTranslate(key) {
    return requestText[requestLanguage][key] || key;
}

// Calculate available quantity
function requestAvailable(item) {
    return Number(item.total_quantity) -
           Number(item.reserved_quantity);
}

// Get blood bank name
function requestBankName(item) {
    return item.institution_name;
}

// Translate blood component
function requestComponentName(component) {

    if (requestLanguage === "ar") {
        return requestComponents[component] || component;
    }

    return component;
}

// Fill inventory dropdown
function populateRequestInventory(selectedId = "") {

    const select =
        document.getElementById("inventorySelect");

    select.innerHTML = "";

    const placeholder = new Option(
        requestTranslate("selectOption"), ""
    );

    select.add(placeholder);

    liveRequestInventory.forEach(item => {

        const available = requestAvailable(item);

        if (available <= 0) return;

        const text =
            requestBankName(item) + " | " +
            item.blood_group + " | " +
            requestComponentName(item.blood_component) +
            " | " + available + " " +
            requestTranslate("units");

        select.add(
            new Option(text, item.inventory_id)
        );
    });

    select.value = String(selectedId);

    updateRequestDetails();
}

// Update selected inventory information
function updateRequestDetails() {

    const selectedId =
        document.getElementById("inventorySelect").value;

    const item = liveRequestInventory.find(
        inventory =>
            String(inventory.inventory_id) === selectedId
    );

    const quantityInput =
        document.getElementById("requestedQuantity");

    if (!item) {

        document.getElementById("bankName").value = "";
        document.getElementById("bloodGroup").value = "";
        document.getElementById("bloodComponent").value = "";
        document.getElementById("availableQuantity").value = "";

        quantityInput.removeAttribute("max");

        return;
    }

    const available = requestAvailable(item);

    document.getElementById("bankName").value =
        requestBankName(item);

    document.getElementById("bloodGroup").value =
        item.blood_group;

    document.getElementById("bloodComponent").value =
        requestComponentName(item.blood_component);

    document.getElementById("availableQuantity").value =
        available;

    quantityInput.max = available;
}

// Show success or error message
function showRequestMessage(message, type) {

    const element =
        document.getElementById("requestMessage");

    element.textContent = message;

    element.className =
        "request-message " + type;
}

// Update page language
function applyRequestLanguage() {
    localStorage.setItem("language", requestLanguage);

    document.documentElement.lang = requestLanguage;

    document.documentElement.dir =
        requestLanguage === "ar" ? "rtl" : "ltr";

    document.querySelectorAll(
        "[data-i18n], [data-search-i18n]"
    ).forEach(element => {

        const key =
            element.dataset.i18n ||
            element.dataset.searchI18n;

        if (requestText[requestLanguage][key]) {
            element.textContent = requestTranslate(key);
        }
    });

    document.getElementById("searchLanguageBtn")
        .textContent =
            requestLanguage === "ar"
                ? "English"
                : "العربية";

    const selectedId =
        document.getElementById("inventorySelect").value;

    populateRequestInventory(selectedId);

    document.getElementById("requestMessage")
        .textContent = "";
}

// Send a blood request to the backend
let requestSubmitting = false;

async function submitBloodRequest(event) {

    event.preventDefault();

    if (!requestReady || requestSubmitting) return;

    const selectedId =
        document.getElementById("inventorySelect").value;

    const quantity =
        Number(
            document.getElementById("requestedQuantity").value
        );

    const priority =
        document.getElementById("priority").value;

    const item = liveRequestInventory.find(
        inventory =>
            String(inventory.inventory_id) === selectedId
    );

    if (!item) {

        showRequestMessage(
            requestTranslate("selectError"),
            "error"
        );

        return;
    }

    if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > requestAvailable(item)
    ) {

        showRequestMessage(
            requestTranslate("invalidQuantity"),
            "error"
        );

        return;
    }

    requestSubmitting = true;
    const submit = document.querySelector("#requestForm button[type='submit']");
    submit.disabled = true;
    try {

        await BB_API.request("/api/requests", {
            method: "POST",
            body: {
                inventory_id: Number(selectedId),
                requested_quantity: quantity,
                priority: priority
            }
        });

        showRequestMessage(
            requestTranslate("success"),
            "success"
        );

        document.getElementById("requestedQuantity")
            .value = "";

    } catch (error) {

        console.error(error);

        showRequestMessage(
            requestTranslate("storageError"),
            "error"
        );
    } finally {
        requestSubmitting = false;
        submit.disabled = !requestReady;
    }
}

// Initialize page
document.addEventListener("DOMContentLoaded", () => {

    const sidebar =
        document.getElementById("sidebar");

    const menuBtn =
        document.getElementById("menuBtn");

    const closeBtn =
        document.getElementById("closeSidebarBtn");

    function closeSidebar() {

        sidebar.classList.remove("open");

        menuBtn.setAttribute(
            "aria-expanded", "false"
        );
    }

    // Open and close mobile menu
    menuBtn.addEventListener("click", () => {

        const isOpen =
            sidebar.classList.toggle("open");

        menuBtn.setAttribute(
            "aria-expanded", String(isOpen)
        );
    });

    closeBtn.addEventListener("click", closeSidebar);

    document.addEventListener("click", event => {

        if (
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

    // Language button
    document.getElementById("searchLanguageBtn")
        .addEventListener("click", () => {

            requestLanguage =
                requestLanguage === "ar" ? "en" : "ar";

            applyRequestLanguage();
        });

    // Inventory selection
    document.getElementById("inventorySelect")
        .addEventListener(
            "change",
            updateRequestDetails
        );

    // Form submission
    document.getElementById("requestForm")
        .addEventListener(
            "submit",
            submitBloodRequest
        );

    // Pages not implemented yet
    document.querySelectorAll("[data-unavailable]")
        .forEach(link => {

            link.addEventListener("click", event => {

                event.preventDefault();

                alert(
                    requestTranslate("unavailable")
                );
            });
        });

    // Read selected inventory from Blood Search
    const params =
        new URLSearchParams(window.location.search);

    const inventoryId =
        params.get("inventory_id") ||
        params.get("inventoryId") ||
        params.get("id") ||
        "";

    applyRequestLanguage();

    loadRequestInventory(inventoryId);

});


async function loadRequestInventory(inventoryId) {

    if (!BB_AUTH.getToken()) {
        window.location.replace("../index.html");
        return;
    }

    const banner = document.querySelector(".demo-banner");
    const button = document.querySelector("#requestForm button[type='submit']");

    banner.removeAttribute("data-i18n");

    button.disabled = true;

    banner.textContent = requestLanguage === "ar"
        ? "جاري تحميل المخزون..."
        : "Loading inventory...";

    try {

        const user = await BB_AUTH.me();

        if (user.role !== "hospital") {
            BB_AUTH.logout();
            window.location.replace("../index.html");
            return;
        }

        liveRequestInventory = await BB_API.request("/api/inventory");

        requestText.ar.hospital = user.institution_name;
        requestText.en.hospital = user.institution_name;

        requestReady = true;

        applyRequestLanguage();
        populateRequestInventory(inventoryId);

        button.disabled = false;
        banner.hidden = true;

    } catch (error) {

        if (error.status === 401 || error.status === 403) {
            BB_AUTH.logout();
            window.location.replace("../index.html");
            return;
        }

        banner.textContent = requestLanguage === "ar"
            ? "تعذر تحميل المخزون."
            : "Unable to load inventory.";

        console.error(error);
    }
}
