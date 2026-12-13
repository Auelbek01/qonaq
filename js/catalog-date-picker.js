
document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // QONAQ CATALOG DATE PICKER
    // ==========================================

    const checkInInput = document.getElementById("catalogCheckin");
    const checkOutInput = document.getElementById("catalogCheckout");

    const checkInTrigger = document.getElementById("catalogCheckinTrigger");
    const checkOutTrigger = document.getElementById("catalogCheckoutTrigger");

    const checkInText = document.getElementById("catalogCheckinText");
    const checkOutText = document.getElementById("catalogCheckoutText");

    if (
        !checkInInput ||
        !checkOutInput ||
        !checkInTrigger ||
        !checkOutTrigger
    ) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const monthNames = [
        "Январь", "Февраль", "Март", "Апрель",
        "Май", "Июнь", "Июль", "Август",
        "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
    ];

    const weekdays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

    let activeInput = null;
    let activeText = null;
    let activeTrigger = null;

    let viewYear = today.getFullYear();
    let viewMonth = today.getMonth();

    // ------------------------------------------
    // DATE HELPERS
    // ------------------------------------------

    function toISO(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function fromISO(value) {
        if (!value) return null;

        const [year, month, day] = value.split("-").map(Number);

        const date = new Date(year, month - 1, day);
        date.setHours(0, 0, 0, 0);

        return Number.isNaN(date.getTime()) ? null : date;
    }

    function formatDate(date) {
        return date.toLocaleDateString("ru-RU", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        });
    }

    function addDays(date, amount) {
        const result = new Date(date);
        result.setDate(result.getDate() + amount);
        return result;
    }

    function getMinimumDate() {
        if (activeInput === checkOutInput) {
            const selectedCheckIn = fromISO(checkInInput.value);

            if (selectedCheckIn) {
                return addDays(selectedCheckIn, 1);
            }
        }

        return today;
    }

    function updateDisplays() {
        checkInText.textContent = checkInInput.value
            ? formatDate(fromISO(checkInInput.value))
            : "Выберите дату";

        checkOutText.textContent = checkOutInput.value
            ? formatDate(fromISO(checkOutInput.value))
            : "Выберите дату";

        checkInTrigger.classList.toggle(
            "has-date",
            Boolean(checkInInput.value)
        );

        checkOutTrigger.classList.toggle(
            "has-date",
            Boolean(checkOutInput.value)
        );
    }

    // ------------------------------------------
    // CALENDAR ELEMENT
    // ------------------------------------------

    const calendar = document.createElement("div");
    calendar.className = "qonaq-catalog-calendar";
    calendar.hidden = true;

    calendar.innerHTML = `
        <div class="qonaq-cal-header">

            <div class="qonaq-cal-heading">
                <span>ВЫБЕРИТЕ ДАТУ</span>
                <h3 class="qonaq-cal-month"></h3>
            </div>

            <div class="qonaq-cal-navigation">

                <button type="button"
                        class="qonaq-cal-prev"
                        aria-label="Предыдущий месяц">
                    <i class="fa-solid fa-chevron-left"></i>
                </button>

                <button type="button"
                        class="qonaq-cal-next"
                        aria-label="Следующий месяц">
                    <i class="fa-solid fa-chevron-right"></i>
                </button>

            </div>
        </div>

        <div class="qonaq-cal-weekdays"></div>

        <div class="qonaq-cal-days"></div>

        <div class="qonaq-cal-footer">

            <button type="button" class="qonaq-cal-clear">
                Очистить
            </button>

            <button type="button" class="qonaq-cal-today">
                Сегодня
            </button>

        </div>
    `;

    document.body.appendChild(calendar);

    const monthTitle = calendar.querySelector(".qonaq-cal-month");
    const weekdaysContainer = calendar.querySelector(".qonaq-cal-weekdays");
    const daysContainer = calendar.querySelector(".qonaq-cal-days");

    const prevButton = calendar.querySelector(".qonaq-cal-prev");
    const nextButton = calendar.querySelector(".qonaq-cal-next");

    const clearButton = calendar.querySelector(".qonaq-cal-clear");
    const todayButton = calendar.querySelector(".qonaq-cal-today");

    weekdays.forEach(day => {
        const element = document.createElement("span");
        element.textContent = day;
        weekdaysContainer.appendChild(element);
    });

    // ------------------------------------------
    // POSITION CALENDAR
    // ------------------------------------------

    function positionCalendar() {
        if (!activeTrigger) return;

        const rect = activeTrigger.getBoundingClientRect();

        const calendarWidth = Math.min(
            340,
            window.innerWidth - 24
        );

        let left = rect.left;

        left = Math.max(
            12,
            Math.min(left, window.innerWidth - calendarWidth - 12)
        );

        const estimatedHeight = 390;

        let top = rect.bottom + 9;

        if (
            top + estimatedHeight > window.innerHeight &&
            rect.top > estimatedHeight
        ) {
            top = rect.top - estimatedHeight - 9;
        }

        calendar.style.width = `${calendarWidth}px`;
        calendar.style.left = `${left}px`;
        calendar.style.top = `${Math.max(12, top)}px`;
    }

    // ------------------------------------------
    // RENDER CALENDAR
    // ------------------------------------------

    function renderCalendar() {

        monthTitle.textContent =
            `${monthNames[viewMonth]} ${viewYear}`;

        daysContainer.innerHTML = "";

        const firstDay = new Date(viewYear, viewMonth, 1);

        const offset = (firstDay.getDay() + 6) % 7;

        const daysInMonth =
            new Date(viewYear, viewMonth + 1, 0).getDate();

        const minimumDate = getMinimumDate();

        const selectedDate = fromISO(activeInput.value);

        const selectedCheckIn = fromISO(checkInInput.value);
        const selectedCheckOut = fromISO(checkOutInput.value);

        const previousMonthDays = offset;

        for (let i = 0; i < 42; i++) {

            const dayNumber = i - previousMonthDays + 1;

            const date = new Date(viewYear, viewMonth, dayNumber);
            date.setHours(0, 0, 0, 0);

            const button = document.createElement("button");
            button.type = "button";
            button.className = "qonaq-cal-day";

            const isCurrentMonth =
                date.getMonth() === viewMonth;

            const isDisabled = date < minimumDate;

            const isToday =
                toISO(date) === toISO(today);

            const isSelected =
                selectedDate &&
                toISO(date) === toISO(selectedDate);

            const isCheckIn =
                selectedCheckIn &&
                toISO(date) === toISO(selectedCheckIn);

            const isCheckOut =
                selectedCheckOut &&
                toISO(date) === toISO(selectedCheckOut);

            button.textContent = date.getDate();

            if (!isCurrentMonth) {
                button.classList.add("outside-month");
            }

            if (isToday) {
                button.classList.add("today");
            }

            if (isSelected || isCheckIn || isCheckOut) {
                button.classList.add("selected");
            }

            if (isDisabled) {
                button.disabled = true;
                button.classList.add("disabled");
            }

            button.addEventListener("click", () => {
                selectDate(date);
            });

            daysContainer.appendChild(button);
        }

        const currentMonth = new Date(
            today.getFullYear(),
            today.getMonth(),
            1
        );

        const shownMonth = new Date(viewYear, viewMonth, 1);

        prevButton.disabled = shownMonth <= currentMonth;

        positionCalendar();
    }

    // ------------------------------------------
    // SELECT DATE
    // ------------------------------------------

    function selectDate(date) {

        const value = toISO(date);

        activeInput.value = value;

        activeInput.dispatchEvent(
            new Event("change", { bubbles: true })
        );

        if (activeInput === checkInInput) {

            const existingCheckout = fromISO(checkOutInput.value);

            if (
                existingCheckout &&
                existingCheckout <= date
            ) {
                checkOutInput.value = "";

                checkOutInput.dispatchEvent(
                    new Event("change", { bubbles: true })
                );
            }

        }

        updateDisplays();
        closeCalendar();
    }

    // ------------------------------------------
    // OPEN CALENDAR
    // ------------------------------------------

    function openCalendar(input, text, trigger) {

        if (
            activeTrigger === trigger &&
            !calendar.hidden
        ) {
            closeCalendar();
            return;
        }

        activeInput = input;
        activeText = text;
        activeTrigger = trigger;

        const selectedDate = fromISO(input.value);
        const initialDate = selectedDate || getMinimumDate();

        viewYear = initialDate.getFullYear();
        viewMonth = initialDate.getMonth();

        calendar.hidden = false;

        checkInTrigger.classList.toggle(
            "calendar-active",
            trigger === checkInTrigger
        );

        checkOutTrigger.classList.toggle(
            "calendar-active",
            trigger === checkOutTrigger
        );

        renderCalendar();
    }

    // ------------------------------------------
    // CLOSE CALENDAR
    // ------------------------------------------

    function closeCalendar() {

        calendar.hidden = true;

        checkInTrigger.classList.remove("calendar-active");
        checkOutTrigger.classList.remove("calendar-active");

        activeInput = null;
        activeText = null;
        activeTrigger = null;
    }

    // ------------------------------------------
    // MONTH NAVIGATION
    // ------------------------------------------

    prevButton.addEventListener("click", () => {

        if (prevButton.disabled) return;

        viewMonth--;

        if (viewMonth < 0) {
            viewMonth = 11;
            viewYear--;
        }

        renderCalendar();
    });

    nextButton.addEventListener("click", () => {

        viewMonth++;

        if (viewMonth > 11) {
            viewMonth = 0;
            viewYear++;
        }

        renderCalendar();
    });

    // ------------------------------------------
    // CLEAR DATE
    // ------------------------------------------

    clearButton.addEventListener("click", () => {

        if (!activeInput) return;

        const wasCheckIn = activeInput === checkInInput;

        activeInput.value = "";

        if (wasCheckIn) {
            checkOutInput.value = "";

            checkOutInput.dispatchEvent(
                new Event("change", { bubbles: true })
            );
        }

        activeInput.dispatchEvent(
            new Event("change", { bubbles: true })
        );

        updateDisplays();
        closeCalendar();
    });

    // ------------------------------------------
    // TODAY
    // ------------------------------------------

    todayButton.addEventListener("click", () => {

        if (!activeInput) return;

        const minimumDate = getMinimumDate();

        const selected = minimumDate > today
            ? minimumDate
            : today;

        selectDate(selected);
    });

    // ------------------------------------------
    // TRIGGER EVENTS
    // ------------------------------------------

    checkInTrigger.addEventListener("click", () => {
        openCalendar(
            checkInInput,
            checkInText,
            checkInTrigger
        );
    });

    checkOutTrigger.addEventListener("click", () => {
        openCalendar(
            checkOutInput,
            checkOutText,
            checkOutTrigger
        );
    });

    // ------------------------------------------
    // CLOSE OUTSIDE
    // ------------------------------------------

    document.addEventListener("click", event => {

        if (
            calendar.hidden ||
            calendar.contains(event.target) ||
            event.target === checkInTrigger ||
            event.target === checkOutTrigger ||
            checkInTrigger.contains(event.target) ||
            checkOutTrigger.contains(event.target)
        ) {
            return;
        }

        closeCalendar();
    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            closeCalendar();
        }
    });

    window.addEventListener("resize", () => {
        if (!calendar.hidden) positionCalendar();
    });

    window.addEventListener("scroll", () => {
        if (!calendar.hidden) positionCalendar();
    }, true);

    // ------------------------------------------
    // RESTORE EXISTING DATES
    // ------------------------------------------

    updateDisplays();

});
