
/* QONAQ — Visual Effects */

(() => {
    "use strict";

    // Плавное появление элементов при прокрутке
    const selectors = [
        ".intro-section",
        ".intro",
        ".destinations",
        ".section-heading",
        ".destination-card",
        ".why-section",
        ".feature",
        ".features-grid",
        ".catalog-heading",
        ".catalog-top",
        ".hotel-card",
        ".details-heading",
        ".details-gallery",
        ".details-section",
        ".booking-form-card",
        ".booking-summary",
        ".booking-success",
        ".account-heading",
        ".profile-card",
        ".review-card"
    ];

    const elements = document.querySelectorAll(
        selectors.join(",")
    );

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            (entries, currentObserver) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("qonaq-visible");
                        currentObserver.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.08,
                rootMargin: "0px 0px -35px 0px"
            }
        );

        elements.forEach((element, index) => {
            element.classList.add("qonaq-reveal");

            if (
                element.matches(
                    ".destination-card, .hotel-card, .feature"
                )
            ) {
                element.classList.add(
                    `qonaq-reveal-delay-${(index % 3) + 1}`
                );
            }

            observer.observe(element);
        });
    } else {
        elements.forEach(element => {
            element.classList.add("qonaq-visible");
        });
    }

    // Система уведомлений Qonaq
    let toastRegion;

    function getToastRegion() {
        if (!toastRegion) {
            toastRegion = document.createElement("div");
            toastRegion.className = "qonaq-toast-region";
            toastRegion.setAttribute("aria-live", "polite");

            document.body.appendChild(toastRegion);
        }

        return toastRegion;
    }

    function showToast(
        message,
        type = "success",
        duration = 3200
    ) {
        const icons = {
            success: "✓",
            error: "!",
            info: "i"
        };

        const toast = document.createElement("div");

        toast.className =
            `qonaq-toast qonaq-toast--${type}`;

        toast.setAttribute(
            "role",
            type === "error" ? "alert" : "status"
        );

        const icon = document.createElement("span");
        icon.className = "qonaq-toast-icon";
        icon.textContent = icons[type] || icons.info;

        const content = document.createElement("span");
        content.className = "qonaq-toast-message";
        content.textContent = String(message);

        const close = document.createElement("button");
        close.className = "qonaq-toast-close";
        close.type = "button";
        close.textContent = "×";
        close.setAttribute(
            "aria-label",
            "Закрыть уведомление"
        );

        function removeToast() {
            if (!toast.isConnected) return;

            toast.classList.add("qonaq-toast-leave");

            toast.addEventListener(
                "animationend",
                () => toast.remove(),
                { once: true }
            );
        }

        close.addEventListener("click", removeToast);

        toast.append(icon, content, close);
        getToastRegion().appendChild(toast);

        if (duration > 0) {
            window.setTimeout(removeToast, duration);
        }
    }

    // Публичные методы уведомлений
    window.QonaqToast = Object.freeze({
        show: showToast,

        success: (message, duration) =>
            showToast(message, "success", duration),

        error: (message, duration) =>
            showToast(message, "error", duration),

        info: (message, duration) =>
            showToast(message, "info", duration)
    });

})();
