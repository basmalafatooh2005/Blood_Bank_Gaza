/* Blood Bank - Language Management */

const translations = {
    ar: {
        brand: "بنك الدم",
        slogan: "كل وحدة دم تصنع فرقًا",
        secureAccess: "وصول آمن للمؤسسات الصحية",
        stockTracking: "متابعة مخزون الدم",
        fastRequests: "تنسيق الطلبات بسرعة",
        location: "غزة - فلسطين",
        welcome: "مرحبًا بعودتك",
        loginSubtitle: "سجل الدخول إلى حساب مؤسستك الصحية",
        email: "البريد الإلكتروني",
        password: "كلمة المرور",
        login: "تسجيل الدخول",
        authorizedOnly: "للموظفين المصرح لهم فقط",
        switchLanguage: "English",
        showPassword: "إظهار كلمة المرور",
        hidePassword: "إخفاء كلمة المرور",
        demoNotice: "نسخة تجريبية - لم يتم الربط بالخادم بعد"
    },

    en: {
        brand: "Blood Bank",
        slogan: "Every blood unit makes a difference",
        secureAccess: "Secure access for health institutions",
        stockTracking: "Blood inventory tracking",
        fastRequests: "Fast request coordination",
        location: "Gaza - Palestine",
        welcome: "Welcome back",
        loginSubtitle: "Sign in to your health institution account",
        email: "Email address",
        password: "Password",
        login: "Sign in",
        authorizedOnly: "Authorized staff only",
        switchLanguage: "العربية",
        showPassword: "Show password",
        hidePassword: "Hide password",
        demoNotice: "Demo version - Backend not connected yet"
    }
};

let currentLanguage =
    localStorage.getItem("language") === "en"
        ? "en"
        : "ar";

function setLanguage(language) {

    if (!translations[language]) return;

    currentLanguage = language;

    document.documentElement.lang = language;

    document.documentElement.dir =
        language === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-i18n]")
        .forEach(element => {

            const key = element.dataset.i18n;

            if (translations[language][key]) {
                element.textContent =
                    translations[language][key];
            }
        });

    localStorage.setItem(
        "language",
        language
    );
}

function toggleLanguage() {

    setLanguage(
        currentLanguage === "ar" ? "en" : "ar"
    );
}

document.addEventListener("DOMContentLoaded", () => {
    setLanguage(currentLanguage);
});
// ======================================
// Hospital Dashboard Translations
// ======================================

Object.assign(translations.ar, {
    hospitalPortal: "بوابة المستشفى",
    overview: "لوحة التحكم",
    bloodSearch: "البحث عن الدم",
    newRequest: "طلب جديد",
    myRequests: "طلباتي",
    notifications: "الإشعارات",
    logout: "العودة لتسجيل الدخول",

    demoHospital: "مستشفى تجريبي",
    hospitalStaff: "موظف المستشفى",

    hospitalDashboard: "لوحة تحكم المستشفى",
    dashboardSubtitle: "متابعة توفر الدم وحالة الطلبات",

    availableUnits: "الوحدات المتاحة",
    activeRequests: "الطلبات النشطة",
    urgentRequests: "الطلبات العاجلة",
    completedRequests: "الطلبات المكتملة",

    bloodAvailability: "توفر فصائل الدم",
    recentRequests: "أحدث الطلبات",

    requestId: "رقم الطلب",
    bloodGroup: "فصيلة الدم",
    quantity: "الكمية",
    priority: "الأولوية",
    status: "الحالة",

    units: "وحدة",
    pending: "قيد الانتظار",
    accepted: "مقبول",
    completed: "مكتمل",
    rejected: "مرفوض",
    cancelled: "ملغى",

    normal: "عادي",
    urgent: "عاجل",
    critical: "حرج"
});

Object.assign(translations.en, {
    hospitalPortal: "Hospital Portal",
    overview: "Dashboard",
    bloodSearch: "Blood Search",
    newRequest: "New Request",
    myRequests: "My Requests",
    notifications: "Notifications",
    logout: "Back to Sign In",

    demoHospital: "Demo Hospital",
    hospitalStaff: "Hospital Staff",

    hospitalDashboard: "Hospital Dashboard",
    dashboardSubtitle: "Monitor blood availability and request status",

    availableUnits: "Available Units",
    activeRequests: "Active Requests",
    urgentRequests: "Urgent Requests",
    completedRequests: "Completed Requests",

    bloodAvailability: "Blood Availability",
    recentRequests: "Recent Requests",

    requestId: "Request ID",
    bloodGroup: "Blood Group",
    quantity: "Quantity",
    priority: "Priority",
    status: "Status",

    units: "Units",
    pending: "Pending",
    accepted: "Accepted",
    completed: "Completed",
    rejected: "Rejected",
    cancelled: "Cancelled",

    normal: "Normal",
    urgent: "Urgent",
    critical: "Critical"
});
// Blood Stock Status

Object.assign(translations.ar, {
    inStock: "متوفر",
    lowStock: "مخزون منخفض",
    outOfStock: "غير متوفر"
});

Object.assign(translations.en, {
    inStock: "In Stock",
    lowStock: "Low Stock",
    outOfStock: "Out of Stock"
});
