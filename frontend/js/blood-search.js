let liveSearchInventory = [];
let searchReady = false;

// =====================================
// Blood Bank - Blood Search
// =====================================

// 1. Temporary Mock Data
// Replace with Backend API later




// 2. Arabic and English Translations

const searchTranslations = {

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

        subtitle: "ابحث عن وحدات الدم المتوفرة في بنوك الدم",
        demo: "جاري تحميل بيانات الخادم...",

        filters: "خيارات البحث",
        bloodGroup: "فصيلة الدم",
        component: "مكون الدم",
        location: "المنطقة",

        allGroups: "جميع الفصائل",
        allComponents: "جميع المكونات",
        allLocations: "جميع المناطق",

        wholeBlood: "الدم الكامل",
        redCells: "كريات الدم الحمراء",
        plasma: "البلازما",
        platelets: "الصفائح الدموية",

        gaza: "غزة",
        northGaza: "شمال غزة",
        deir: "دير البلح",
        khan: "خان يونس",
        rafah: "رفح",

        search: "البحث",
        reset: "إعادة تعيين",
        results: "نتائج البحث",
        resultCount: "عدد النتائج",

        availableUnits: "الوحدات المتاحة",
        stockStatus: "حالة المخزون",
        inStock: "متوفر",
        lowStock: "مخزون منخفض",
        outOfStock: "غير متوفر",

        requestBlood: "طلب الدم",
        noResults: "لا توجد نتائج",
        noResultsMessage: "جرب تغيير خيارات البحث",

        menu: "فتح القائمة",
        closeMenu: "إغلاق القائمة",

        comingSoon: "هذه الصفحة قيد التطوير",
        selectedMessage: "تم اختيار المخزون التجريبي. سيتم استخدامه في صفحة الطلب الجديدة."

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

        subtitle: "Search for available blood units in blood banks",
        demo: "Loading server data...",

        filters: "Search Filters",
        bloodGroup: "Blood Group",
        component: "Blood Component",
        location: "Location",

        allGroups: "All Blood Groups",
        allComponents: "All Components",
        allLocations: "All Locations",

        wholeBlood: "Whole Blood",
        redCells: "Red Blood Cells",
        plasma: "Plasma",
        platelets: "Platelets",

        gaza: "Gaza",
        northGaza: "North Gaza",
        deir: "Deir Al-Balah",
        khan: "Khan Younis",
        rafah: "Rafah",

        search: "Search",
        reset: "Reset",
        results: "Search Results",
        resultCount: "Results",

        availableUnits: "Available Units",
        stockStatus: "Stock Status",
        inStock: "In Stock",
        lowStock: "Low Stock",
        outOfStock: "Out of Stock",

        requestBlood: "Request Blood",
        noResults: "No Results Found",
        noResultsMessage: "Try changing your search filters",

        menu: "Open menu",
        closeMenu: "Close menu",

        comingSoon: "This page is under development",
        selectedMessage: "Demo inventory selected. It will be used in the new request page."

    }

};


// 3. Translation Keys

const componentKeys = {
    "Whole Blood": "wholeBlood",
    "Red Cells": "redCells",
    "Plasma": "plasma",
    "Platelets": "platelets"
};

const locationKeys = {
    "Gaza": "gaza",
    "North Gaza": "northGaza",
    "Deir Al-Balah": "deir",
    "Khan Younis": "khan",
    "Rafah": "rafah"
};


// 4. Current Language

const savedSearchLanguage =
    localStorage.getItem("language");

let searchLanguage =
    savedSearchLanguage === "en" ? "en" : "ar";


// 5. Translation Function

function searchTranslate(key) {

    return searchTranslations[searchLanguage][key] || key;

}


// 6. Apply Language

function applySearchLanguage() {

    document.documentElement.lang = searchLanguage;

    document.documentElement.dir =
        searchLanguage === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-search-i18n]")
        .forEach(element => {

            const key = element.dataset.searchI18n;

            element.textContent = searchTranslate(key);

        });

    document.getElementById("searchLanguageBtn")
        .textContent =
            searchLanguage === "ar" ? "English" : "العربية";

    document.getElementById("menuBtn")
        .setAttribute("aria-label", searchTranslate("menu"));

    document.getElementById("closeSidebarBtn")
        .setAttribute("aria-label", searchTranslate("closeMenu"));

    document.title =
        searchTranslate("brand") + " | " +
        searchTranslate("bloodSearch");

    localStorage.setItem("language", searchLanguage);

    filterBloodInventory();

}


// 7. Calculate Available Quantity

function calculateAvailable(item) {

    return item.total_quantity - item.reserved_quantity;

}


// 8. Get Stock Status

function getSearchStockStatus(item) {

    const available = calculateAvailable(item);

    if (available <= 0) {

        return {
            key: "outOfStock",
            className: "stock-empty"
        };

    }

    if (available < item.minimum_stock) {

        return {
            key: "lowStock",
            className: "stock-low"
        };

    }

    return {
        key: "inStock",
        className: "stock-available"
    };

}


// 9. Filter Blood Inventory

function filterBloodInventory() {
    if (!searchReady) return;

    const group =
        document.getElementById("bloodGroup").value;

    const component =
        document.getElementById("bloodComponent").value;

    const location =
        document.getElementById("location").value;

    const filteredInventory = liveSearchInventory.filter(item => {

        const matchesGroup =
            !group || item.blood_group === group;

        const matchesComponent =
            !component || item.blood_component === component;

        const matchesLocation =
            !location || item.location === location;

        return matchesGroup &&
               matchesComponent &&
               matchesLocation;

    });

    renderBloodResults(filteredInventory);

}


// 10. Display Search Results

function renderBloodResults(items) {

    const container =
        document.getElementById("bloodSearchResults");

    const count =
        document.getElementById("resultsCount");

    count.textContent =
        searchTranslate("resultCount") + ": " + items.length;

    container.innerHTML = "";

    // No Results

    if (items.length === 0) {

        container.innerHTML = `
            <div class="search-empty-state">

                <h3>${searchTranslate("noResults")}</h3>

                <p>${searchTranslate("noResultsMessage")}</p>

            </div>
        `;

        return;

    }

    // Create Blood Cards

    items.forEach(item => {

        const available = calculateAvailable(item);

        const status = getSearchStockStatus(item);

        const card = document.createElement("article");

        card.className = "blood-result-card";

        card.innerHTML = `

            <div class="blood-result-header">

                <div class="result-blood-group">
                    ${item.blood_group}
                </div>

                <div class="result-bank-info">

                    <h3></h3>

                    <p>
                        
                    </p>

                </div>

            </div>

            <div class="result-details">

                <div class="result-detail">

                    <span>${searchTranslate("component")}</span>

                    <strong>
                        ${searchTranslate(componentKeys[item.blood_component])}
                    </strong>

                </div>

                <div class="result-detail">

                    <span>
                        ${searchTranslate("availableUnits")}
                    </span>

                    <strong>${available}</strong>

                </div>

                <div class="result-detail">

                    <span>
                        ${searchTranslate("stockStatus")}
                    </span>

                    <span class="result-stock ${status.className}">
                        ${searchTranslate(status.key)}
                    </span>

                </div>

            </div>

            <button type="button"
                    class="blood-primary-btn request-blood-btn"
                    data-inventory-id="${item.inventory_id}"
                    ${available <= 0 ? "disabled" : ""}>

                ${searchTranslate("requestBlood")}

            </button>

        `;

        card.querySelector(".result-bank-info h3").textContent = item.institution_name;
    card.querySelector(".result-bank-info p").textContent = searchTranslate(locationKeys[item.location] || item.location);
    container.appendChild(card);

    });

}


// 11. Select Blood Inventory

function selectBloodInventory(inventoryId) {

    const item = liveSearchInventory.find(record =>

        record.inventory_id === inventoryId

    );

    if (!item || calculateAvailable(item) <= 0) {
        return;
    }

    // Pass only the inventory identifier to the request page.

    window.location.href = "new-request.html?inventory_id=" + inventoryId;

}


// 12. Mobile Sidebar

function initializeSearchSidebar() {

    const sidebar =
        document.getElementById("sidebar");

    const menuBtn =
        document.getElementById("menuBtn");

    const closeBtn =
        document.getElementById("closeSidebarBtn");

    function closeSidebar() {

        sidebar.classList.remove("open");

        menuBtn.setAttribute("aria-expanded", "false");

    }

    menuBtn.addEventListener("click", () => {

        const isOpen = sidebar.classList.toggle("open");

        menuBtn.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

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


// 13. Initialize Page

document.addEventListener("DOMContentLoaded", () => {

    applySearchLanguage();

    initializeSearchSidebar();
    loadSearchInventory();

    // Search Button

    document.getElementById("bloodSearchForm")
        .addEventListener("submit", event => {

            event.preventDefault();

            filterBloodInventory();

        });

    // Reset Button

    document.getElementById("bloodSearchForm")
        .addEventListener("reset", () => {

            setTimeout(filterBloodInventory, 0);

        });

    // Language Button

    document.getElementById("searchLanguageBtn")
        .addEventListener("click", () => {

            searchLanguage =
                searchLanguage === "ar" ? "en" : "ar";

            applySearchLanguage();

        });

    // Request Blood Buttons

    document.getElementById("bloodSearchResults")
        .addEventListener("click", event => {

            const button =
                event.target.closest("[data-inventory-id]");

            if (!button || button.disabled) return;

            const inventoryId =
                Number(button.dataset.inventoryId);

            selectBloodInventory(inventoryId);

        });

    // Pages that are not ready yet

    document.querySelectorAll("[data-unavailable]")
        .forEach(link => {

            link.addEventListener("click", event => {

                event.preventDefault();

                alert(searchTranslate("comingSoon"));

            });

        });

});



async function loadSearchInventory() {

    if (!BB_AUTH.getToken()) {
        window.location.replace("../index.html");
        return;
    }

    const banner = document.querySelector(".search-demo-notice");

    banner.removeAttribute("data-search-i18n");
    banner.textContent = searchLanguage === "ar"
        ? "جاري تحميل مخزون الدم..."
        : "Loading blood inventory...";

    try {

        const user = await BB_AUTH.me();

        if (user.role !== "hospital") {
            BB_AUTH.logout();
            window.location.replace("../index.html");
            return;
        }

        liveSearchInventory = await BB_API.request("/api/inventory");

        searchTranslations.ar.hospital = user.institution_name;
        searchTranslations.en.hospital = user.institution_name;

        const select = document.getElementById("location");

        select.options.length = 1;

        const locations = [...new Set(
            liveSearchInventory.map(item => item.location)
        )].sort();

        locations.forEach(location => {
            select.add(new Option(location, location));
        });

        searchReady = true;

        banner.hidden = true;
        applySearchLanguage();

    } catch (error) {

        if (error.status === 401 || error.status === 403) {
            BB_AUTH.logout();
            window.location.replace("../index.html");
            return;
        }

        searchReady = false;

        banner.textContent = searchLanguage === "ar"
            ? "تعذر تحميل المخزون من الخادم."
            : "Unable to load inventory from server.";

        console.error(error);
    }
}
