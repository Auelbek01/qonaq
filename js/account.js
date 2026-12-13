document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    // ==================================================
    // 1. HELPERS
    // ==================================================

    function readStorage(key, fallback) {
        try {
            const value = JSON.parse(
                localStorage.getItem(key) || JSON.stringify(fallback)
            );
            return value ?? fallback;
        } catch (error) {
            console.warn("Storage read error:", key, error);
            return fallback;
        }
    }

    function notify(message, type = "success") {
        if (window.QonaqToast) {
            window.QonaqToast.show(message, type);
        } else {
            console.log(message);
        }
    }

    function formatPrice(value) {
        return Number(value || 0).toLocaleString("ru-RU") + " ₸";
    }

    function formatDate(value) {
        if (!value) return "—";

        const date = new Date(value + "T00:00:00");

        if (Number.isNaN(date.getTime())) return "—";

        return date.toLocaleDateString("ru-RU");
    }

    function formatDateTime(value) {
        if (!value) return "Не указано";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) return "Не указано";

        return date.toLocaleString("ru-RU");
    }

    function safeText(value, fallback = "Не указано") {
        if (value === null || value === undefined || value === "") {
            return fallback;
        }

        return String(value);
    }

    function setText(id, value) {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    }

    function createElement(tag, className, text) {
        const element = document.createElement(tag);

        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;

        return element;
    }

    // ==================================================
    // 2. CURRENT USER
    // ==================================================

    const sessionEmail = (
        localStorage.getItem("qonaqSession") || ""
    ).trim().toLowerCase();

    const user = readStorage("qonaqUser", {});

    if (!sessionEmail) {
        alert("Войдите в аккаунт, чтобы открыть личный кабинет.");
        window.location.href = "login.html";
        return;
    }

    const bookingsKey =
        "qonaqBookings_" + encodeURIComponent(sessionEmail);

    const favoritesKey =
        "qonaqFavorites_" + sessionEmail;

    // ==================================================
    // 3. CUSTOM CONFIRMATION
    // ==================================================

    function askConfirm(message, title = "Подтвердите действие") {
        return new Promise(resolve => {
            const previous = document.querySelector(
                ".qonaq-confirm-overlay"
            );

            if (previous) previous.remove();

            const overlay = createElement(
                "div",
                "qonaq-confirm-overlay"
            );

            overlay.style.cssText = `
                position:fixed;
                inset:0;
                z-index:10050;
                display:flex;
                align-items:center;
                justify-content:center;
                padding:20px;
                background:rgba(0,0,0,.78);
                backdrop-filter:blur(9px);
            `;

            const dialog = createElement("div", "qonaq-confirm-box");

            dialog.setAttribute("role", "alertdialog");
            dialog.setAttribute("aria-modal", "true");

            dialog.style.cssText = `
                width:min(100%,430px);
                padding:30px;
                border:1px solid rgba(215,181,109,.3);
                border-radius:20px;
                background:#17251c;
                color:#f5f2e9;
                box-shadow:0 24px 80px rgba(0,0,0,.5);
                text-align:center;
            `;

            const icon = createElement("div", "");
            icon.innerHTML = '<i class="fa-solid fa-trash-can"></i>';

            icon.style.cssText = `
                width:58px;
                height:58px;
                margin:0 auto 18px;
                display:grid;
                place-items:center;
                border-radius:50%;
                background:rgba(220,80,80,.12);
                color:#e78383;
                font-size:22px;
            `;

            const heading = createElement("h3", "", title);
            heading.style.margin = "0 0 10px";

            const description = createElement("p", "", message);
            description.style.cssText = `
                margin:0;
                color:#b9c0bb;
                line-height:1.6;
                font-size:14px;
            `;

            const actions = createElement("div", "");
            actions.style.cssText = `
                display:flex;
                gap:12px;
                margin-top:26px;
            `;

            function styleButton(button, background, color, border) {
                button.style.cssText = `
                    flex:1;
                    min-height:46px;
                    border:${border};
                    border-radius:11px;
                    background:${background};
                    color:${color};
                    font:inherit;
                    font-weight:700;
                    cursor:pointer;
                `;
            }

            const cancelButton = createElement(
                "button",
                "",
                "Отмена"
            );
            cancelButton.type = "button";

            styleButton(
                cancelButton,
                "transparent",
                "#f5f2e9",
                "1px solid #414946"
            );

            const confirmButton = createElement(
                "button",
                "",
                "Удалить"
            );
            confirmButton.type = "button";

            styleButton(
                confirmButton,
                "#a94343",
                "#fff",
                "0"
            );

            actions.append(cancelButton, confirmButton);
            dialog.append(icon, heading, description, actions);
            overlay.appendChild(dialog);
            document.body.appendChild(overlay);

            let finished = false;

            function finish(result) {
                if (finished) return;

                finished = true;
                document.removeEventListener("keydown", onKeyDown);
                overlay.remove();
                resolve(result);
            }

            function onKeyDown(event) {
                if (event.key === "Escape") finish(false);
            }

            cancelButton.addEventListener("click", () => finish(false));
            confirmButton.addEventListener("click", () => finish(true));

            overlay.addEventListener("click", event => {
                if (event.target === overlay) finish(false);
            });

            document.addEventListener("keydown", onKeyDown);
            cancelButton.focus();
        });
    }

    // ==================================================
    // 4. BOOKING STORAGE AND MIGRATION
    // ==================================================

    function migrateOldBookings() {
        const oldBookings = readStorage("qonaqBookings", []);

        if (!Array.isArray(oldBookings)) return;

        const myBookings = [];
        const otherBookings = [];

        oldBookings.forEach(booking => {
            const owner = (
                booking.ownerEmail ||
                booking.email ||
                ""
            ).trim().toLowerCase();

            if (owner === sessionEmail) {
                myBookings.push({
                    ...booking,
                    ownerEmail: sessionEmail
                });
            } else {
                otherBookings.push(booking);
            }
        });

        if (!myBookings.length) return;

        const current = readStorage(bookingsKey, []);
        const safeCurrent = Array.isArray(current) ? current : [];

        myBookings.forEach(booking => {
            const exists = safeCurrent.some(item =>
                booking.orderNumber &&
                item.orderNumber === booking.orderNumber
            );

            if (!exists) safeCurrent.push(booking);
        });

        try {
            localStorage.setItem(
                bookingsKey,
                JSON.stringify(safeCurrent)
            );

            localStorage.setItem(
                "qonaqBookings",
                JSON.stringify(otherBookings)
            );
        } catch (error) {
            console.error("Booking migration error:", error);
        }
    }

    migrateOldBookings();

    let bookings = readStorage(bookingsKey, []);

    if (!Array.isArray(bookings)) bookings = [];

    bookings = bookings.filter(booking =>
        (booking.ownerEmail || "").trim().toLowerCase() === sessionEmail
    );

    function saveBookings() {
        localStorage.setItem(
            bookingsKey,
            JSON.stringify(bookings)
        );
    }

    // ==================================================
    // 5. PROFILE
    // ==================================================

    // Аватар хранится отдельно для каждого вошедшего пользователя.
    const avatarStorageKey = "qonaqAvatar_" + encodeURIComponent(sessionEmail);

    function getAvatar() {
        return localStorage.getItem(avatarStorageKey) || "";
    }

    function renderProfile() {
        const fullName = [
            user.firstName,
            user.lastName
        ].filter(Boolean).join(" ");

        setText("profileName", fullName || "Гость Qonaq");
        setText("profileEmail", sessionEmail);
        setText("userFullName", fullName || "—");
        setText("userEmail", sessionEmail);
        setText("userPhone", user.phone || "—");

        const avatar = document.getElementById("profileAvatar");
        if (!avatar) return;

        const initial = user.firstName
            ? user.firstName.trim().charAt(0).toUpperCase()
            : "Q";
        const savedAvatar = getAvatar();

        let initialElement = document.getElementById("profileAvatarInitial");
        if (!initialElement) {
            initialElement = createElement("span", "", initial);
            initialElement.id = "profileAvatarInitial";
            avatar.replaceChildren(initialElement);
        }
        initialElement.textContent = initial;
        initialElement.hidden = Boolean(savedAvatar);

        let avatarImage = avatar.querySelector("img");
        if (savedAvatar) {
            if (!avatarImage) {
                avatarImage = createElement("img");
                avatarImage.alt = "Аватар профиля";
                avatarImage.loading = "eager";
                avatar.prepend(avatarImage);
            }
            avatarImage.src = savedAvatar;
            avatarImage.hidden = false;
        } else if (avatarImage) {
            avatarImage.remove();
        }
    }

    function addAvatarStyles() {
        if (document.getElementById("qonaqAvatarStyles")) return;

        const style = document.createElement("style");
        style.id = "qonaqAvatarStyles";
        style.textContent = `
            .profile-avatar-wrapper {
                position: relative;
                width: 104px;
                height: 104px;
                flex: 0 0 104px;
            }
            .profile-avatar-wrapper .profile-avatar {
                width: 100%;
                height: 100%;
                overflow: hidden;
                display: grid;
                place-items: center;
                border-radius: 50%;
                position: relative;
            }
            .profile-avatar-wrapper .profile-avatar img {
                display: block;
                width: 100%;
                height: 100%;
                object-fit: cover;
                border-radius: 50%;
            }
            .profile-avatar-wrapper .profile-avatar #profileAvatarInitial {
                font-family: "Playfair Display", serif;
                font-size: 42px;
                color: #e2c184;
            }
            .avatar-upload-button {
                position: absolute;
                right: 0;
                bottom: 0;
                z-index: 2;
                width: 34px;
                height: 34px;
                display: grid;
                place-items: center;
                border: 2px solid #14231a;
                border-radius: 50%;
                color: #17251b;
                background: #d7b56d;
                cursor: pointer;
                transition: transform .2s ease, background .2s ease;
            }
            .avatar-upload-button:hover {
                transform: scale(1.08);
                background: #e8cb8d;
            }
            @media (max-width: 600px) {
                .profile-avatar-wrapper {
                    width: 88px;
                    height: 88px;
                    flex-basis: 88px;
                }
            }
        `;
        document.head.appendChild(style);
    }

    function compressAvatar(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(new Error("Не удалось прочитать файл."));
            reader.onload = () => {
                const image = new Image();
                image.onerror = () => reject(new Error("Не удалось открыть изображение."));
                image.onload = () => {
                    const maxSize = 600;
                    const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
                    const canvas = document.createElement("canvas");
                    canvas.width = Math.max(1, Math.round(image.width * scale));
                    canvas.height = Math.max(1, Math.round(image.height * scale));

                    const context = canvas.getContext("2d");
                    if (!context) {
                        reject(new Error("Браузер не смог обработать изображение."));
                        return;
                    }

                    context.drawImage(image, 0, 0, canvas.width, canvas.height);
                    resolve(canvas.toDataURL("image/jpeg", 0.82));
                };
                image.src = String(reader.result);
            };
            reader.readAsDataURL(file);
        });
    }

    function setupAvatarUpload() {
        addAvatarStyles();

        const uploadButton = document.getElementById("avatarUploadButton");
        const fileInput = document.getElementById("avatarFileInput");
        if (!uploadButton || !fileInput) return;

        uploadButton.addEventListener("click", () => fileInput.click());

        fileInput.addEventListener("change", async () => {
            const file = fileInput.files && fileInput.files[0];
            if (!file) return;

            const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
            if (!allowedTypes.includes(file.type)) {
                notify("Выберите изображение в формате JPG, PNG или WEBP.", "error");
                fileInput.value = "";
                return;
            }

            if (file.size > 8 * 1024 * 1024) {
                notify("Размер фотографии не должен превышать 8 МБ.", "error");
                fileInput.value = "";
                return;
            }

            try {
                const compressedAvatar = await compressAvatar(file);
                localStorage.setItem(avatarStorageKey, compressedAvatar);
                renderProfile();
                notify("Фотография профиля обновлена.");
            } catch (error) {
                console.error("Avatar upload error:", error);
                notify("Не удалось сохранить фотографию. Попробуйте другое изображение.", "error");
            } finally {
                fileInput.value = "";
            }
        });
    }

    renderProfile();
    setupAvatarUpload();
        // ==================================================
    // 6. EDIT PROFILE
    // ==================================================

    const editProfileBtn = document.getElementById("editProfileBtn");
    const profileModal = document.getElementById("profileModal");
    const closeProfileModal = document.getElementById("closeProfileModal");
    const profileEditForm = document.getElementById("profileEditForm");

    const editFirstName = document.getElementById("editFirstName");
    const editLastName = document.getElementById("editLastName");
    const editPhone = document.getElementById("editPhone");

    if (editProfileBtn && profileModal) {
        editProfileBtn.addEventListener("click", () => {
            if (editFirstName) editFirstName.value = user.firstName || "";
            if (editLastName) editLastName.value = user.lastName || "";
            if (editPhone) editPhone.value = user.phone || "";

            profileModal.classList.add("active");
        });
    }

    function closeProfileWindow() {
        if (profileModal) profileModal.classList.remove("active");
    }

    if (closeProfileModal) {
        closeProfileModal.addEventListener("click", closeProfileWindow);
    }

    if (profileModal) {
        profileModal.addEventListener("click", event => {
            if (event.target === profileModal) closeProfileWindow();
        });
    }

    if (profileEditForm) {
        profileEditForm.addEventListener("submit", event => {
            event.preventDefault();

            const firstName = editFirstName?.value.trim() || "";
            const lastName = editLastName?.value.trim() || "";
            const phone = editPhone?.value.trim() || "";

            if (!firstName || !lastName || !phone) {
                notify("Заполните все поля.", "error");
                return;
            }

            const updatedUser = {
                ...user,
                firstName,
                lastName,
                phone,
                email: sessionEmail
            };

            try {
                localStorage.setItem(
                    "qonaqUser",
                    JSON.stringify(updatedUser)
                );

                Object.assign(user, updatedUser);

                renderProfile();
                closeProfileWindow();

                notify("Профиль успешно обновлён.");
            } catch (error) {
                console.error("Profile save error:", error);
                notify("Не удалось сохранить профиль.", "error");
            }
        });
    }

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeProfileWindow();
    });

    // ==================================================
    // 7. STATISTICS
    // ==================================================

    function updateStatistics() {
        const totalSpent = bookings.reduce(
            (sum, booking) => sum + Number(booking.total || 0),
            0
        );

        const cities = new Set(
            bookings.map(booking => booking.city).filter(Boolean)
        );

        setText("totalBookings", bookings.length);
        setText("totalSpent", formatPrice(totalSpent));
        setText("totalCities", cities.size);
    }

    updateStatistics();

    // ==================================================
    // 8. FAVORITE HOTELS
    // ==================================================

    const favoritesList = document.getElementById("favoritesList");

    function getFavoriteHotels() {
        const data = readStorage(favoritesKey, []);
        return Array.isArray(data) ? data : [];
    }

    function showEmptyFavorites() {
        if (!favoritesList) return;

        favoritesList.innerHTML = "";

        const empty = createElement("div", "empty-bookings");

        const icon = createElement("i", "");
        icon.className = "fa-regular fa-heart";

        const heading = createElement(
            "h3",
            "",
            "Пока нет избранных отелей"
        );

        const description = createElement(
            "p",
            "",
            "Нажимайте на сердечки в каталоге, чтобы сохранять понравившиеся места."
        );

        const link = createElement("a", "btn btn-primary", "Открыть каталог");
        link.href = "hotels.html";

        empty.append(icon, heading, description, link);
        favoritesList.appendChild(empty);
    }

    function renderFavorites() {
        if (!favoritesList) return;

        favoritesList.innerHTML = "";

        const favoriteHotels = getFavoriteHotels();

        if (!favoriteHotels.length) {
            showEmptyFavorites();
            return;
        }

        favoriteHotels.forEach(hotel => {
            const card = createElement("article", "favorite-card");

            const image = createElement("img");
            image.src = hotel.image || "";
            image.alt = hotel.name || "Отель";
            image.loading = "lazy";

            const info = createElement("div", "favorite-card-info");

            const city = createElement(
                "span",
                "section-label",
                hotel.city || ""
            );

            const name = createElement("h3", "", hotel.name || "Отель");

            const rating = createElement("p", "", hotel.rating || "");

            const price = createElement(
                "strong",
                "",
                formatPrice(hotel.price) + " / ночь"
            );

            const link = createElement("a", "btn btn-primary", "Подробнее");
            link.href = hotel.url || "hotels.html";

            const removeButton = createElement(
                "button",
                "favorite-remove"
            );

            removeButton.type = "button";
            removeButton.innerHTML =
                '<i class="fa-solid fa-heart-crack"></i> Удалить из избранного';

            removeButton.addEventListener("click", () => {
                try {
                    const updated = getFavoriteHotels().filter(
                        item => item.id !== hotel.id
                    );

                    localStorage.setItem(
                        favoritesKey,
                        JSON.stringify(updated)
                    );

                    renderFavorites();
                    notify("Отель удалён из избранного.");
                } catch (error) {
                    console.error("Favorite removal error:", error);
                    notify("Не удалось удалить отель.", "error");
                }
            });

            info.append(
                city,
                name,
                rating,
                price,
                link,
                removeButton
            );

            card.append(image, info);
            favoritesList.appendChild(card);
        });
    }

    renderFavorites();

    // ==================================================
    // 9. BOOKING DETAILS MODAL
    // ==================================================

    function addModalStyles() {
        if (document.getElementById("qonaqBookingModalStyles")) return;

        const style = document.createElement("style");
        style.id = "qonaqBookingModalStyles";

        style.textContent = `
            .qonaq-booking-modal {
                position:fixed;
                inset:0;
                z-index:10000;
                display:flex;
                align-items:center;
                justify-content:center;
                padding:18px;
                background:rgba(0,0,0,.82);
                backdrop-filter:blur(10px);
                opacity:0;
                visibility:hidden;
                transition:.25s ease;
            }

            .qonaq-booking-modal.active {
                opacity:1;
                visibility:visible;
            }

            .qonaq-booking-window {
                position:relative;
                width:100%;
                max-width:680px;
                max-height:88vh;
                overflow-y:auto;
                padding:32px;
                color:#f1eee5;
                background:linear-gradient(145deg,#1b2b21,#0d1912);
                border:1px solid rgba(215,181,109,.3);
                border-radius:20px;
                box-shadow:0 25px 80px rgba(0,0,0,.55);
                transform:translateY(15px);
                transition:.25s ease;
            }

            .qonaq-booking-modal.active .qonaq-booking-window {
                transform:translateY(0);
            }

            .qonaq-booking-window h2 {
                margin:12px 45px 8px 0;
                color:#f1eee5;
                font-family:"Playfair Display",serif;
                font-size:30px;
            }

            .qonaq-booking-window .qonaq-modal-subtitle {
                margin:0 0 24px;
                color:#aab5aa;
                font-size:13px;
            }

            .qonaq-booking-close {
                position:absolute;
                top:22px;
                right:22px;
                width:40px;
                height:40px;
                color:#d7b56d;
                background:rgba(215,181,109,.08);
                border:1px solid rgba(215,181,109,.25);
                border-radius:10px;
                cursor:pointer;
                font-size:18px;
            }

            .qonaq-booking-hotel {
                display:flex;
                align-items:center;
                gap:16px;
                padding:15px;
                margin-bottom:22px;
                background:rgba(255,255,255,.035);
                border:1px solid rgba(255,255,255,.08);
                border-radius:13px;
            }

            .qonaq-booking-hotel img {
                width:90px;
                height:80px;
                flex-shrink:0;
                object-fit:cover;
                border-radius:10px;
            }

            .qonaq-booking-hotel h3 {
                margin:0 0 7px;
                color:#e6c98d;
                font-family:"Playfair Display",serif;
                font-size:19px;
            }

            .qonaq-booking-hotel p {
                margin:0;
                color:#aab5aa;
                font-size:13px;
            }

            .qonaq-booking-section-title {
                margin:24px 0 8px;
                color:#d7b56d;
                font-size:11px;
                font-weight:700;
                letter-spacing:1.5px;
                text-transform:uppercase;
            }

            .qonaq-booking-rows {
                border-top:1px solid rgba(255,255,255,.1);
            }

            .qonaq-booking-row {
                display:flex;
                justify-content:space-between;
                align-items:flex-start;
                gap:18px;
                padding:13px 2px;
                border-bottom:1px solid rgba(255,255,255,.07);
            }

            .qonaq-booking-row span {
                color:#9eaaa0;
                font-size:13px;
            }

            .qonaq-booking-row strong {
                max-width:58%;
                color:#eeeae0;
                font-size:13px;
                font-weight:600;
                text-align:right;
                overflow-wrap:anywhere;
            }

            .qonaq-booking-row.total {
                margin-top:9px;
                padding:17px 13px;
                background:rgba(215,181,109,.09);
                border:1px solid rgba(215,181,109,.23);
                border-radius:10px;
            }

            .qonaq-booking-row.total span,
            .qonaq-booking-row.total strong {
                color:#e5c583;
                font-weight:700;
            }

            .qonaq-booking-row.total strong {
                font-size:18px;
            }

            .booking-details-button {
                display:inline-flex;
                align-items:center;
                justify-content:center;
                gap:8px;
                min-height:42px;
                padding:0 15px;
                color:#e2c184;
                background:rgba(215,181,109,.08);
                border:1px solid rgba(215,181,109,.35);
                border-radius:10px;
                font:600 12px "DM Sans",sans-serif;
                cursor:pointer;
                transition:.2s ease;
            }

            .booking-details-button:hover {
                background:rgba(215,181,109,.18);
                transform:translateY(-2px);
            }

            @media(max-width:600px) {
                .qonaq-booking-window {
                    padding:25px 17px;
                    max-height:91vh;
                }

                .qonaq-booking-window h2 {
                    font-size:25px;
                }

                .qonaq-booking-hotel img {
                    width:72px;
                    height:68px;
                }

                .qonaq-booking-row {
                    gap:10px;
                }

                .qonaq-booking-row span,
                .qonaq-booking-row strong {
                    font-size:12px;
                }
            }
        `;

        document.head.appendChild(style);
    }

    function closeBookingDetails() {
        const modal = document.getElementById("qonaqBookingDetails");

        if (modal) modal.classList.remove("active");

        document.body.classList.remove("qonaq-modal-open");
    }

    function createBookingDetailsModal() {
        let modal = document.getElementById("qonaqBookingDetails");

        if (modal) return modal;

        addModalStyles();

        modal = createElement("div", "qonaq-booking-modal");
        modal.id = "qonaqBookingDetails";

        const windowElement = createElement(
            "div",
            "qonaq-booking-window"
        );

        windowElement.setAttribute("role", "dialog");
        windowElement.setAttribute("aria-modal", "true");
        windowElement.setAttribute("aria-labelledby", "qonaqBookingTitle");

        const closeButton = createElement("button", "qonaq-booking-close");
        closeButton.type = "button";
        closeButton.setAttribute("aria-label", "Закрыть");
        closeButton.innerHTML = '<i class="fa-solid fa-xmark"></i>';

        closeButton.addEventListener("click", closeBookingDetails);

        const label = createElement(
            "div",
            "section-label",
            "QONAQ RESERVATION"
        );

        const title = createElement(
            "h2",
            "",
            "Детали бронирования"
        );
        title.id = "qonaqBookingTitle";

        const subtitle = createElement(
            "p",
            "qonaq-modal-subtitle",
            "Полная информация о вашем путешествии."
        );

        const content = createElement("div", "");
        content.id = "qonaqBookingDetailsContent";

        windowElement.append(
            closeButton,
            label,
            title,
            subtitle,
            content
        );

        modal.appendChild(windowElement);

        modal.addEventListener("click", event => {
            if (event.target === modal) closeBookingDetails();
        });

        document.body.appendChild(modal);

        return modal;
    }
        function addBookingRow(container, label, value, isTotal = false) {
        const row = createElement(
            "div",
            "qonaq-booking-row" + (isTotal ? " total" : "")
        );

        const name = createElement("span", "", label);
        const data = createElement("strong", "", safeText(value));

        row.append(name, data);
        container.appendChild(row);
    }

    function getTransferInfo(booking) {
        const transfer = booking.transfer || booking.transport || null;

        if (!transfer) {
            return {
                name: booking.transferName || booking.vehicleName || "Без трансфера",
                serviceClass: booking.transferClass || booking.serviceClass || "—",
                capacity: booking.transferCapacity || booking.capacity || "—",
                price: booking.transferPrice || 0
            };
        }

        if (typeof transfer === "string") {
            return {
                name: transfer,
                serviceClass: booking.transferClass || "—",
                capacity: booking.transferCapacity || "—",
                price: booking.transferPrice || 0
            };
        }

        return {
            name:
                transfer.name ||
                transfer.vehicleName ||
                transfer.type ||
                "Трансфер",

            serviceClass:
                transfer.className ||
                transfer.serviceClass ||
                transfer.class ||
                booking.transferClass ||
                "—",

            capacity:
                transfer.capacity ||
                transfer.seats ||
                booking.transferCapacity ||
                "—",

            price:
                booking.transferPrice ||
                transfer.price ||
                0
        };
    }

    function showBookingDetails(booking) {
        const modal = createBookingDetailsModal();

        const content = document.getElementById(
            "qonaqBookingDetailsContent"
        );

        content.innerHTML = "";

        // Hotel information

        const hotel = createElement("div", "qonaq-booking-hotel");

        const image = createElement("img");
        image.src = booking.image || "";
        image.alt = booking.hotelName || "Отель";

        const hotelInfo = createElement("div");

        const hotelName = createElement(
            "h3",
            "",
            safeText(booking.hotelName, "Отель")
        );

        const hotelCity = createElement(
            "p",
            "",
            safeText(booking.city, "Место не указано")
        );

        hotelInfo.append(hotelName, hotelCity);
        hotel.append(image, hotelInfo);

        content.appendChild(hotel);

        // Reservation information

        const reservationTitle = createElement(
            "div",
            "qonaq-booking-section-title",
            "Информация о проживании"
        );

        const reservationRows = createElement("div", "qonaq-booking-rows");

        addBookingRow(
            reservationRows,
            "Номер заказа",
            booking.orderNumber
        );

        addBookingRow(
            reservationRows,
            "Заезд",
            formatDate(booking.checkIn)
        );

        addBookingRow(
            reservationRows,
            "Выезд",
            formatDate(booking.checkOut)
        );

        addBookingRow(
            reservationRows,
            "Количество ночей",
            booking.nights
        );

        addBookingRow(
            reservationRows,
            "Количество гостей",
            booking.guests
        );

        content.append(reservationTitle, reservationRows);

        // Transfer information

        const transfer = getTransferInfo(booking);

        const transferTitle = createElement(
            "div",
            "qonaq-booking-section-title",
            "Трансфер"
        );

        const transferRows = createElement("div", "qonaq-booking-rows");

        addBookingRow(transferRows, "Транспорт", transfer.name);
        addBookingRow(transferRows, "Класс обслуживания", transfer.serviceClass);

        addBookingRow(
            transferRows,
            "Количество мест",
            transfer.capacity === "—"
                ? "—"
                : `${transfer.capacity} мест`
        );

        addBookingRow(
            transferRows,
            "Стоимость трансфера",
            formatPrice(transfer.price)
        );

        content.append(transferTitle, transferRows);

        // Guest contact information

        const contactTitle = createElement(
            "div",
            "qonaq-booking-section-title",
            "Контактные данные"
        );

        const contactRows = createElement("div", "qonaq-booking-rows");

        addBookingRow(
            contactRows,
            "Имя",
            booking.firstName || booking.name
        );

        addBookingRow(
            contactRows,
            "Фамилия",
            booking.lastName || booking.surname
        );

        addBookingRow(
            contactRows,
            "Телефон",
            booking.phone
        );

        addBookingRow(
            contactRows,
            "Страна",
            booking.phoneCountry || booking.country
        );

        addBookingRow(
            contactRows,
            "Email",
            booking.email || booking.ownerEmail
        );

        content.append(contactTitle, contactRows);

        // Additional information

        const extraTitle = createElement(
            "div",
            "qonaq-booking-section-title",
            "Дополнительная информация"
        );

        const extraRows = createElement("div", "qonaq-booking-rows");

        addBookingRow(
            extraRows,
            "Особые пожелания",
            booking.specialRequests || booking.wishes
        );

        addBookingRow(
            extraRows,
            "Статус",
            booking.status || "Демо-заявка"
        );

        addBookingRow(
            extraRows,
            "Дата оформления",
            formatDateTime(booking.createdAt || booking.bookingDate)
        );

        content.append(extraTitle, extraRows);

        // Total price

        const totalRows = createElement("div", "qonaq-booking-rows");

        addBookingRow(
            totalRows,
            "Итоговая стоимость",
            formatPrice(booking.total),
            true
        );

        content.appendChild(totalRows);

        modal.classList.add("active");
        document.body.classList.add("qonaq-modal-open");
    }

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeBookingDetails();
    });

    // ==================================================
    // 10. EMPTY BOOKINGS
    // ==================================================

    const bookingsList = document.getElementById("bookingsList");

    function showEmptyBookings() {
        if (!bookingsList) return;

        const empty = createElement("div", "empty-bookings");

        const icon = createElement("i", "");
        icon.className = "fa-solid fa-suitcase-rolling";

        const heading = createElement(
            "h3",
            "",
            "Пока нет бронирований"
        );

        const description = createElement(
            "p",
            "",
            "Выберите отель и спланируйте своё следующее путешествие."
        );

        const link = createElement("a", "btn btn-primary", "Найти отель");
        link.href = "hotels.html";

        empty.append(icon, heading, description, link);
        bookingsList.appendChild(empty);
    }

    // ==================================================
    // 11. DELETE BOOKING
    // ==================================================

    async function deleteBooking(orderNumber) {
        const confirmed = await askConfirm(
            "Вы действительно хотите удалить это бронирование? Это действие нельзя отменить.",
            "Удалить бронирование?"
        );

        if (!confirmed) return;

        const originalBookings = [...bookings];

        bookings = bookings.filter(
            booking => booking.orderNumber !== orderNumber
        );

        if (bookings.length === originalBookings.length) {
            notify("Не удалось найти это бронирование.", "error");
            return;
        }

        try {
            saveBookings();
            updateStatistics();
            renderBookings();

            notify("Бронирование успешно удалено.");
        } catch (error) {
            console.error("Delete booking error:", error);

            bookings = originalBookings;

            notify("Не удалось удалить бронирование.", "error");

            updateStatistics();
            renderBookings();
        }
    }

    // ==================================================
    // 12. RENDER BOOKINGS
    // ==================================================

    function renderBookings() {
        if (!bookingsList) return;

        bookingsList.innerHTML = "";

        if (!bookings.length) {
            showEmptyBookings();
            return;
        }

        bookings.forEach(booking => {
            const card = createElement("article", "account-booking");

            const image = createElement("img");
            image.src = booking.image || "";
            image.alt = booking.hotelName || "Отель";
            image.loading = "lazy";

            const info = createElement("div", "account-booking-info");

            const order = createElement(
                "span",
                "booking-order",
                booking.orderNumber || "Заказ Qonaq"
            );

            const title = createElement(
                "h3",
                "",
                booking.hotelName || "Отель"
            );

            const city = createElement(
                "p",
                "",
                "Место: " + (booking.city || "—")
            );

            const dates = createElement(
                "p",
                "",
                "Проживание: " +
                formatDate(booking.checkIn) +
                " — " +
                formatDate(booking.checkOut)
            );

            const guests = createElement(
                "p",
                "",
                "Гости: " + (booking.guests || "—")
            );

            info.append(order, title, city, dates, guests);

            const price = createElement("div", "booking-card-price");

            const amount = createElement(
                "strong",
                "",
                formatPrice(booking.total)
            );

            const status = createElement(
                "span",
                "booking-status",
                booking.status || "Демо-заявка"
            );

            // View booking details

            const detailsButton = createElement(
                "button",
                "booking-details-button"
            );

            detailsButton.type = "button";

            detailsButton.innerHTML =
                '<i class="fa-regular fa-eye"></i> Посмотреть данные';

            detailsButton.addEventListener("click", () => {
                showBookingDetails(booking);
            });

            // Delete booking

            const deleteButton = createElement(
                "button",
                "booking-delete"
            );

            deleteButton.type = "button";

            deleteButton.innerHTML =
                '<i class="fa-solid fa-trash-can"></i> Удалить';

            deleteButton.addEventListener("click", () => {
                deleteBooking(booking.orderNumber);
            });

            price.append(
                amount,
                status,
                detailsButton,
                deleteButton
            );

            card.append(image, info, price);

            bookingsList.appendChild(card);
        });
    }

    // ==================================================
    // 13. INITIALIZATION
    // ==================================================

    renderBookings();

    console.log("Qonaq account loaded for:", sessionEmail);
});