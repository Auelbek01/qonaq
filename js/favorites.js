
document.addEventListener("DOMContentLoaded", () => {

    // EACH USER HAS THEIR OWN FAVORITES

    function getFavoritesKey() {
        const session = localStorage.getItem("qonaqSession");
        return "qonaqFavorites_" + (session || "guest");
    }

    function getFavorites() {
        try {
            const data = JSON.parse(
                localStorage.getItem(getFavoritesKey()) || "[]"
            );

            return Array.isArray(data) ? data : [];
        } catch {
            return [];
        }
    }

    function saveFavorites(favorites) {
        localStorage.setItem(
            getFavoritesKey(),
            JSON.stringify(favorites)
        );
    }

    // SHOW NOTIFICATIONS

    function showNotification(message, type = "success") {
        if (window.QonaqToast) {
            window.QonaqToast.show(message, type);
        } else {
            console.warn("QonaqToast is not loaded:", message);
        }
    }

    // READ HOTEL DATA FROM THE EXISTING CARD

    function getHotelData(card) {
        const button = card.querySelector(".favorite-button");

        const id = button?.dataset.favoriteId;
        const image = card.querySelector(".hotel-image img");
        const name = card.querySelector(".hotel-info h3");
        const city = card.querySelector(".hotel-location");
        const price = card.querySelector(".hotel-bottom strong");
        const rating = card.querySelector(".hotel-rating");
        const link = card.querySelector(".hotel-link");

        if (!id || !image || !name || !city || !price || !link) {
            return null;
        }

        return {
            id,
            name: name.textContent.trim(),
            city: city.textContent.trim(),
            image: image.src,
            price: Number(
                price.textContent.replace(/[^\d]/g, "")
            ),
            rating: rating?.textContent.trim() || "",
            url: link.getAttribute("href")
        };
    }

    // UPDATE HEART BUTTONS

    function updateButtons() {
        const favorites = getFavorites();

        const favoriteIds = new Set(
            favorites.map(item => item.id)
        );

        document.querySelectorAll(".hotel-card").forEach(card => {
            const button = card.querySelector(".favorite-button");

            if (!button) return;

            const active = favoriteIds.has(
                button.dataset.favoriteId
            );

            button.classList.toggle("active", active);

            button.innerHTML = active
                ? '<i class="fa-solid fa-heart"></i>'
                : '<i class="fa-regular fa-heart"></i>';

            button.setAttribute(
                "aria-pressed",
                String(active)
            );
        });
    }

    // ADD OR REMOVE FAVORITE
    // Event delegation supports dynamically generated cards.

    document.addEventListener("click", event => {

        const button = event.target.closest(".favorite-button");

        if (!button) return;

        const card = button.closest(".hotel-card");

        if (!card) return;

        const hotel = getHotelData(card);

        if (!hotel) {
            showNotification(
                "Не удалось получить информацию об отеле.",
                "error"
            );
            return;
        }

        let favorites = getFavorites();

        const exists = favorites.some(
            item => item.id === hotel.id
        );

        try {
            if (exists) {
                favorites = favorites.filter(
                    item => item.id !== hotel.id
                );

                saveFavorites(favorites);
                updateButtons();

                showNotification(
                    "Отель удалён из избранного."
                );

            } else {
                favorites.push(hotel);

                saveFavorites(favorites);
                updateButtons();

                showNotification(
                    "Отель добавлен в избранное!"
                );
            }

        } catch (error) {
            console.error("Favorites error:", error);

            showNotification(
                "Не удалось сохранить изменения.",
                "error"
            );
        }

    });

    // INITIALIZE

    updateButtons();

    console.log("Qonaq favorites initialized.");

});
