
document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    // ==========================================
    // 1. HOTEL DATA
    // ==========================================

    const hotels = window.QonaqHotels || {};
    const params = new URLSearchParams(window.location.search);

    const hotelId = params.get("id");
    const hotel = hotels[hotelId];

    const container = document.querySelector(".details-container");

    if (!hotel) {
        if (container) {
            container.innerHTML = `
                <div class="hotel-not-found">
                    <i class="fa-solid fa-hotel"></i>
                    <h1>Отель не найден</h1>
                    <p>Вернитесь в каталог и выберите другой вариант.</p>
                    <a href="hotels.html" class="btn btn-primary">
                        Вернуться к отелям
                    </a>
                </div>
            `;
        }

        console.error("Qonaq: hotel not found:", hotelId);
        return;
    }


    // ==========================================
    // 2. HELPERS
    // ==========================================

    const getElement = id => document.getElementById(id);

    function setText(id, value) {
        const element = getElement(id);

        if (element) {
            element.textContent = value ?? "";
        }
    }

    function formatPrice(value) {
        return Math.round(Number(value) || 0)
            .toLocaleString("ru-RU") + " ₸";
    }

    function showMessage(message, type = "error") {
        if (window.QonaqToast) {
            window.QonaqToast.show(message, type);
        } else {
            alert(message);
        }
    }

    function getTodayString() {
        const today = new Date();

        return [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, "0"),
            String(today.getDate()).padStart(2, "0")
        ].join("-");
    }

    function parseLocalDate(value) {
        if (!value) return null;

        const parts = value.split("-").map(Number);

        if (parts.length !== 3 || parts.some(Number.isNaN)) {
            return null;
        }

        const date = new Date(parts[0], parts[1] - 1, parts[2]);

        if (
            date.getFullYear() !== parts[0] ||
            date.getMonth() !== parts[1] - 1 ||
            date.getDate() !== parts[2]
        ) {
            return null;
        }

        return date;
    }


    // ==========================================
    // 3. HOTEL INFORMATION
    // ==========================================

    document.title = hotel.name + " — Qonaq";

    setText("detailName", hotel.name);
    setText("detailCity", hotel.city || "");
    setText("detailAddress", hotel.address || hotel.city || "");
    setText("detailCategory", hotel.category || "ОТЕЛЬ");
    setText("detailRating", hotel.rating || "—");

    setText(
        "detailDescription",
        hotel.description ||
        "Демонстрационное описание объекта размещения."
    );

    const basePrice = Math.max(0, Number(hotel.price) || 0);

    setText("detailPrice", formatPrice(basePrice));


    // ==========================================
    // 4. PHOTO GALLERY
    // ==========================================

    const fallbackPhoto =
        "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1400";

    const photos = Array.isArray(hotel.photos)
        ? hotel.photos.filter(photo =>
            typeof photo === "string" && photo.trim() !== ""
        )
        : [];

    const galleryPhotos = photos.length
        ? photos
        : [fallbackPhoto];

    const mainPhoto = getElement("mainPhoto");
    const photoTwo = getElement("photoTwo");
    const photoThree = getElement("photoThree");

    const galleryImages = [
        mainPhoto,
        photoTwo,
        photoThree
    ];

    // Запасное изображение при ошибке загрузки.
    function setGalleryImage(image, source, index) {
        if (!image) return;

        image.alt = `${hotel.name} — фотография ${index + 1}`;

        image.style.visibility = "visible";
        image.style.opacity = "1";

        image.dataset.fallbackApplied = "false";

        image.onerror = function () {
            if (this.dataset.fallbackApplied === "false") {
                this.dataset.fallbackApplied = "true";
                this.src = fallbackPhoto;
            } else {
                this.style.visibility = "hidden";

                console.error(
                    "Qonaq: image could not be loaded:",
                    source
                );
            }
        };

        image.src = source || fallbackPhoto;
    }

    galleryImages.forEach((image, index) => {
        if (!image) return;

        const source = galleryPhotos[index] || galleryPhotos[0];

        setGalleryImage(image, source, index);
    });

    // Скрываем кнопки отсутствующих фотографий.
    [1, 2].forEach(index => {
        const button = document.querySelector(
            `.gallery-open[data-photo-index="${index}"]`
        );

        if (button) {
            button.style.display =
                galleryPhotos[index] ? "" : "none";
        }
    });


    // ==========================================
    // 5. PHOTO LIGHTBOX
    // ==========================================

    const lightbox = getElement("hotelLightbox");
    const lightboxImage = getElement("lightboxImage");
    const lightboxCounter = getElement("lightboxCounter");

    const lightboxClose = getElement("lightboxClose");
    const lightboxPrev = getElement("lightboxPrev");
    const lightboxNext = getElement("lightboxNext");

    let currentPhotoIndex = 0;

    function updateLightbox() {
        if (!lightboxImage) return;

        const source = galleryPhotos[currentPhotoIndex];

        lightboxImage.onerror = () => {
            lightboxImage.onerror = null;
            lightboxImage.src = fallbackPhoto;
        };

        lightboxImage.src = source;

        lightboxImage.alt =
            `${hotel.name} — фотография ${currentPhotoIndex + 1}`;

        if (lightboxCounter) {
            lightboxCounter.textContent =
                `${currentPhotoIndex + 1} / ${galleryPhotos.length}`;
        }

        const hideArrows = galleryPhotos.length <= 1;

        if (lightboxPrev) {
            lightboxPrev.style.display = hideArrows ? "none" : "";
        }

        if (lightboxNext) {
            lightboxNext.style.display = hideArrows ? "none" : "";
        }
    }

    function openLightbox(index) {
        if (!lightbox) return;

        currentPhotoIndex = Math.max(
            0,
            Math.min(index, galleryPhotos.length - 1)
        );

        updateLightbox();

        lightbox.classList.add("active");
        lightbox.setAttribute("aria-hidden", "false");

        document.body.classList.add("lightbox-open");

        if (lightboxClose) {
            lightboxClose.focus();
        }
    }

    function closeLightbox() {
        if (!lightbox) return;

        lightbox.classList.remove("active");
        lightbox.setAttribute("aria-hidden", "true");

        document.body.classList.remove("lightbox-open");
    }

    function changePhoto(direction) {
        currentPhotoIndex =
            (currentPhotoIndex + direction + galleryPhotos.length) %
            galleryPhotos.length;

        updateLightbox();
    }

    document.querySelectorAll(".gallery-open").forEach(button => {
        button.addEventListener("click", () => {
            const index = Number(button.dataset.photoIndex || 0);

            openLightbox(index);
        });
    });

    if (lightboxClose) {
        lightboxClose.addEventListener("click", closeLightbox);
    }

    if (lightboxPrev) {
        lightboxPrev.addEventListener("click", () => {
            changePhoto(-1);
        });
    }

    if (lightboxNext) {
        lightboxNext.addEventListener("click", () => {
            changePhoto(1);
        });
    }

    if (lightbox) {
        lightbox.addEventListener("click", event => {
            if (event.target === lightbox) {
                closeLightbox();
            }
        });
    }

    document.addEventListener("keydown", event => {
        if (!lightbox || !lightbox.classList.contains("active")) {
            return;
        }

        if (event.key === "Escape") {
            closeLightbox();
        }

        if (event.key === "ArrowLeft") {
            changePhoto(-1);
        }

        if (event.key === "ArrowRight") {
            changePhoto(1);
        }
    });


    // ==========================================
    // 6. AMENITIES
    // ==========================================

    const amenityIcons = {
        "wi-fi": "fa-wifi",
        "wifi": "fa-wifi",
        "ресторан": "fa-utensils",
        "бассейн": "fa-person-swimming",
        "парковка": "fa-square-parking",
        "кондиционер": "fa-snowflake",
        "завтрак": "fa-mug-hot",
        "спа-центр": "fa-spa",
        "фитнес-зал": "fa-dumbbell",
        "вид на озеро": "fa-water",
        "сауна": "fa-hot-tub-person",
        "зона отдыха": "fa-couch",
        "терраса": "fa-umbrella",
        "сад": "fa-leaf"
    };

    const defaultAmenityIcons = [
        "fa-star",
        "fa-circle-check",
        "fa-heart"
    ];

    const amenitiesList = getElement("amenitiesList");

    if (amenitiesList) {
        amenitiesList.innerHTML = "";

        (hotel.amenities || []).forEach((amenity, index) => {
            const item = document.createElement("div");

            item.className = "amenity-item";

            const icon = document.createElement("i");

            const key = String(amenity).trim().toLowerCase();

            icon.className =
                "fa-solid " +
                (
                    amenityIcons[key] ||
                    defaultAmenityIcons[
                        index % defaultAmenityIcons.length
                    ]
                );

            const label = document.createElement("span");

            label.textContent = amenity;

            item.append(icon, label);

            amenitiesList.appendChild(item);
        });
    }


    // ==========================================
    // 7. BOOKING ELEMENTS
    // ==========================================

    const checkIn = getElement("detailCheckin");
    const checkOut = getElement("detailCheckout");
    const guests = getElement("detailGuests");

    const guestSlider = getElement("guestSlider");
    const guestCountValue = getElement("guestCountValue");

    const nightCount = getElement("nightCount");
    const totalPrice = getElement("totalPrice");
    const detailPrice = getElement("detailPrice");

    const bookNow = getElement("bookNow");

    if (
        !checkIn ||
        !checkOut ||
        !guests ||
        !nightCount ||
        !totalPrice
    ) {
        console.error(
            "Qonaq: не найдены элементы формы бронирования."
        );

        return;
    }


    // ==========================================
    // 8. GUEST COUNT
    // ==========================================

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

    // Первые два гостя включены в базовую стоимость.
    // Каждый дополнительный гость увеличивает цену на 20%.

    function getPricePerNight(guestNumber) {
        const extraGuests = Math.max(0, guestNumber - 2);

        return basePrice * (1 + extraGuests * 0.20);
    }

    function updateGuestDisplay() {
        const guestNumber = Math.min(
            40,
            Math.max(1, Number(guests.value) || 2)
        );

        guests.value = String(guestNumber);

        if (guestSlider) {
            guestSlider.value = String(guestNumber);

            const min = Number(guestSlider.min) || 1;
            const max = Number(guestSlider.max) || 40;

            const progress =
                ((guestNumber - min) / (max - min)) * 100;

            guestSlider.style.setProperty(
                "--guest-progress",
                `${progress}%`
            );
        }

        if (guestCountValue) {
            guestCountValue.textContent =
                getGuestText(guestNumber);
        }

        if (detailPrice) {
            detailPrice.textContent =
                formatPrice(getPricePerNight(guestNumber));
        }

        return guestNumber;
    }


    // ==========================================
    // 9. RESTORE URL PARAMETERS
    // ==========================================

    const todayString = getTodayString();

    checkIn.min = todayString;
    checkOut.min = todayString;

    const savedCheckIn = params.get("checkIn");
    const savedCheckOut = params.get("checkOut");
    const savedGuests = Number(params.get("guests"));

    const parsedCheckIn = parseLocalDate(savedCheckIn);
    const parsedCheckOut = parseLocalDate(savedCheckOut);

    if (parsedCheckIn && savedCheckIn >= todayString) {
        checkIn.value = savedCheckIn;
    }

    if (
        parsedCheckOut &&
        (!savedCheckIn || savedCheckOut > savedCheckIn)
    ) {
        checkOut.value = savedCheckOut;
    }

    if (
        Number.isInteger(savedGuests) &&
        savedGuests >= 1 &&
        savedGuests <= 40
    ) {
        guests.value = String(savedGuests);
    }

    if (checkIn.value) {
        checkOut.min = checkIn.value;
    }

    updateGuestDisplay();


    // ==========================================
    // 10. PRICE CALCULATION
    // ==========================================

    function calculatePrice() {
        const guestNumber = updateGuestDisplay();

        if (!checkIn.value || !checkOut.value) {
            nightCount.textContent = "—";
            totalPrice.textContent = "—";

            return null;
        }

        const arrival = parseLocalDate(checkIn.value);
        const departure = parseLocalDate(checkOut.value);

        if (!arrival || !departure) {
            nightCount.textContent = "—";
            totalPrice.textContent = "—";

            return null;
        }

        const nights = Math.round(
            (departure - arrival) / 86400000
        );

        if (nights <= 0) {
            nightCount.textContent = "—";
            totalPrice.textContent = "—";

            return null;
        }

        const pricePerNight = getPricePerNight(guestNumber);

        const total = Math.round(
            nights * pricePerNight
        );

        nightCount.textContent = nights;

        totalPrice.textContent = formatPrice(total);

        return {
            nights,
            guests: guestNumber,
            pricePerNight,
            total
        };
    }


    // ==========================================
    // 11. DATE EVENTS
    // ==========================================

    checkIn.addEventListener("change", () => {
        checkOut.min = checkIn.value || todayString;

        if (
            checkOut.value &&
            checkOut.value <= checkIn.value
        ) {
            checkOut.value = "";
        }

        calculatePrice();
    });

    checkOut.addEventListener("change", () => {
        calculatePrice();
    });


    // ==========================================
    // 12. GUEST EVENTS
    // ==========================================

    if (guestSlider) {
        guestSlider.addEventListener("input", () => {
            guests.value = guestSlider.value;

            calculatePrice();
        });
    }

    guests.addEventListener("change", () => {
        calculatePrice();
    });


    // ==========================================
    // 13. INITIAL CALCULATION
    // ==========================================

    calculatePrice();


    // ==========================================
    // 14. BOOKING BUTTON
    // ==========================================

    if (bookNow) {
        bookNow.addEventListener("click", () => {

            if (!checkIn.value || !checkOut.value) {
                showMessage(
                    "Пожалуйста, выберите даты проживания."
                );

                return;
            }

            const arrival = parseLocalDate(checkIn.value);
            const departure = parseLocalDate(checkOut.value);
            const today = parseLocalDate(todayString);

            if (!arrival || !departure) {
                showMessage("Проверьте выбранные даты.");

                return;
            }

            if (arrival < today) {
                showMessage(
                    "Дата заезда не может быть в прошлом."
                );

                return;
            }

            if (departure <= arrival) {
                showMessage(
                    "Дата выезда должна быть позже даты заезда."
                );

                return;
            }

            const calculation = calculatePrice();

            if (!calculation) {
                showMessage(
                    "Не удалось рассчитать стоимость бронирования."
                );

                return;
            }

            const bookingParams = new URLSearchParams({
                hotel: hotelId,
                checkIn: checkIn.value,
                checkOut: checkOut.value,
                guests: String(calculation.guests),
                total: String(calculation.total)
            });

            window.location.href =
                "booking.html?" + bookingParams.toString();
        });
    }


    // ==========================================
    // 15. FINISH
    // ==========================================

    console.log(
        "Qonaq hotel details loaded:",
        hotel.name,
        "| ID:",
        hotelId,
        "| Photos:",
        galleryPhotos.length
    );

});
