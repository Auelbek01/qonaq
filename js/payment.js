
document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. NOTIFICATIONS
    // ==========================================

    function notify(message, type = "success") {
        if (window.QonaqToast) {
            window.QonaqToast.show(message, type);
        } else {
            console.warn("QonaqToast is not loaded:", message);
        }
    }

    // ==========================================
    // 2. CHECK CONTAINER AND USER
    // ==========================================

    const container = document.querySelector(".booking-container");

    if (!container) return;

    const sessionEmail = (
        localStorage.getItem("qonaqSession") || ""
    ).trim().toLowerCase();

    if (!sessionEmail) {
        container.innerHTML = `
            <div class="booking-success">
                <h1>Необходимо войти в аккаунт</h1>
                <p>Войдите, чтобы продолжить оплату.</p>
                <a href="login.html" class="btn btn-primary">Войти</a>
            </div>
        `;
        return;
    }

    const pendingKey =
        "qonaqPendingBooking_" + encodeURIComponent(sessionEmail);

    let booking = null;

    try {
        booking = JSON.parse(localStorage.getItem(pendingKey));
    } catch {
        booking = null;
    }

    // ==========================================
    // 3. SUPPORT OLD PENDING BOOKING
    // ==========================================

    if (!booking) {
        try {
            const legacy = JSON.parse(
                localStorage.getItem("qonaqPendingBooking")
            );

            if (
                legacy &&
                (
                    (legacy.ownerEmail || "").toLowerCase() === sessionEmail ||
                    (
                        !legacy.ownerEmail &&
                        (legacy.email || "").toLowerCase() === sessionEmail
                    )
                )
            ) {
                booking = {
                    ...legacy,
                    ownerEmail: sessionEmail
                };

                localStorage.setItem(
                    pendingKey,
                    JSON.stringify(booking)
                );

                localStorage.removeItem("qonaqPendingBooking");
            }
        } catch {
            booking = null;
        }
    }

    // ==========================================
    // 4. VALIDATE BOOKING
    // ==========================================

    if (
        !booking ||
        (booking.ownerEmail || "").toLowerCase() !== sessionEmail ||
        !booking.orderNumber ||
        !Number.isFinite(Number(booking.total)) ||
        Number(booking.total) <= 0
    ) {
        container.innerHTML = `
            <div class="booking-success">
                <h1>Заказ не найден</h1>
                <p>Этот заказ отсутствует или принадлежит другому аккаунту.</p>
                <a href="hotels.html" class="btn btn-primary">
                    Вернуться к отелям
                </a>
            </div>
        `;
        return;
    }

    // ==========================================
    // 5. FORMATTERS
    // ==========================================

    function formatPrice(value) {
        return Number(value || 0).toLocaleString("ru-RU") + " ₸";
    }

    function formatDate(value) {
        if (!value) return "—";

        const date = new Date(value + "T00:00:00");

        if (Number.isNaN(date.getTime())) return "—";

        return date.toLocaleDateString("ru-RU");
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    // ==========================================
    // 6. TRANSFER INFORMATION
    // ==========================================

    const transfer = booking.transfer || null;

    const transferPrice = Number(
        booking.transferPrice ??
        transfer?.price ??
        0
    );

    const transferName = transfer
        ? transfer.name ||
          `${transfer.vehicleName || ""} · ${transfer.className || ""}`
        : "Без трансфера";

    const transferDescription = transfer
        ? `${transferName} (${transfer.capacity || "—"} мест)`
        : "Без трансфера";

    // ==========================================
    // 7. DISPLAY ORDER
    // ==========================================

    const paymentImage = document.getElementById("paymentImage");
    const paymentHotel = document.getElementById("paymentHotel");
    const paymentCity = document.getElementById("paymentCity");
    const paymentOrder = document.getElementById("paymentOrder");
    const paymentCheckin = document.getElementById("paymentCheckin");
    const paymentCheckout = document.getElementById("paymentCheckout");
    const paymentGuests = document.getElementById("paymentGuests");
    const paymentNights = document.getElementById("paymentNights");
    const paymentTotal = document.getElementById("paymentTotal");

    if (paymentImage) {
        paymentImage.src = booking.image || "";
        paymentImage.alt = booking.hotelName || "Отель";
    }

    if (paymentHotel) {
        paymentHotel.textContent = booking.hotelName || "";
    }

    if (paymentCity) {
        paymentCity.textContent = booking.city || "";
    }

    if (paymentOrder) {
        paymentOrder.textContent = booking.orderNumber;
    }

    if (paymentCheckin) {
        paymentCheckin.textContent = formatDate(booking.checkIn);
    }

    if (paymentCheckout) {
        paymentCheckout.textContent = formatDate(booking.checkOut);
    }

    if (paymentGuests) {
        paymentGuests.textContent = booking.guests;
    }

    if (paymentNights) {
        paymentNights.textContent = booking.nights;
    }

    if (paymentTotal) {
        paymentTotal.textContent = formatPrice(booking.total);
    }

    // DISPLAY TRANSFER ON PAYMENT PAGE

    const paymentTransfer = document.getElementById("paymentTransfer");
    const paymentTransferPrice =
        document.getElementById("paymentTransferPrice");

    if (paymentTransfer) {
        paymentTransfer.textContent = transferDescription;
    }

    if (paymentTransferPrice) {
        paymentTransferPrice.textContent = formatPrice(transferPrice);
    }

    // ==========================================
    // 8. CARD INPUTS
    // ==========================================

    const cardHolderInput = document.getElementById("cardHolder");
    const cardNumberInput = document.getElementById("cardNumber");
    const expiryInput = document.getElementById("cardExpiry");
    const cvvInput = document.getElementById("cardCvv");

    // CARD NUMBER FORMATTING

    if (cardNumberInput) {
        cardNumberInput.addEventListener("input", () => {
            const digits = cardNumberInput.value
                .replace(/\D/g, "")
                .slice(0, 16);

            cardNumberInput.value =
                digits.match(/.{1,4}/g)?.join(" ") || "";
        });
    }

    // EXPIRY FORMATTING

    if (expiryInput) {
        expiryInput.addEventListener("input", () => {
            let digits = expiryInput.value
                .replace(/\D/g, "")
                .slice(0, 4);

            if (digits.length > 2) {
                digits = digits.slice(0, 2) + "/" + digits.slice(2);
            }

            expiryInput.value = digits;
        });
    }

    // CVV FORMATTING

    if (cvvInput) {
        cvvInput.addEventListener("input", () => {
            cvvInput.value = cvvInput.value
                .replace(/\D/g, "")
                .slice(0, 3);
        });
    }

    // ==========================================
    // 9. PAYMENT METHOD
    // ==========================================

    const paymentRadios = document.querySelectorAll(
        'input[name="paymentMethod"]'
    );

    const cardDetails = document.getElementById("cardDetails");
    const qrDetails = document.getElementById("qrDetails");

    function updatePaymentMethod() {
        const selected = document.querySelector(
            'input[name="paymentMethod"]:checked'
        );

        const isCard = selected &&
            selected.value === "Демо-оплата картой";

        if (cardDetails) cardDetails.hidden = !isCard;
        if (qrDetails) qrDetails.hidden = isCard;

        if (cardHolderInput) cardHolderInput.required = isCard;
        if (cardNumberInput) cardNumberInput.required = isCard;
        if (expiryInput) expiryInput.required = isCard;
        if (cvvInput) cvvInput.required = isCard;
    }

    paymentRadios.forEach(radio => {
        radio.addEventListener("change", updatePaymentMethod);
    });

    updatePaymentMethod();

    // ==========================================
    // 10. PAYMENT FORM
    // ==========================================

    const paymentForm = document.getElementById("paymentForm");

    if (!paymentForm) {
        console.error("Payment form was not found.");
        return;
    }

    paymentForm.addEventListener("submit", event => {

        event.preventDefault();

        if (!paymentForm.reportValidity()) return;

        const selectedMethod = document.querySelector(
            'input[name="paymentMethod"]:checked'
        );

        if (!selectedMethod) {
            notify("Выберите способ оплаты.", "error");
            return;
        }

        // ======================================
        // 11. CARD VALIDATION
        // ======================================

        if (selectedMethod.value === "Демо-оплата картой") {

            const holder = cardHolderInput?.value.trim() || "";
            const cardNumber = cardNumberInput?.value.replace(/\D/g, "") || "";
            const expiry = expiryInput?.value.trim() || "";
            const cvv = cvvInput?.value.trim() || "";

            if (!holder) {
                notify("Введите имя владельца карты.", "error");
                cardHolderInput?.focus();
                return;
            }

            if (cardNumber.length !== 16) {
                notify("Номер карты должен содержать 16 цифр.", "error");
                cardNumberInput?.focus();
                return;
            }

            if (!/^\d{2}\/\d{2}$/.test(expiry)) {
                notify("Введите срок действия в формате MM/YY.", "error");
                expiryInput?.focus();
                return;
            }

            const [month, year] = expiry.split("/").map(Number);

            const now = new Date();
            const currentYear = now.getFullYear() % 100;
            const currentMonth = now.getMonth() + 1;

            if (
                month < 1 ||
                month > 12 ||
                year < currentYear ||
                (year === currentYear && month < currentMonth)
            ) {
                notify("Укажите корректный срок действия карты.", "error");
                expiryInput?.focus();
                return;
            }

            if (cvv.length !== 3) {
                notify("CVV должен содержать 3 цифры.", "error");
                cvvInput?.focus();
                return;
            }
        }

        // ======================================
        // 12. PROCESS PAYMENT
        // ======================================

        const payButton = document.getElementById("payButton");

        if (payButton) {
            payButton.disabled = true;
            payButton.innerHTML =
                'Обработка... <i class="fa-solid fa-spinner fa-spin"></i>';
        }

        try {

            // RECHECK CURRENT ACCOUNT

            const currentSession = (
                localStorage.getItem("qonaqSession") || ""
            ).trim().toLowerCase();

            if (currentSession !== sessionEmail) {
                throw new Error(
                    "Аккаунт изменился. Войдите заново."
                );
            }

            // UPDATE BOOKING

            booking.paymentMethod = selectedMethod.value;
            booking.paymentStatus = "paid";
            booking.status = "Оплачено (демо)";
            booking.paidAt = new Date().toISOString();

            // ==================================
            // 13. SAVE BOOKING HISTORY
            // ==================================

            const bookingsKey =
                "qonaqBookings_" + encodeURIComponent(sessionEmail);

            let bookings = [];

            try {
                bookings = JSON.parse(
                    localStorage.getItem(bookingsKey) || "[]"
                );

                if (!Array.isArray(bookings)) {
                    bookings = [];
                }
            } catch {
                bookings = [];
            }

            const alreadyExists = bookings.some(
                item => item.orderNumber === booking.orderNumber
            );

            if (!alreadyExists) {
                bookings.unshift(booking);
            } else {
                bookings = bookings.map(item =>
                    item.orderNumber === booking.orderNumber
                        ? booking
                        : item
                );
            }

            localStorage.setItem(
                bookingsKey,
                JSON.stringify(bookings)
            );

            // ==================================
            // 14. UPDATE USER PROFILE
            // ==================================

            const currentUser = JSON.parse(
                localStorage.getItem("qonaqUser") || "{}"
            );

            if (
                currentUser.email?.toLowerCase() === sessionEmail
            ) {
                localStorage.setItem(
                    "qonaqUser",
                    JSON.stringify({
                        ...currentUser,
                        firstName: booking.firstName,
                        lastName: booking.lastName,
                        phone: booking.phone
                    })
                );
            }

            // REMOVE PENDING ORDER

            localStorage.removeItem(pendingKey);

            // ==================================
            // 15. SUCCESS SCREEN
            // ==================================

            
            // ==================================
            // 15. PREMIUM SUCCESS SCREEN
            // ==================================

            const hotelImageHTML = booking.image
                ? `
                    <img
                        class="success-hotel-image"
                        src="${escapeHTML(booking.image)}"
                        alt="${escapeHTML(booking.hotelName)}"
                        onerror="this.style.display='none'"
                    >
                `
                : `
                    <div class="success-hotel-placeholder">
                        <i class="fa-solid fa-hotel"></i>
                    </div>
                `;

            const accommodationPrice = Number(
                booking.accommodationTotal || 0
            );

            container.innerHTML = `
                <section class="booking-success">

                    <div class="success-top">

                        <div class="success-icon">
                            <i class="fa-solid fa-check"></i>
                        </div>

                        <span class="success-status">
                            <i class="fa-solid fa-circle-check"></i>
                            PAYMENT CONFIRMED
                        </span>

                        <h1>
                            Бронирование <em>подтверждено!</em>
                        </h1>

                        <p class="success-description">
                            Спасибо, ${escapeHTML(booking.firstName)}!
                            Демонстрационная оплата прошла успешно.
                            Ваш заказ сохранён в личном кабинете.
                        </p>

                    </div>

                    <div class="success-order-number">

                        <div>
                            <span>НОМЕР ВАШЕГО ЗАКАЗА</span>
                            <strong>${escapeHTML(booking.orderNumber)}</strong>
                        </div>

                        <i class="fa-solid fa-ticket"></i>

                    </div>

                    <div class="success-hotel-card">

                        ${hotelImageHTML}

                        <div class="success-hotel-info">

                            <span class="success-hotel-label">
                                ВАШ ОТЕЛЬ
                            </span>

                            <h2>
                                ${escapeHTML(booking.hotelName)}
                            </h2>

                            <p>
                                <i class="fa-solid fa-location-dot"></i>
                                ${escapeHTML(booking.city)}
                            </p>

                        </div>

                    </div>

                    <div class="success-details-card">

                        <div class="success-section-heading">
                            <i class="fa-regular fa-calendar-check"></i>
                            <h2>Детали проживания</h2>
                        </div>

                        <div class="success-dates-grid">

                            <div class="success-date-box">
                                <span>ЗАЕЗД</span>
                                <strong>${formatDate(booking.checkIn)}</strong>
                            </div>

                            <div class="success-date-box">
                                <span>ВЫЕЗД</span>
                                <strong>${formatDate(booking.checkOut)}</strong>
                            </div>

                        </div>

                        <div class="success-detail-row">
                            <span>
                                <i class="fa-solid fa-users"></i>
                                Количество гостей
                            </span>
                            <strong>${escapeHTML(booking.guests)}</strong>
                        </div>

                        <div class="success-detail-row">
                            <span>
                                <i class="fa-solid fa-moon"></i>
                                Количество ночей
                            </span>
                            <strong>${escapeHTML(booking.nights)}</strong>
                        </div>

                        <div class="success-detail-row">
                            <span>
                                <i class="fa-solid fa-car"></i>
                                Трансфер
                            </span>
                            <strong>${escapeHTML(transferDescription)}</strong>
                        </div>

                        <div class="success-detail-row">
                            <span>
                                <i class="fa-solid fa-money-bill-transfer"></i>
                                Стоимость трансфера
                            </span>
                            <strong>${formatPrice(transferPrice)}</strong>
                        </div>

                        <div class="success-detail-row">
                            <span>
                                <i class="fa-regular fa-credit-card"></i>
                                Способ оплаты
                            </span>
                            <strong>${escapeHTML(booking.paymentMethod)}</strong>
                        </div>

                    </div>

                    <div class="success-payment-card">

                        <div class="success-section-heading">
                            <i class="fa-solid fa-receipt"></i>
                            <h2>Итоговая стоимость</h2>
                        </div>

                        <div class="success-price-row">
                            <span>Проживание</span>
                            <strong>${formatPrice(accommodationPrice)}</strong>
                        </div>

                        <div class="success-price-row">
                            <span>Трансфер</span>
                            <strong>${formatPrice(transferPrice)}</strong>
                        </div>

                        <div class="success-price-total">
                            <span>Итого оплачено (демо)</span>
                            <strong>${formatPrice(booking.total)}</strong>
                        </div>

                    </div>

                    <div class="success-demo-notice">

                        <i class="fa-solid fa-shield-halved"></i>

                        <div>
                            <strong>Демонстрационная оплата</strong>

                            <p>
                                Это учебная симуляция проекта Qonaq.
                                Реальное списание средств и подтверждение
                                бронирования отелем не выполнялись.
                            </p>
                        </div>

                    </div>

                    <div class="success-actions">

                        <a
                            href="account.html"
                            class="success-button"
                        >
                            Перейти в личный кабинет
                            <i class="fa-solid fa-arrow-right"></i>
                        </a>

                        <a
                            href="hotels.html"
                            class="success-secondary-button"
                        >
                            Вернуться к отелям
                        </a>

                    </div>

                    <div class="success-footer-label">
                        QONAQ · DISCOVER KAZAKHSTAN
                    </div>

                </section>
            `;

            document.title = "Бронирование подтверждено — Qonaq";


            document.title = "Оплата подтверждена — Qonaq";

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

            notify(
                "Демонстрационная оплата успешно завершена!",
                "success"
            );

        } catch (error) {

            console.error("Payment error:", error);

            notify(
                error.message || "Не удалось сохранить оплату.",
                "error"
            );

            if (payButton) {
                payButton.disabled = false;
                payButton.innerHTML = `
                    Подтвердить демо-оплату
                    <i class="fa-solid fa-arrow-right"></i>
                `;
            }
        }
    });

});
