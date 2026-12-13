
// ==========================================
// QONAQ — MAIN JAVASCRIPT
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    // ELEMENTS

    const authModal = document.getElementById("authModal");
    const openAuth = document.getElementById("openAuth");
    const closeAuth = document.getElementById("closeAuth");

    const mobileMenu = document.getElementById("mobileMenu");
    const navigation = document.querySelector(".navigation");

    const exploreButton = document.getElementById("exploreButton");
    const searchButton = document.getElementById("searchButton");

    // AUTH MODAL

    function showAuth() {
        if (!authModal) return;

        authModal.classList.add("active");
        document.body.style.overflow = "hidden";
    }

    function hideAuth() {
        if (!authModal) return;

        authModal.classList.remove("active");
        document.body.style.overflow = "";
    }

    if (openAuth) {
        openAuth.addEventListener("click", showAuth);
    }

    if (closeAuth) {
        closeAuth.addEventListener("click", hideAuth);
    }

    // CLOSE MODAL WHEN CLICKING OUTSIDE

    if (authModal) {
        authModal.addEventListener("click", (event) => {
            if (event.target === authModal) {
                hideAuth();
            }
        });
    }

    // CLOSE MODAL WITH ESCAPE

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            hideAuth();
        }
    });

    // MOBILE MENU

    if (mobileMenu && navigation) {
        mobileMenu.addEventListener("click", () => {
            navigation.classList.toggle("active");

            const icon = mobileMenu.querySelector("i");

            if (icon) {
                icon.classList.toggle("fa-bars");
                icon.classList.toggle("fa-xmark");
            }
        });

        navigation.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                navigation.classList.remove("active");

                const icon = mobileMenu.querySelector("i");

                if (icon) {
                    icon.classList.add("fa-bars");
                    icon.classList.remove("fa-xmark");
                }
            });
        });
    }

    // EXPLORE BUTTON

    if (exploreButton) {
        exploreButton.addEventListener("click", () => {
            document.getElementById("destinations")
                ?.scrollIntoView({
                    behavior: "smooth"
                });
        });
    }

    // HOTEL SEARCH

    // HOTEL SEARCH

    if (searchButton) {
        searchButton.addEventListener("click", () => {

            const destination = document.getElementById("destination").value.trim();
            const checkIn = document.getElementById("checkin").value;
            const checkOut = document.getElementById("checkout").value;
            const guests = document.getElementById("guests").value;

            if (!destination) {
                alert("Please enter your destination.");
                return;
            }

            if (!checkIn || !checkOut) {
                alert("Please select your dates.");
                return;
            }

            const arrival = new Date(checkIn + "T00:00:00");
            const departure = new Date(checkOut + "T00:00:00");

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (arrival < today) {
                alert("Check-in date cannot be in the past.");
                return;
            }

            if (departure <= arrival) {
                alert("Check-out must be after check-in.");
                return;
            }

            const params = new URLSearchParams();

            params.set("destination", destination);
            params.set("checkIn", checkIn);
            params.set("checkOut", checkOut);
            params.set("guests", guests);

            window.location.href =
                "pages/hotels.html?" + params.toString();

        });
    }

    // FOOTER YEAR

    console.log("Qonaq website initialized successfully.");

});
