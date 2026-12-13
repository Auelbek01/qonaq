
document.addEventListener("DOMContentLoaded", () => {
    const slider = document.getElementById("guestSlider");
    const guestSelect = document.getElementById("detailGuests");
    const guestValue = document.getElementById("guestCountValue");

    if (!slider || !guestSelect || !guestValue) return;

    function getGuestText(number) {
        const lastTwo = number % 100;
        const lastOne = number % 10;

        if (lastTwo >= 11 && lastTwo <= 14) {
            return `${number} гостей`;
        }

        if (lastOne === 1) {
            return `${number} гость`;
        }

        if (lastOne >= 2 && lastOne <= 4) {
            return `${number} гостя`;
        }

        return `${number} гостей`;
    }

    function updateSlider() {
        const value = Number(slider.value);

        guestValue.textContent = getGuestText(value);

        const progress = ((value - 1) / 39) * 100;

        slider.style.setProperty(
            "--guest-progress",
            `${progress}%`
        );

        guestSelect.value = String(value);

        guestSelect.dispatchEvent(
            new Event("change", { bubbles: true })
        );
    }

    slider.addEventListener("input", updateSlider);

    // Синхронизация, если значение изменилось другим скриптом
    guestSelect.addEventListener("change", () => {
        slider.value = guestSelect.value;

        const value = Number(slider.value);
        guestValue.textContent = getGuestText(value);

        const progress = ((value - 1) / 39) * 100;

        slider.style.setProperty(
            "--guest-progress",
            `${progress}%`
        );
    });

    updateSlider();
});
