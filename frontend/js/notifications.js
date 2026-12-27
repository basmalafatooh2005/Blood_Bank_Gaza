
// =====================================
// Blood Bank - Notifications
// =====================================

// 1. Arabic and English translations

const notificationTranslations = {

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

        subtitle: "تابع آخر التحديثات المتعلقة بطلبات الدم",
        demo: "جاري تحميل الإشعارات من الخادم...",

        total: "إجمالي الإشعارات",
        unread: "غير مقروءة",
        read: "مقروءة",
        all: "جميع الإشعارات",

        notificationList: "قائمة الإشعارات",
        markAll: "تحديد الكل كمقروء",
        markRead: "تحديد كمقروء",
        viewRequest: "عرض الطلبات",
        newLabel: "جديد",

        pendingTitle: "تم إرسال طلب الدم",
        acceptedTitle: "تم قبول طلب الدم",
        completedTitle: "تم إكمال طلب الدم",
        rejectedTitle: "تم رفض طلب الدم",
        cancelledTitle: "تم إلغاء طلب الدم",

        pendingMessage: "تم إرسال الطلب وهو بانتظار المراجعة.",
        acceptedMessage: "تم قبول الطلب من بنك الدم.",
        completedMessage: "تم إكمال الطلب بنجاح.",
        rejectedMessage: "تم رفض الطلب من بنك الدم.",
        cancelledMessage: "تم إلغاء الطلب.",

        requestId: "رقم الطلب",
        noNotifications: "لا توجد إشعارات",
        emptyMessage: "لا توجد إشعارات مطابقة للتصفية الحالية",

        markedSuccess: "تم تحديد الإشعار كمقروء.",
        allMarkedSuccess: "تم تحديد جميع الإشعارات كمقروءة.",
        storageError: "تعذر قراءة أو حفظ بيانات الإشعارات."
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

        subtitle: "Stay updated on your blood requests",
        demo: "Loading notifications from server...",

        total: "Total Notifications",
        unread: "Unread",
        read: "Read",
        all: "All Notifications",

        notificationList: "Notification List",
        markAll: "Mark All as Read",
        markRead: "Mark as Read",
        viewRequest: "View Requests",
        newLabel: "New",

        pendingTitle: "Blood Request Submitted",
        acceptedTitle: "Blood Request Accepted",
        completedTitle: "Blood Request Completed",
        rejectedTitle: "Blood Request Rejected",
        cancelledTitle: "Blood Request Cancelled",

        pendingMessage: "Your request has been submitted and is awaiting review.",
        acceptedMessage: "Your request has been accepted by the blood bank.",
        completedMessage: "Your request has been completed successfully.",
        rejectedMessage: "Your request has been rejected by the blood bank.",
        cancelledMessage: "Your request has been cancelled.",

        requestId: "Request ID",
        noNotifications: "No Notifications Found",
        emptyMessage: "No notifications match the current filter",

        markedSuccess: "Notification marked as read.",
        allMarkedSuccess: "All notifications marked as read.",
        storageError: "Unable to read or save notification data."
    }
};


// 2. Page variables

let notificationLanguage =
    localStorage.getItem("language") === "en"
        ? "en"
        : "ar";

let notifications = [];

let notificationsReady = false;



const notificationTypes = {

    Pending: {
        key: "pending",
        icon: "…"
    },

    Accepted: {
        key: "accepted",
        icon: "✓"
    },

    Completed: {
        key: "completed",
        icon: "✓"
    },

    Rejected: {
        key: "rejected",
        icon: "!"
    },

    Cancelled: {
        key: "cancelled",
        icon: "×"
    }
};


// 3. Translation function

function notificationTranslate(key) {

    return notificationTranslations[notificationLanguage][key]
        || key;
}


// 4. Read saved arrays




// 5. Save notifications




// 6. Generate notifications from demo requests

async function synchronizeNotifications() {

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

        notifications = await BB_API.request("/api/alerts");

        notificationsReady = true;

        notificationTranslations.ar.hospital = user.institution_name;
        notificationTranslations.en.hospital = user.institution_name;

        document.querySelector(".mr-demo").hidden = true;

        applyNotificationLanguage();

        return true;

    } catch (error) {

        notificationsReady = false;

        if (error.status === 401 || error.status === 403) {
            BB_AUTH.logout();
            window.location.replace("../index.html");
            return false;
        }

        showNotificationNotice("storageError", true);

        return false;
    }
}


// 7. Update statistics

function updateNotificationStatistics() {

    const unreadCount = notifications.filter(item =>
        !item.is_read
    ).length;

    const readCount = notifications.length - unreadCount;

    document.getElementById("totalNotifications")
        .textContent = notifications.length;

    document.getElementById("unreadNotifications")
        .textContent = unreadCount;

    document.getElementById("readNotifications")
        .textContent = readCount;

    document.getElementById("markAllBtn").disabled =
        unreadCount === 0;
}


// 8. Format date

function formatNotificationDate(value) {

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return date.toLocaleString(

        notificationLanguage === "ar" ? "ar" : "en-GB",

        {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        }
    );
}


// 9. Create notification card

function createNotificationCard(notification) {

    const type = {
        key: "pending",
        icon: "!"
    };

    const card = document.createElement("article");

    card.className = "notification-card";

    if (!notification.is_read) {

        card.classList.add("is-unread");
    }

    // Icon

    const icon = document.createElement("div");

    icon.className = "notification-icon " + type.key;

    icon.textContent = type.icon;

    icon.setAttribute("aria-hidden", "true");

    card.appendChild(icon);

    // Content

    const content = document.createElement("div");

    content.className = "notification-content";

    const titleRow = document.createElement("div");

    titleRow.className = "notification-title-row";

    const title = document.createElement("h3");

    title.textContent =
        notificationLanguage === "ar" ? "تنبيه من النظام" : "System Alert";

    titleRow.appendChild(title);

    if (!notification.is_read) {

        const badge = document.createElement("span");

        badge.className = "notification-new";

        badge.textContent =
            notificationTranslate("newLabel");

        titleRow.appendChild(badge);
    }

    content.appendChild(titleRow);

    // Message

    const message = document.createElement("p");

    message.textContent = notification.message || "";

    content.appendChild(message);

    // Date

    const time = document.createElement("div");

    time.className = "notification-time";

    time.textContent =
        formatNotificationDate(notification.created_at);

    content.appendChild(time);

    // Actions

    const actions = document.createElement("div");

    actions.className = "notification-actions";

    if (!notification.is_read) {

        const readButton = document.createElement("button");

        readButton.type = "button";

        readButton.className = "notification-read-btn";

        readButton.textContent =
            notificationTranslate("markRead");

        readButton.addEventListener("click", () => {

            markNotificationAsRead(notification.alert_id);

        });

        actions.appendChild(readButton);
    }

    const viewButton = document.createElement("a");

    viewButton.href = "my-requests.html";

    viewButton.className = "notification-view-btn";

    viewButton.textContent =
        notificationTranslate("viewRequest");

    actions.appendChild(viewButton);

    content.appendChild(actions);

    card.appendChild(content);

    return card;
}


// 10. Render notifications

function renderNotifications() {
    if (!notificationsReady) return;

    const filter =
        document.getElementById("notificationFilter").value;

    const list =
        document.getElementById("notificationList");

    const empty =
        document.getElementById("emptyNotifications");

    list.innerHTML = "";

    const filtered = notifications.filter(item => {

        if (filter === "read") {
            return item.is_read;
        }

        if (filter === "unread") {
            return !item.is_read;
        }

        return true;
    });

    filtered.sort((a, b) =>

        new Date(b.created_at) - new Date(a.created_at)

    );

    let displayed = 0;

    filtered.forEach(notification => {

        const card = createNotificationCard(notification);

        if (card) {

            list.appendChild(card);

            displayed++;
        }
    });

    empty.hidden = displayed !== 0;

    updateNotificationStatistics();
}


// 11. Mark one notification as read

async function markNotificationAsRead(id) {

    try {

        await BB_API.request("/api/alerts/" + id + "/read", {
            method: "PATCH"
        });

        if (await synchronizeNotifications()) {
            showNotificationNotice("markedSuccess");
        }

    } catch (error) {
        showNotificationNotice("storageError", true);
    }
}


// 12. Mark all notifications as read

async function markAllNotificationsAsRead() {

    if (!notificationsReady) return;

    try {

        for (const item of notifications.filter(n => !n.is_read)) {

            await BB_API.request(
                "/api/alerts/" + item.alert_id + "/read",
                { method: "PATCH" }
            );
        }

        if (await synchronizeNotifications()) {
            showNotificationNotice("allMarkedSuccess");
        }

    } catch (error) {

        await synchronizeNotifications();
        showNotificationNotice("storageError", true);

    }
}


// 13. Display messages

function showNotificationNotice(key, isError = false) {

    const notice =
        document.getElementById("notificationNotice");

    notice.textContent = notificationTranslate(key);

    notice.classList.toggle("error", isError);

    notice.hidden = false;
}


// 14. Apply language

function applyNotificationLanguage() {

    document.documentElement.lang = notificationLanguage;

    document.documentElement.dir =
        notificationLanguage === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-n]")
        .forEach(element => {

            element.textContent =
                notificationTranslate(element.dataset.n);

        });

    document.getElementById("languageBtn").textContent =

        notificationLanguage === "ar" ? "English" : "العربية";

    document.title =

        notificationTranslate("brand") + " | " +

        notificationTranslate("notifications");

    localStorage.setItem("language", notificationLanguage);

    document.getElementById("notificationNotice").hidden = true;

    renderNotifications();
}


// 15. Mobile sidebar

function initializeNotificationSidebar() {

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

    applyNotificationLanguage();

    synchronizeNotifications();

    renderNotifications();

    initializeNotificationSidebar();

    document.getElementById("notificationFilter")
        .addEventListener("change", renderNotifications);

    document.getElementById("markAllBtn")
        .addEventListener("click", markAllNotificationsAsRead);

    document.getElementById("languageBtn")
        .addEventListener("click", () => {

            notificationLanguage =

                notificationLanguage === "ar" ? "en" : "ar";

            applyNotificationLanguage();

        });
});

