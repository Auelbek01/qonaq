
document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. INITIALIZATION
    // ==========================================

    const hotels = window.QonaqHotels || {};
    const grid = document.getElementById("hotelGrid");

    if (!grid) return;

    const regionFilter = document.getElementById("filterRegion");
    const cityFilter = document.getElementById("filterCity");
    const maxPrice = document.getElementById("maxPrice");
    const priceValue = document.getElementById("priceValue");
    const sortSelect = document.getElementById("sortHotels");
    const guestsSelect = document.getElementById("catalogGuests");

    const searchInput = document.getElementById("catalogCity");
    const resultsCount = document.getElementById("resultsCount");
    const noResults = document.getElementById("noResults");

    const formatPrice = value =>
        Number(value).toLocaleString("ru-RU") + " ₸";

    const escapeHTML = value =>
        String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);


    // ==========================================
    // 2. REGIONS AND CITIES
    // ==========================================

    const allHotels = Object.values(hotels);

    const regions = [...new Set(
        allHotels.map(hotel => hotel.region).filter(Boolean)
    )].sort((a, b) => a.localeCompare(b, "ru"));

    const cities = [...new Set(
        allHotels.map(hotel => hotel.city).filter(Boolean)
    )].sort((a, b) => a.localeCompare(b, "ru"));


    function fillSelect(select, values, firstLabel) {

        if (!select) return;

        select.innerHTML = "";

        const firstOption = document.createElement("option");
        firstOption.value = "all";
        firstOption.textContent = firstLabel;

        select.appendChild(firstOption);

        values.forEach(value => {

            const option = document.createElement("option");

            option.value = value;
            option.textContent = value;

            select.appendChild(option);
        });
    }

    fillSelect(regionFilter, regions, "Все области");
    fillSelect(cityFilter, cities, "Все города");


    // ==========================================
    // 3. CUSTOM QONAQ DROPDOWN SYSTEM
    // ==========================================

    const dropdownInstances = [];

    function createLuxuryDropdown(select, settings = {}) {

        if (!select || select.dataset.customized === "true") {
            return null;
        }

        select.dataset.customized = "true";

        const wrapper = document.createElement("div");
        wrapper.className = "qonaq-catalog-select";

        if (settings.className) {
            wrapper.classList.add(settings.className);
        }

        const trigger = document.createElement("button");

        trigger.type = "button";
        trigger.className = "qonaq-catalog-trigger";
        trigger.setAttribute("aria-haspopup", "listbox");
        trigger.setAttribute("aria-expanded", "false");

        const valueText = document.createElement("span");
        valueText.className = "qonaq-catalog-value";

        const arrow = document.createElement("i");
        arrow.className =
            "fa-solid fa-chevron-down qonaq-catalog-arrow";

        trigger.append(valueText, arrow);


        // Dropdown menu

        const menu = document.createElement("div");
        menu.className = "qonaq-catalog-menu";

        const searchBox = document.createElement("div");
        searchBox.className = "qonaq-catalog-search";

        const searchIcon = document.createElement("i");
        searchIcon.className = "fa-solid fa-magnifying-glass";

        const menuSearch = document.createElement("input");

        menuSearch.type = "search";
        menuSearch.placeholder =
            settings.searchPlaceholder || "Поиск...";

        menuSearch.autocomplete = "off";

        searchBox.append(searchIcon, menuSearch);


        // Options

        const optionsContainer = document.createElement("div");

        optionsContainer.className = "qonaq-catalog-options";
        optionsContainer.setAttribute("role", "listbox");

        const emptyMessage = document.createElement("div");

        emptyMessage.className = "qonaq-catalog-empty";
        emptyMessage.textContent = "Ничего не найдено";
        emptyMessage.hidden = true;

        optionsContainer.appendChild(emptyMessage);

        menu.append(searchBox, optionsContainer);

        const optionButtons = [];


        // --------------------------------------
        // CLOSE
        // --------------------------------------

        function close() {

            wrapper.classList.remove("open");

            trigger.setAttribute("aria-expanded", "false");
        }


        // --------------------------------------
        // CLOSE OTHER MENUS
        // --------------------------------------

        function closeOtherMenus() {

            dropdownInstances.forEach(dropdown => {
                if (dropdown.wrapper !== wrapper) {
                    dropdown.close();
                }
            });
        }


        // --------------------------------------
        // OPEN
        // --------------------------------------

        function open() {

            if (select.disabled) return;

            closeOtherMenus();

            wrapper.classList.add("open");

            trigger.setAttribute("aria-expanded", "true");

            menuSearch.value = "";

            filterOptions();

            if (settings.search !== false) {
                requestAnimationFrame(() => menuSearch.focus());
            }
        }


        // --------------------------------------
        // SEARCH
        // --------------------------------------

        function filterOptions() {

            const query = menuSearch.value
                .trim()
                .toLocaleLowerCase("ru");

            let visibleCount = 0;

            optionButtons.forEach(({ button, option }) => {

                const text = option.textContent
                    .trim()
                    .toLocaleLowerCase("ru");

                const matches = text.includes(query);

                button.hidden = !matches;

                if (matches) visibleCount++;
            });

            emptyMessage.hidden = visibleCount !== 0;
        }


        // --------------------------------------
        // SYNC VALUE
        // --------------------------------------

        function sync() {

            const selected = select.selectedOptions[0];

            valueText.textContent = selected
                ? selected.textContent.trim()
                : "";

            optionButtons.forEach(({ button, option }) => {

                const isSelected =
                    option.value === select.value;

                button.classList.toggle("selected", isSelected);

                button.setAttribute(
                    "aria-selected",
                    String(isSelected)
                );
            });

            trigger.disabled = select.disabled;

            wrapper.classList.toggle(
                "disabled",
                select.disabled
            );

            if (select.disabled) close();
        }


        // --------------------------------------
        // RENDER OPTIONS
        // --------------------------------------

        function renderOptions() {

            optionsContainer.innerHTML = "";

            optionButtons.length = 0;

            optionsContainer.appendChild(emptyMessage);

            [...select.options].forEach(option => {

                const button = document.createElement("button");

                button.type = "button";
                button.className = "qonaq-catalog-option";
                button.setAttribute("role", "option");

                const text = document.createElement("span");

                text.textContent = option.textContent.trim();

                const check = document.createElement("i");

                check.className = "fa-solid fa-check";

                button.append(text, check);

                button.addEventListener("click", () => {

                    if (option.disabled) return;

                    select.value = option.value;

                    // Update original select.
                    select.dispatchEvent(
                        new Event("change", { bubbles: true })
                    );

                    sync();
                    close();

                    trigger.focus();
                });

                optionsContainer.insertBefore(
                    button,
                    emptyMessage
                );

                optionButtons.push({ button, option });
            });

            sync();

            filterOptions();
        }


        // --------------------------------------
        // EVENTS
        // --------------------------------------

        trigger.addEventListener("click", () => {

            if (wrapper.classList.contains("open")) {
                close();
            } else {
                open();
            }
        });

        menuSearch.addEventListener("input", filterOptions);

        menuSearch.addEventListener("keydown", event => {

            if (event.key === "Escape") {
                close();
                trigger.focus();
            }

            if (event.key === "Enter") {

                const firstVisible = optionButtons.find(
                    item => !item.button.hidden
                );

                firstVisible?.button.click();
            }

            if (event.key === "ArrowDown") {

                event.preventDefault();

                const firstVisible = optionButtons.find(
                    item => !item.button.hidden
                );

                firstVisible?.button.focus();
            }
        });

        select.addEventListener("change", sync);


        // Hide original select.
        select.classList.add("qonaq-catalog-native");

        select.parentNode.insertBefore(
            wrapper,
            select.nextSibling
        );

        wrapper.append(trigger, menu);

        renderOptions();


        const instance = {
            wrapper,
            sync,
            close,
            renderOptions
        };

        dropdownInstances.push(instance);

        return instance;
    }


    // ==========================================
    // 4. CREATE FOUR CUSTOM MENUS
    // ==========================================

    // Region

    const regionDropdown = createLuxuryDropdown(regionFilter, {
        placeholder: "Все области",
        searchPlaceholder: "Найти область..."
    });


    // City

    const cityDropdown = createLuxuryDropdown(cityFilter, {
        placeholder: "Все города",
        searchPlaceholder: "Найти город..."
    });


    // Sorting

    const sortDropdown = createLuxuryDropdown(sortSelect, {
        placeholder: "Рекомендуемые",
        className: "qonaq-sort-select",
        search: false
    });


    // Guests

    const guestsDropdown = createLuxuryDropdown(guestsSelect, {
        placeholder: "2 гостя",
        className: "qonaq-guests-select",
        search: false
    });


    // ==========================================
    // 5. GLOBAL MENU EVENTS
    // ==========================================

    document.addEventListener("click", event => {

        if (!event.target.closest(".qonaq-catalog-select")) {

            dropdownInstances.forEach(dropdown => {
                dropdown.close();
            });
        }
    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            dropdownInstances.forEach(dropdown => {
                dropdown.close();
            });
        }
    });


    // ==========================================
    // 6. CREATE HOTEL CARDS
    // ==========================================

    function createCard(id, hotel) {

        const article = document.createElement("article");

        article.className = "hotel-card";

        article.dataset.city = hotel.city || "";
        article.dataset.region = hotel.region || "";
        article.dataset.price = hotel.price || 0;
        article.dataset.rating = hotel.rating || 0;

        const image = hotel.photos?.[0] || "";

        article.innerHTML = `

            <div class="hotel-image">

                <img
                    src="${escapeHTML(image)}"
                    alt="${escapeHTML(hotel.name)}"
                    loading="lazy"
                >

                <button
                    class="favorite-button"
                    type="button"
                    data-favorite-id="${escapeHTML(id)}"
                    aria-label="Добавить в избранное"
                >
                    <i class="fa-regular fa-heart"></i>
                </button>

                <span class="hotel-tag">ДЕМО</span>

            </div>


            <div class="hotel-info">

                <div class="hotel-location">

                    <i class="fa-solid fa-location-dot"></i>

                    ${escapeHTML(hotel.city)}

                </div>


                <h3>
                    ${escapeHTML(hotel.name)}
                </h3>


                <div class="hotel-rating">

                    <i class="fa-solid fa-star"></i>

                    ${escapeHTML(hotel.rating)}

                    <span>Тестовая оценка</span>

                </div>


                <div class="hotel-bottom">

                    <div>

                        <strong>
                            ${formatPrice(hotel.price)}
                        </strong>

                        <span>/ ночь</span>

                    </div>


                    <a
                        href="hotel-details.html?id=${encodeURIComponent(id)}"
                        class="hotel-link"
                    >

                        Подробнее

                        <i class="fa-solid fa-arrow-right"></i>

                    </a>

                </div>

            </div>
        `;

        return article;
    }


    const allCards = Object.entries(hotels).map(([id, hotel]) => ({

        id,
        hotel,
        element: createCard(id, hotel)

    }));


    grid.innerHTML = "";

    allCards.forEach(item => {
        grid.appendChild(item.element);
    });


    // ==========================================
    // 7. FILTER AND SORT HOTELS
    // ==========================================

    function applyFilters() {

        const region = regionFilter?.value || "all";

        const city = cityFilter?.value || "all";

        const limit = Number(maxPrice?.value || 150000);

        const query = (searchInput?.value || "")
            .trim()
            .toLocaleLowerCase("ru");


        let visible = allCards.filter(({ hotel }) => {

            const matchesRegion =
                region === "all" || hotel.region === region;

            const matchesCity =
                city === "all" || hotel.city === city;

            const matchesPrice =
                Number(hotel.price) <= limit;

            const searchable =
                `${hotel.name} ${hotel.city} ${hotel.region}`
                    .toLocaleLowerCase("ru");

            return matchesRegion &&
                matchesCity &&
                matchesPrice &&
                searchable.includes(query);
        });


        const sort = sortSelect?.value || "recommended";


        if (sort === "price-low") {

            visible.sort((a, b) =>
                Number(a.hotel.price) - Number(b.hotel.price)
            );

        } else if (sort === "price-high") {

            visible.sort((a, b) =>
                Number(b.hotel.price) - Number(a.hotel.price)
            );

        } else if (sort === "rating") {

            visible.sort((a, b) =>
                Number(b.hotel.rating) - Number(a.hotel.rating)
            );
        }


        grid.innerHTML = "";

        visible.forEach(item => {
            grid.appendChild(item.element);
        });


        if (resultsCount) {

            resultsCount.textContent =
                `Найдено вариантов: ${visible.length}`;
        }


        if (noResults) {

            noResults.hidden = visible.length !== 0;
        }
    }


    // ==========================================
    // 8. FILTER EVENTS
    // ==========================================

    [regionFilter, cityFilter, sortSelect].forEach(element => {

        element?.addEventListener("change", applyFilters);

        element?.addEventListener("input", applyFilters);
    });

    searchInput?.addEventListener("input", applyFilters);


    // ==========================================
    // 9. SEARCH BUTTON
    // ==========================================

    document.getElementById("catalogSearch")
        ?.addEventListener("click", () => {

            const checkIn =
                document.getElementById("catalogCheckin")?.value;

            const checkOut =
                document.getElementById("catalogCheckout")?.value;

            const guests =
                guestsSelect?.value || "2";


            if (checkIn && checkOut && checkOut <= checkIn) {

                alert(
                    "Дата выезда должна быть позже даты заезда."
                );

                return;
            }


            const params = new URLSearchParams();

            if (searchInput?.value.trim()) {
                params.set("city", searchInput.value.trim());
            }

            if (checkIn) {
                params.set("checkIn", checkIn);
            }

            if (checkOut) {
                params.set("checkOut", checkOut);
            }

            params.set("guests", guests);


            sessionStorage.setItem(
                "qonaqCatalogSearch",
                params.toString()
            );


            applyFilters();

            document.querySelector(".catalog-content")
                ?.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
        });


    // ==========================================
    // 10. RESET FILTERS
    // ==========================================

    document.getElementById("resetFilters")
        ?.addEventListener("click", () => {

            if (regionFilter) {
                regionFilter.value = "all";
            }

            if (cityFilter) {
                cityFilter.value = "all";
            }

            if (maxPrice) {
                maxPrice.value = maxPrice.max;
            }

            if (searchInput) {
                searchInput.value = "";
            }

            if (sortSelect) {
                sortSelect.value = "recommended";
            }

            if (guestsSelect) {
                guestsSelect.value = "2";
            }

            if (priceValue) {
                priceValue.textContent =
                    formatPrice(maxPrice?.max || 150000);
            }


            // Update all four custom menus.

            regionDropdown?.sync();
            cityDropdown?.sync();
            sortDropdown?.sync();
            guestsDropdown?.sync();


            applyFilters();
        });


    // ==========================================
    // 11. PRICE SLIDER
    // ==========================================

    maxPrice?.addEventListener("input", () => {

        if (priceValue) {
            priceValue.textContent = formatPrice(maxPrice.value);
        }

        applyFilters();
    });


    // ==========================================
    // 12. RESTORE SEARCH PARAMETERS
    // ==========================================

    const params = new URLSearchParams(
        window.location.search
    );

    if (params.has("city") && searchInput) {
        searchInput.value = params.get("city");
    }

    if (params.has("guests") && guestsSelect) {

        const requestedGuests = params.get("guests");

        const validOption = [...guestsSelect.options].some(
            option => option.value === requestedGuests
        );

        if (validOption) {
            guestsSelect.value = requestedGuests;
        }
    }


    // ==========================================
    // 13. INITIALIZE
    // ==========================================

    if (priceValue && maxPrice) {
        priceValue.textContent = formatPrice(maxPrice.value);
    }

    // Synchronize guest menu after restoring URL parameters.
    guestsDropdown?.sync();

    applyFilters();

    console.log("Qonaq catalog initialized successfully.");

});
