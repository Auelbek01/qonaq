
document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. HOTEL DATABASE AND URL PARAMETERS
    // ==========================================

    const hotels = window.QonaqHotels || {};
    const params = new URLSearchParams(window.location.search);

    const hotelId = params.get("hotel");
    const hotel = hotels[hotelId];

    const form = document.getElementById("bookingForm");
    const container = document.querySelector(".booking-container");

    if (!hotel) {
        if (container) {
            container.innerHTML = `
                <div class="booking-error">
                    <h1>Отель не найден</h1>
                    <p>Пожалуйста, вернитесь в каталог и выберите отель.</p>
                    <a href="hotels.html" class="btn btn-primary">
                        Вернуться к отелям
                    </a>
                </div>
            `;
        }
        return;
    }

    if (!form) {
        console.error("Booking form was not found.");
        return;
    }


    // ==========================================
    // 2. HELPERS
    // ==========================================

    const getElement = (...ids) => {
        for (const id of ids) {
            const element = document.getElementById(id);
            if (element) return element;
        }

        return null;
    };

    const getValue = (...ids) => {
        const element = getElement(...ids);
        return element ? element.value.trim() : "";
    };

    const formatPrice = value =>
        Number(value).toLocaleString("ru-RU") + " ₸";

    function formatDate(value) {
        if (!value) return "—";

        const date = new Date(value + "T00:00:00");

        if (Number.isNaN(date.getTime())) return "—";

        return date.toLocaleDateString("ru-RU");
    }

    function readStorage(key, fallback = {}) {
        try {
            return JSON.parse(
                localStorage.getItem(key) || JSON.stringify(fallback)
            ) ?? fallback;
        } catch {
            return fallback;
        }
    }

    function notify(message, type = "success") {
        if (!window.QonaqToast) {
            alert(message);
            return;
        }

        if (
            type === "error" &&
            typeof window.QonaqToast.error === "function"
        ) {
            window.QonaqToast.error(message);
        } else if (
            typeof window.QonaqToast.success === "function"
        ) {
            window.QonaqToast.success(message);
        } else {
            alert(message);
        }
    }


    // ==========================================
    // 3. BOOKING INFORMATION
    // ==========================================

    const checkIn = params.get("checkIn");
    const checkOut = params.get("checkOut");

    const guests = Math.max(
        1,
        Math.min(40, Number(params.get("guests") || 1))
    );

    const arrival = checkIn
        ? new Date(checkIn + "T00:00:00")
        : null;

    const departure = checkOut
        ? new Date(checkOut + "T00:00:00")
        : null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (
        !arrival ||
        !departure ||
        Number.isNaN(arrival.getTime()) ||
        Number.isNaN(departure.getTime()) ||
        arrival < today ||
        departure <= arrival
    ) {
        alert("Некорректные даты проживания.");

        window.location.href =
            "hotel-details.html?id=" + encodeURIComponent(hotelId);

        return;
    }

    const nights = Math.round(
        (departure - arrival) / (1000 * 60 * 60 * 24)
    );

    // Если из страницы отеля передана итоговая стоимость,
    // используем её. Иначе рассчитываем по базовой цене.
    const urlTotal = Number(params.get("total"));

    const accommodationTotal =
        Number.isFinite(urlTotal) && urlTotal > 0
            ? urlTotal
            : nights * Number(hotel.price);


    // ==========================================
    // 4. HOTEL INFORMATION
    // ==========================================

    const image = getElement(
        "bookingImage",
        "hotelImage",
        "summaryImage"
    );

    const name = getElement(
        "bookingHotel",
        "hotelName",
        "summaryHotel"
    );

    const city = getElement(
        "bookingCity",
        "hotelCity",
        "summaryCity"
    );

    const rating = getElement(
        "bookingRating",
        "hotelRating",
        "summaryRating"
    );

    if (image) {
        image.src = hotel.photos?.[0] || "";
        image.alt = hotel.name;
    }

    if (name) name.textContent = hotel.name;
    if (city) city.textContent = hotel.city;
    if (rating) rating.textContent = hotel.rating || "—";


    // ==========================================
    // 5. BOOKING SUMMARY
    // ==========================================

    const checkInElement = getElement(
        "bookingCheckin",
        "checkInDate",
        "summaryCheckin"
    );

    const checkOutElement = getElement(
        "bookingCheckout",
        "checkOutDate",
        "summaryCheckout"
    );

    const guestsElement = getElement(
        "bookingGuests",
        "guestCount",
        "summaryGuests"
    );

    const nightsElement = getElement(
        "bookingNights",
        "nightCount",
        "summaryNights"
    );

    const baseElement = document.getElementById("summaryBase");

    const transferSummaryElement =
        document.getElementById("summaryTransfer");

    const totalElement = getElement(
        "summaryTotal",
        "bookingTotal",
        "totalPrice"
    );

    if (checkInElement) {
        checkInElement.textContent = formatDate(checkIn);
    }

    if (checkOutElement) {
        checkOutElement.textContent = formatDate(checkOut);
    }

    if (guestsElement) {
        guestsElement.textContent = guests;
    }

    if (nightsElement) {
        nightsElement.textContent = nights;
    }

    if (baseElement) {
        baseElement.textContent = formatPrice(accommodationTotal);
    }


    // ==========================================
    // 6. TRANSFER PRICE DATABASE
    // ==========================================

    const transferPrices = {
        car: {
            economy: {
                name: "Легковой автомобиль · Эконом",
                capacity: 4,
                price: 8000
            },
            comfort: {
                name: "Легковой автомобиль · Комфорт",
                capacity: 4,
                price: 12000
            },
            business: {
                name: "Легковой автомобиль · Бизнес",
                capacity: 3,
                price: 20000
            }
        },

        minibus: {
            economy: {
                name: "Микроавтобус · Эконом",
                capacity: 8,
                price: 18000
            },
            comfort: {
                name: "Микроавтобус · Комфорт",
                capacity: 12,
                price: 25000
            },
            business: {
                name: "Микроавтобус · Бизнес",
                capacity: 8,
                price: 35000
            }
        },

        bus: {
            economy: {
                name: "Автобус · Эконом",
                capacity: 20,
                price: 40000
            },
            comfort: {
                name: "Автобус · Комфорт",
                capacity: 30,
                price: 55000
            },
            business: {
                name: "Автобус · Бизнес",
                capacity: 40,
                price: 75000
            }
        }
    };


    // ==========================================
    // 7. CUSTOM LUXURY SELECT
    // ==========================================

    function createLuxurySelect(select, options = {}) {

        if (!select || select.dataset.customized === "true") {
            return null;
        }

        select.dataset.customized = "true";

        const wrapper = document.createElement("div");
        wrapper.className = "qonaq-select";

        const trigger = document.createElement("button");
        trigger.type = "button";
        trigger.className = "qonaq-select-trigger";
        trigger.setAttribute("aria-haspopup", "listbox");
        trigger.setAttribute("aria-expanded", "false");

        const selectedText = document.createElement("span");
        selectedText.className = "qonaq-select-value";

        const arrow = document.createElement("i");
        arrow.className =
            "fa-solid fa-chevron-down qonaq-select-arrow";

        trigger.append(selectedText, arrow);

        const menu = document.createElement("div");
        menu.className = "qonaq-select-menu";
        menu.setAttribute("role", "listbox");

        const optionButtons = [];

        // Поиск для выбора страны.
        let searchInput = null;

        if (options.searchable) {
            const searchBox = document.createElement("div");
            searchBox.className = "qonaq-select-search";

            const searchIcon = document.createElement("i");
            searchIcon.className = "fa-solid fa-magnifying-glass";

            searchInput = document.createElement("input");
            searchInput.type = "search";
            searchInput.placeholder = "Найти страну или код...";
            searchInput.autocomplete = "off";
            searchInput.setAttribute("aria-label", "Поиск страны");

            searchBox.append(searchIcon, searchInput);
            menu.appendChild(searchBox);
        }

        function close() {
            wrapper.classList.remove("open");
            trigger.setAttribute("aria-expanded", "false");
        }

        function closeOtherMenus() {
            document.querySelectorAll(".qonaq-select.open").forEach(item => {
                if (item !== wrapper) {
                    item.classList.remove("open");

                    item.querySelector(".qonaq-select-trigger")
                        ?.setAttribute("aria-expanded", "false");
                }
            });
        }

        function open() {
            if (select.disabled) return;

            closeOtherMenus();

            wrapper.classList.add("open");
            trigger.setAttribute("aria-expanded", "true");

            if (searchInput) {
                searchInput.value = "";
                filterOptions("");

                requestAnimationFrame(() => searchInput.focus());
            }
        }

        function sync() {
            const selectedOption = select.selectedOptions[0];

            selectedText.textContent = selectedOption
                ? selectedOption.textContent.trim()
                : "Выберите вариант";

            wrapper.classList.toggle("disabled", select.disabled);
            trigger.disabled = select.disabled;

            optionButtons.forEach(({ button, option }) => {
                const selected = option.value === select.value;

                button.classList.toggle("selected", selected);

                button.setAttribute(
                    "aria-selected",
                    String(selected)
                );

                button.disabled = option.disabled;
            });

            if (select.disabled) {
                close();
            }
        }

        function filterOptions(query) {
            const normalized = query.trim().toLowerCase();

            optionButtons.forEach(({ button, option }) => {
                const text = option.textContent.toLowerCase();
                const value = option.value.toLowerCase();
                const country = (
                    option.dataset.country || ""
                ).toLowerCase();

                button.hidden = !(
                    text.includes(normalized) ||
                    value.includes(normalized) ||
                    country.includes(normalized)
                );
            });
        }

        function renderOptions() {
            menu.querySelectorAll(".qonaq-select-option")
                .forEach(item => item.remove());

            optionButtons.length = 0;

            [...select.options].forEach(option => {
                const button = document.createElement("button");

                button.type = "button";
                button.className = "qonaq-select-option";
                button.textContent = option.textContent.trim();

                button.setAttribute("role", "option");
                button.disabled = option.disabled;

                button.addEventListener("click", () => {
                    if (option.disabled || select.disabled) return;

                    select.value = option.value;

                    // Сохраняем работу всех исходных обработчиков.
                    select.dispatchEvent(
                        new Event("change", { bubbles: true })
                    );

                    sync();
                    close();
                    trigger.focus();
                });

                menu.appendChild(button);

                optionButtons.push({
                    button,
                    option
                });
            });

            sync();
        }

        trigger.addEventListener("click", () => {
            if (wrapper.classList.contains("open")) {
                close();
            } else {
                open();
            }
        });

        trigger.addEventListener("keydown", event => {
            if (
                event.key === "ArrowDown" ||
                event.key === "Enter" ||
                event.key === " "
            ) {
                event.preventDefault();
                open();
            }
        });

        searchInput?.addEventListener("input", () => {
            filterOptions(searchInput.value);
        });

        menu.addEventListener("keydown", event => {
            const visibleButtons = optionButtons
                .filter(item =>
                    !item.button.hidden &&
                    !item.button.disabled
                )
                .map(item => item.button);

            const currentIndex = visibleButtons.indexOf(
                document.activeElement
            );

            if (event.key === "ArrowDown") {
                event.preventDefault();

                visibleButtons[
                    Math.min(currentIndex + 1, visibleButtons.length - 1)
                ]?.focus();
            }

            if (event.key === "ArrowUp") {
                event.preventDefault();

                visibleButtons[
                    Math.max(currentIndex - 1, 0)
                ]?.focus();
            }

            if (event.key === "Escape") {
                event.preventDefault();
                close();
                trigger.focus();
            }
        });

        select.addEventListener("change", sync);

        const observer = new MutationObserver(sync);

        observer.observe(select, {
            attributes: true,
            attributeFilter: ["disabled"]
        });

        // Сохраняем оригинальный select для JS-логики.
        select.classList.add("qonaq-native-select");

        select.parentNode.insertBefore(
            wrapper,
            select.nextSibling
        );

        wrapper.append(trigger, menu);

        renderOptions();

        return {
            sync,
            close
        };
    }


    // ==========================================
    // 8. INITIALIZE CUSTOM SELECTS
    // ==========================================

    const phoneCountry =
        document.getElementById("phoneCountry");

    const transferVehicle =
        document.getElementById("transferVehicle");

    const transferClass =
        document.getElementById("transferClass");

    const countryCustomSelect = createLuxurySelect(
        phoneCountry,
        { searchable: true }
    );

    const vehicleCustomSelect =
        createLuxurySelect(transferVehicle);

    const classCustomSelect =
        createLuxurySelect(transferClass);


    // Закрытие меню при клике вне списка.
    document.addEventListener("click", event => {
        if (!event.target.closest(".qonaq-select")) {
            document.querySelectorAll(".qonaq-select.open")
                .forEach(wrapper => {
                    wrapper.classList.remove("open");

                    wrapper.querySelector(".qonaq-select-trigger")
                        ?.setAttribute("aria-expanded", "false");
                });
        }
    });

    // Закрытие меню клавишей Escape.
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            document.querySelectorAll(".qonaq-select.open")
                .forEach(wrapper => {
                    wrapper.classList.remove("open");

                    wrapper.querySelector(".qonaq-select-trigger")
                        ?.setAttribute("aria-expanded", "false");
                });
        }
    });


    // ==========================================
    // 9. TRANSFER ELEMENTS
    // ==========================================

    const transferCapacity =
        document.getElementById("transferCapacity");

    const transferPriceElement =
        document.getElementById("transferPrice");

    let selectedTransfer = null;
    let transferTotal = 0;


    // ==========================================
    // 10. UPDATE TRANSFER
    // ==========================================

    function updateTransfer() {

        if (!transferVehicle || !transferClass) {
            selectedTransfer = null;
            transferTotal = 0;

            if (transferSummaryElement) {
                transferSummaryElement.textContent = formatPrice(0);
            }

            updateTotal();
            return;
        }

        const vehicle = transferVehicle.value;

        if (vehicle === "none") {
            transferClass.disabled = true;

            selectedTransfer = null;
            transferTotal = 0;

            if (transferCapacity) {
                transferCapacity.textContent = "Не выбран";
            }

            if (transferPriceElement) {
                transferPriceElement.textContent = formatPrice(0);
            }

            if (transferSummaryElement) {
                transferSummaryElement.textContent = formatPrice(0);
            }

            classCustomSelect?.sync();

            updateTotal();
            return;
        }

        transferClass.disabled = false;

        classCustomSelect?.sync();

        const service =
            transferPrices[vehicle]?.[transferClass.value];

        if (!service) return;

        selectedTransfer = {
            vehicle,

            vehicleName: {
                car: "Легковой автомобиль",
                minibus: "Микроавтобус",
                bus: "Автобус"
            }[vehicle],

            serviceClass: transferClass.value,

            className: {
                economy: "Эконом",
                comfort: "Комфорт",
                business: "Бизнес"
            }[transferClass.value],

            name: service.name,
            capacity: service.capacity,
            price: service.price
        };

        transferTotal = service.price;

        if (transferCapacity) {
            transferCapacity.textContent =
                service.capacity + " мест";
        }

        if (transferPriceElement) {
            transferPriceElement.textContent =
                formatPrice(service.price);
        }

        if (transferSummaryElement) {
            transferSummaryElement.textContent =
                formatPrice(service.price);
        }

        updateTotal();
    }


    // ==========================================
    // 11. TOTAL PRICE
    // ==========================================

    function updateTotal() {
        const total = accommodationTotal + transferTotal;

        if (totalElement) {
            totalElement.textContent = formatPrice(total);
        }

        return total;
    }

    transferVehicle?.addEventListener("change", updateTransfer);
    transferClass?.addEventListener("change", updateTransfer);

    updateTransfer();


    // ==========================================
    // 12. RESTORE USER INFORMATION
    // ==========================================

    const savedUser = readStorage("qonaqUser", {});

    const firstNameInput = getElement("firstName");
    const lastNameInput = getElement("lastName");
    const emailInput = getElement("email");
    const phoneInput = getElement("phone");

    if (firstNameInput && savedUser.firstName) {
        firstNameInput.value = savedUser.firstName;
    }

    if (lastNameInput && savedUser.lastName) {
        lastNameInput.value = savedUser.lastName;
    }

    if (emailInput && savedUser.email) {
        emailInput.value = savedUser.email;
    }

    if (phoneInput && savedUser.phone) {
        phoneInput.value = savedUser.phone;
    }


    // ==========================================
    // 13. PHONE INFORMATION
    // ==========================================

    function getPhoneInformation() {
        const phone = getValue("phone", "bookingPhone");

        const countrySelect = getElement(
            "phoneCountry",
            "countryCode",
            "countrySelector"
        );

        const selectedOption =
            countrySelect?.selectedOptions?.[0];

        const country =
            selectedOption?.dataset.country || "KZ";

        const dialCode =
            phoneInput?.dataset.dialCode ||
            countrySelect?.value ||
            "+7";

        return {
            phone,
            phoneCountry: country,
            phoneDialCode: dialCode
        };
    }


    // ==========================================
    // 14. FORM VALIDATION
    // ==========================================

    function validateForm() {

        const firstName = getValue("firstName");
        const lastName = getValue("lastName");
        const email = getValue("email");

        const phoneInfo = getPhoneInformation();

        if (!firstName || !lastName) {
            notify("Пожалуйста, укажите имя и фамилию.", "error");
            return false;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            notify("Пожалуйста, укажите корректный Email.", "error");
            return false;
        }

        const phoneDigits = phoneInfo.phone.replace(/\D/g, "");

        if (phoneDigits.length < 7) {
            notify("Пожалуйста, укажите корректный номер телефона.", "error");
            return false;
        }

        if (
            selectedTransfer &&
            guests > selectedTransfer.capacity
        ) {
            notify(
                `Выбрано ${guests} гостей, но выбранный транспорт рассчитан максимум на ${selectedTransfer.capacity} человек. Выберите другой транспорт.`,
                "error"
            );

            vehicleCustomSelect?.sync();

            document.querySelector(
                "#transferVehicle + .qonaq-select .qonaq-select-trigger"
            )?.focus();

            return false;
        }

        return true;
    }


    // ==========================================
    // 15. SUBMIT BOOKING
    // ==========================================

    form.addEventListener("submit", event => {

        event.preventDefault();

        if (!validateForm()) return;

        const sessionEmail = (
            localStorage.getItem("qonaqSession") || ""
        ).trim().toLowerCase();

        if (!sessionEmail) {
            notify(
                "Войдите в аккаунт перед бронированием.",
                "error"
            );
            return;
        }

        const firstName = getValue("firstName");
        const lastName = getValue("lastName");
        const email = getValue("email");

        const phoneInfo = getPhoneInformation();

        const specialRequests = getValue("specialRequests");

        const finalTotal = updateTotal();

        const orderNumber =
            "QN-" + Date.now().toString().slice(-8);


        // ======================================
        // 16. BOOKING OBJECT
        // ======================================

        const booking = {

            orderNumber,

            ownerEmail: sessionEmail,

            hotelId,
            hotelName: hotel.name,
            city: hotel.city,

            image: hotel.photos?.[0] || "",
            rating: hotel.rating || "",

            checkIn,
            checkOut,

            guests,
            nights,

            pricePerNight: Number(hotel.price),
            accommodationTotal,

            transferIncluded: Boolean(selectedTransfer),

            transfer: selectedTransfer
                ? {
                    vehicle: selectedTransfer.vehicle,
                    vehicleName: selectedTransfer.vehicleName,
                    serviceClass: selectedTransfer.serviceClass,
                    className: selectedTransfer.className,
                    name: selectedTransfer.name,
                    capacity: selectedTransfer.capacity,
                    price: selectedTransfer.price
                }
                : null,

            transferPrice: transferTotal,

            total: finalTotal,

            firstName,
            lastName,

            phone: phoneInfo.phone,
            phoneCountry: phoneInfo.phoneCountry,
            phoneDialCode: phoneInfo.phoneDialCode,

            email,
            specialRequests,

            status: "Ожидает оплаты",
            paymentStatus: "pending",

            createdAt: new Date().toISOString()
        };


        // ======================================
        // 17. SAVE PENDING BOOKING
        // ======================================

        try {

            const pendingKey =
                "qonaqPendingBooking_" +
                encodeURIComponent(sessionEmail);

            localStorage.setItem(
                pendingKey,
                JSON.stringify(booking)
            );

            // Сохраняем данные пользователя.

            localStorage.setItem(
                "qonaqUser",
                JSON.stringify({
                    ...savedUser,
                    firstName,
                    lastName,
                    phone: phoneInfo.phone,
                    email
                })
            );

        } catch (error) {

            console.error("Booking save error:", error);

            notify(
                "Не удалось сохранить бронирование. Попробуйте ещё раз.",
                "error"
            );

            return;
        }


        // ======================================
        // 18. GO TO PAYMENT
        // ======================================

        window.location.href = "payment.html";

    });


    // ==========================================
    // 19. INITIALIZATION
    // ==========================================

    countryCustomSelect?.sync();

    console.log("Qonaq booking page loaded successfully.");

});
