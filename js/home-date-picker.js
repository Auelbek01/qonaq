
document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // QONAQ HOME — PREMIUM DATE PICKER
    // ==========================================

    const checkIn = document.getElementById("checkin");
    const checkOut = document.getElementById("checkout");

    const checkInTrigger = document.getElementById("homeCheckinTrigger");
    const checkOutTrigger = document.getElementById("homeCheckoutTrigger");

    const checkInText = document.getElementById("homeCheckinText");
    const checkOutText = document.getElementById("homeCheckoutText");

    if (
        !checkIn ||
        !checkOut ||
        !checkInTrigger ||
        !checkOutTrigger ||
        !checkInText ||
        !checkOutText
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

        const parts = value.split("-").map(Number);

        if (parts.length !== 3 || parts.some(Number.isNaN)) {
            return null;
        }

        const [year, month, day] = parts;
        const date = new Date(year, month - 1, day);

        date.setHours(0, 0, 0, 0);

        return date.getFullYear() === year &&
            date.getMonth() === month - 1 &&
            date.getDate() === day
            ? date
            : null;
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
        if (activeInput === checkOut) {
            const start = fromISO(checkIn.value);

            if (start) return addDays(start, 1);
        }

        return today;
    }

    function updateDisplays() {
        const start = fromISO(checkIn.value);
        const end = fromISO(checkOut.value);

        checkInText.textContent = start
            ? formatDate(start)
            : "ДД.ММ.ГГГГ";

        checkOutText.textContent = end
            ? formatDate(end)
            : "ДД.ММ.ГГГГ";

        checkInTrigger.classList.toggle("has-date", Boolean(start));
        checkOutTrigger.classList.toggle("has-date", Boolean(end));
    }

    // ------------------------------------------
    // CALENDAR ELEMENT
    // ------------------------------------------

    const calendar = document.createElement("div");

    calendar.className = "qonaq-home-calendar";
    calendar.hidden = true;

    calendar.innerHTML = `
        <div class="qonaq-home-cal-header">

            <div class="qonaq-home-cal-heading">
                <span>ПЛАНИРУЙ СВОЁ ПУТЕШЕСТВИЕ</span>
                <h3 class="qonaq-home-cal-month"></h3>
            </div>

            <div class="qonaq-home-cal-navigation">

                <button
                    type="button"
                    class="qonaq-home-cal-prev"
                    aria-label="Предыдущий месяц"
                >
                    <i class="fa-solid fa-chevron-left"></i>
                </button>

                <button
                    type="button"
                    class="qonaq-home-cal-next"
                    aria-label="Следующий месяц"
                >
                    <i class="fa-solid fa-chevron-right"></i>
                </button>

            </div>

        </div>

        <div class="qonaq-home-cal-weekdays"></div>

        <div class="qonaq-home-cal-days"></div>

        <div class="qonaq-home-cal-footer">

            <button type="button" class="qonaq-home-cal-clear">
                Очистить
            </button>

            <button type="button" class="qonaq-home-cal-today">
                Сегодня
            </button>

        </div>
    `;

    document.body.appendChild(calendar);

    const monthTitle = calendar.querySelector(".qonaq-home-cal-month");
    const weekdaysBox = calendar.querySelector(".qonaq-home-cal-weekdays");
    const daysBox = calendar.querySelector(".qonaq-home-cal-days");

    const prevButton = calendar.querySelector(".qonaq-home-cal-prev");
    const nextButton = calendar.querySelector(".qonaq-home-cal-next");

    const clearButton = calendar.querySelector(".qonaq-home-cal-clear");
    const todayButton = calendar.querySelector(".qonaq-home-cal-today");

    weekdays.forEach(day => {
        const element = document.createElement("span");
        element.textContent = day;
        weekdaysBox.appendChild(element);
    });

    // ------------------------------------------
    // POSITION CALENDAR
    // ------------------------------------------

    function positionCalendar() {
        if (!activeTrigger) return;

        const rect = activeTrigger.getBoundingClientRect();

        const width = Math.min(350, window.innerWidth - 24);

        let left = rect.left + rect.width / 2 - width / 2;

        left = Math.max(
            12,
            Math.min(left, window.innerWidth - width - 12)
        );

        calendar.style.width = `${width}px`;
        calendar.style.left = `${left}px`;

        // Сначала отображаем календарь, затем измеряем высоту.
        const height = calendar.offsetHeight || 390;

        let top = rect.bottom + 10;

        if (
            top + height > window.innerHeight - 12 &&
            rect.top > height + 10
        ) {
            top = rect.top - height - 10;
        }

        top = Math.max(
            12,
            Math.min(top, window.innerHeight - height - 12)
        );

        calendar.style.top = `${top}px`;
    }

    // ------------------------------------------
    // RENDER CALENDAR
    // ------------------------------------------

    function renderCalendar() {

        monthTitle.textContent =
            `${monthNames[viewMonth]} ${viewYear}`;

        daysBox.innerHTML = "";

        const firstDay = new Date(viewYear, viewMonth, 1);

        const offset = (firstDay.getDay() + 6) % 7;

        const daysInMonth =
            new Date(viewYear, viewMonth + 1, 0).getDate();

        const minimumDate = getMinimumDate();

        const selectedDate = fromISO(activeInput.value);
        const selectedStart = fromISO(checkIn.value);
        const selectedEnd = fromISO(checkOut.value);

        for (let i = 0; i < 42; i++) {

            const dayNumber = i - offset + 1;

            const date = new Date(viewYear, viewMonth, dayNumber);
            date.setHours(0, 0, 0, 0);

            const button = document.createElement("button");

            button.type = "button";
            button.className = "qonaq-home-cal-day";
            button.textContent = date.getDate();

            const isCurrentMonth =
                date.getMonth() === viewMonth;

            const isDisabled = date < minimumDate;

            const isToday =
                toISO(date) === toISO(today);

            const isSelected =
                selectedDate &&
                toISO(date) === toISO(selectedDate);

            const isStart =
                selectedStart &&
                toISO(date) === toISO(selectedStart);

            const isEnd =
                selectedEnd &&
                toISO(date) === toISO(selectedEnd);

            const isBetween =
                selectedStart &&
                selectedEnd &&
                date > selectedStart &&
                date < selectedEnd;

            if (!isCurrentMonth) {
                button.classList.add("outside-month");
            }

            if (isToday) {
                button.classList.add("today");
            }

            if (isSelected || isStart || isEnd) {
                button.classList.add("selected");
            }

            if (isBetween) {
                button.classList.add("in-range");
            }

            if (isDisabled) {
                button.disabled = true;
                button.classList.add("disabled");
            }

            button.addEventListener("click", () => {
                selectDate(date);
            });

            daysBox.appendChild(button);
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

        if (activeInput === checkIn) {

            const end = fromISO(checkOut.value);

            if (end && end <= date) {
                checkOut.value = "";
                checkOut.dispatchEvent(
                    new Event("change", { bubbles: true })
                );
            }
        }

        activeInput.dispatchEvent(
            new Event("change", { bubbles: true })
        );

        updateDisplays();
        closeCalendar();
    }

    // ------------------------------------------
    // OPEN CALENDAR
    // ------------------------------------------

    function openCalendar(input, trigger) {

        if (
            activeTrigger === trigger &&
            !calendar.hidden
        ) {
            closeCalendar();
            return;
        }

        activeInput = input;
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

        const wasCheckIn = activeInput === checkIn;

        activeInput.value = "";

        if (wasCheckIn) {
            checkOut.value = "";

            checkOut.dispatchEvent(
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

        selectDate(minimumDate);
    });

    // ------------------------------------------
    // TRIGGERS
    // ------------------------------------------

    checkInTrigger.addEventListener("click", () => {
        openCalendar(checkIn, checkInTrigger);
    });

    checkOutTrigger.addEventListener("click", () => {
        openCalendar(checkOut, checkOutTrigger);
    });

    // ------------------------------------------
    // CLOSE OUTSIDE
    // ------------------------------------------

    document.addEventListener("click", event => {

        if (
            calendar.hidden ||
            calendar.contains(event.target) ||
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
    // INITIALIZATION
    // ------------------------------------------

    updateDisplays();

});
