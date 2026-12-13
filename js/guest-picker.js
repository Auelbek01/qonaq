
document.addEventListener("DOMContentLoaded", () => {

    const select = document.getElementById("detailGuests");
    const picker = document.getElementById("guestPicker");
    const trigger = document.getElementById("guestPickerButton");
    const panel = document.getElementById("guestPickerPanel");

    const countText = document.getElementById("guestCountText");
    const counterValue = document.getElementById("guestCounterValue");

    const minus = document.getElementById("guestMinus");
    const plus = document.getElementById("guestPlus");
    const done = document.getElementById("guestPickerDone");

    if (!select || !picker || !trigger || !panel) {
        console.error("Qonaq Guest Picker: elements not found.");
        return;
    }

    const labels = {
        1: "1 гость",
        2: "2 гостя",
        3: "3 гостя",
        4: "4 гостя",
        5: "5 гостей"
    };

    let guests = Number(select.value) || 2;

    function update() {
        guests = Math.min(5, Math.max(1, guests));

        select.value = String(guests);

        countText.textContent = labels[guests];
        counterValue.textContent = guests;

        minus.disabled = guests <= 1;
        plus.disabled = guests >= 5;

        // Notify the existing booking calculator
        select.dispatchEvent(new Event("input", { bubbles: true }));
        select.dispatchEvent(new Event("change", { bubbles: true }));
    }

    function openPicker() {
        panel.hidden = false;
        trigger.setAttribute("aria-expanded", "true");
    }

    function closePicker() {
        panel.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
    }

    trigger.addEventListener("click", () => {
        if (panel.hidden) {
            openPicker();
        } else {
            closePicker();
        }
    });

    minus.addEventListener("click", () => {
        if (guests > 1) {
            guests--;
            update();
        }
    });

    plus.addEventListener("click", () => {
        if (guests < 5) {
            guests++;
            update();
        }
    });

    done.addEventListener("click", closePicker);

    document.addEventListener("click", event => {
        if (!picker.contains(event.target)) {
            closePicker();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closePicker();
        }
    });

    // Keep custom picker synchronized with the native select
    select.addEventListener("change", () => {
        guests = Number(select.value) || 2;
        countText.textContent = labels[guests] || "2 гостя";
        counterValue.textContent = guests;
        minus.disabled = guests <= 1;
        plus.disabled = guests >= 5;
    });

    update();

    console.log("Qonaq Guest Picker initialized.");
});
