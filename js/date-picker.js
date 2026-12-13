
document.addEventListener("DOMContentLoaded", () => {

    const checkin = document.getElementById("detailCheckin");
    const checkout = document.getElementById("detailCheckout");

    const checkinDisplay = document.getElementById("checkinDisplay");
    const checkoutDisplay = document.getElementById("checkoutDisplay");

    const checkinText = document.getElementById("checkinDisplayText");
    const checkoutText = document.getElementById("checkoutDisplayText");

    const overlay = document.getElementById("qonaqCalendarOverlay");
    const calendar = document.getElementById("qonaqCalendar");

    const monthTitle = document.getElementById("calendarMonthTitle");
    const daysContainer = document.getElementById("calendarDays");

    const prevButton = document.getElementById("calendarPrev");
    const nextButton = document.getElementById("calendarNext");
    const todayButton = document.getElementById("calendarToday");
    const clearButton = document.getElementById("calendarClear");

    if (
        !checkin || !checkout ||
        !checkinDisplay || !checkoutDisplay ||
        !overlay || !calendar || !daysContainer
    ) {
        console.error("Qonaq Date Picker: required elements not found.");
        return;
    }

    const monthNames = [
        "Январь", "Февраль", "Март", "Апрель",
        "Май", "Июнь", "Июль", "Август",
        "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
    ];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let activeField = null;
    let displayedMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    function parseDate(value) {
        if (!value) return null;

        const parts = value.split("-").map(Number);

        if (parts.length !== 3 || parts.some(Number.isNaN)) {
            return null;
        }

        const date = new Date(parts[0], parts[1] - 1, parts[2]);
        date.setHours(0, 0, 0, 0);

        return date;
    }

    function formatISO(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function formatDisplay(value) {
        const date = parseDate(value);

        if (!date) return "Выберите дату";

        return date.toLocaleDateString("ru-RU", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        });
    }

    function dispatchChange(input) {
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
    }

    function updateDisplays() {
        checkinText.textContent = formatDisplay(checkin.value);
        checkoutText.textContent = formatDisplay(checkout.value);

        checkinDisplay.classList.toggle("is-selected", Boolean(checkin.value));
        checkoutDisplay.classList.toggle("is-selected", Boolean(checkout.value));
    }

    function getMinimumDate() {
        if (activeField === checkout) {
            return parseDate(checkin.value) || today;
        }

        return today;
    }

    function openCalendar(field) {
        activeField = field;

        const selected = parseDate(field.value);

        displayedMonth = selected
            ? new Date(selected.getFullYear(), selected.getMonth(), 1)
            : new Date(today.getFullYear(), today.getMonth(), 1);

        renderCalendar();

        overlay.hidden = false;
        document.body.style.overflow = "hidden";
    }

    function closeCalendar() {
        overlay.hidden = true;
        document.body.style.overflow = "";

        activeField = null;
    }

    function renderCalendar() {
        if (!activeField) return;

        const year = displayedMonth.getFullYear();
        const month = displayedMonth.getMonth();

        monthTitle.textContent = `${monthNames[month]} ${year}`;

        daysContainer.replaceChildren();

        const firstDay = new Date(year, month, 1);

        // Monday = 0, Sunday = 6
        const offset = (firstDay.getDay() + 6) % 7;

        const daysInMonth = new Date(year, month + 1, 0).getDate();

        const selectedCheckin = parseDate(checkin.value);
        const selectedCheckout = parseDate(checkout.value);

        const minimumDate = getMinimumDate();

        for (let i = 0; i < offset; i++) {
            const empty = document.createElement("span");
            empty.className = "calendar-day empty";
            daysContainer.appendChild(empty);
        }

        for (let day = 1; day <= daysInMonth; day++) {

            const date = new Date(year, month, day);
            date.setHours(0, 0, 0, 0);

            const dateISO = formatISO(date);

            const button = document.createElement("button");

            button.type = "button";
            button.className = "calendar-day";
            button.textContent = day;

            if (date.getTime() === today.getTime()) {
                button.classList.add("today");
            }

            const selectedDate = parseDate(activeField.value);

            if (
                selectedDate &&
                date.getTime() === selectedDate.getTime()
            ) {
                button.classList.add("selected");
            }

            if (
                selectedCheckin &&
                selectedCheckout &&
                date > selectedCheckin &&
                date < selectedCheckout
            ) {
                button.classList.add("in-range");
            }

            if (date < minimumDate) {
                button.disabled = true;
            }

            button.addEventListener("click", () => {
                selectDate(dateISO);
            });

            daysContainer.appendChild(button);
        }
    }

    function selectDate(value) {
        if (!activeField) return;

        activeField.value = value;

        if (activeField === checkin) {

            const newCheckin = parseDate(value);
            const oldCheckout = parseDate(checkout.value);

            // Reset checkout if it is not after check-in
            if (oldCheckout && oldCheckout <= newCheckin) {
                checkout.value = "";
                dispatchChange(checkout);
            }

        }

        dispatchChange(activeField);

        updateDisplays();

        if (activeField === checkin && !checkout.value) {
            // Automatically open checkout selection
            activeField = checkout;

            const nextMonth = parseDate(checkin.value);

            displayedMonth = new Date(
                nextMonth.getFullYear(),
                nextMonth.getMonth(),
                1
            );

            renderCalendar();
            return;
        }

        closeCalendar();
    }

    function changeMonth(amount) {
        displayedMonth = new Date(
            displayedMonth.getFullYear(),
            displayedMonth.getMonth() + amount,
            1
        );

        renderCalendar();
    }

    checkinDisplay.addEventListener("click", () => {
        openCalendar(checkin);
    });

    checkoutDisplay.addEventListener("click", () => {
        openCalendar(checkout);
    });

    prevButton.addEventListener("click", () => {
        changeMonth(-1);
    });

    nextButton.addEventListener("click", () => {
        changeMonth(1);
    });

    todayButton.addEventListener("click", () => {
        if (!activeField) return;

        const minimumDate = getMinimumDate();

        if (today >= minimumDate) {
            selectDate(formatISO(today));
        }
    });

    clearButton.addEventListener("click", () => {
        if (!activeField) return;

        activeField.value = "";

        dispatchChange(activeField);

        updateDisplays();

        closeCalendar();
    });

    overlay.addEventListener("click", event => {
        if (event.target === overlay) {
            closeCalendar();
        }
    });

    calendar.addEventListener("click", event => {
        event.stopPropagation();
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !overlay.hidden) {
            closeCalendar();
        }
    });

    // Restore dates from URL parameters
    const params = new URLSearchParams(window.location.search);

    const savedCheckin = params.get("checkIn");
    const savedCheckout = params.get("checkOut");

    if (savedCheckin) checkin.value = savedCheckin;
    if (savedCheckout) checkout.value = savedCheckout;

    updateDisplays();

    console.log("Qonaq custom date picker initialized.");
});
