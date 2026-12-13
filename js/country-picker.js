
document.addEventListener("DOMContentLoaded", () => {

    const select = document.getElementById("authPhoneCountry");
    const picker = document.getElementById("qonaqCountryPicker");

    const trigger = document.getElementById("qonaqCountryTrigger");
    const selectedText = document.getElementById("qonaqCountrySelected");

    const menu = document.getElementById("qonaqCountryMenu");
    const search = document.getElementById("qonaqCountrySearch");
    const optionsContainer = document.getElementById("qonaqCountryOptions");
    const emptyMessage = document.getElementById("qonaqCountryEmpty");

    if (
        !select ||
        !picker ||
        !trigger ||
        !selectedText ||
        !menu ||
        !search ||
        !optionsContainer
    ) return;

    const options = [...select.options];

    function updateSelected() {
        const option = select.selectedOptions[0];

        if (option) {
            selectedText.textContent = option.textContent.trim();
        }

        optionsContainer.querySelectorAll(".qonaq-country-option")
            .forEach(button => {
                const isSelected = button.dataset.value === select.value &&
                    button.dataset.country ===
                    (select.selectedOptions[0]?.dataset.country || "");

                button.classList.toggle("selected", isSelected);

                button.setAttribute(
                    "aria-selected",
                    String(isSelected)
                );
            });
    }

    function renderOptions(query = "") {
        optionsContainer.innerHTML = "";

        const normalizedQuery = query
            .trim()
            .toLocaleLowerCase("ru");

        const filtered = options.filter(option => {
            const text = option.textContent.toLocaleLowerCase("ru");
            const code = option.value.toLowerCase();
            const country = (option.dataset.country || "").toLowerCase();

            return text.includes(normalizedQuery) ||
                code.includes(normalizedQuery) ||
                country.includes(normalizedQuery);
        });

        filtered.forEach(option => {
            const button = document.createElement("button");

            button.type = "button";
            button.className = "qonaq-country-option";

            button.dataset.value = option.value;
            button.dataset.country = option.dataset.country || "";

            const name = document.createElement("span");
            name.textContent = option.textContent.trim();

            const check = document.createElement("i");
            check.className = "fa-solid fa-check";

            button.append(name, check);

            button.addEventListener("click", () => {
                select.value = option.value;

                // Важно: сохраняем точную выбранную страну,
                // даже если несколько стран имеют одинаковый код.
                [...select.options].forEach(item => {
                    item.selected = item === option;
                });

                select.dispatchEvent(
                    new Event("change", { bubbles: true })
                );

                updateSelected();
                closeMenu();
            });

            optionsContainer.appendChild(button);
        });

        emptyMessage.hidden = filtered.length > 0;

        updateSelected();
    }

    function openMenu() {
        menu.hidden = false;
        picker.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");

        search.value = "";
        renderOptions();

        requestAnimationFrame(() => search.focus());
    }

    function closeMenu() {
        menu.hidden = true;
        picker.classList.remove("open");
        trigger.setAttribute("aria-expanded", "false");
    }

    trigger.addEventListener("click", () => {
        if (menu.hidden) {
            openMenu();
        } else {
            closeMenu();
        }
    });

    search.addEventListener("input", () => {
        renderOptions(search.value);
    });

    search.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeMenu();
            trigger.focus();
        }

        if (event.key === "Enter") {
            event.preventDefault();

            optionsContainer
                .querySelector(".qonaq-country-option:not([hidden])")
                ?.click();
        }
    });

    document.addEventListener("click", event => {
        if (!picker.contains(event.target)) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeMenu();
        }
    });

    // Если страна меняется другим скриптом.
    select.addEventListener("change", updateSelected);

    // Первоначальная отрисовка.
    renderOptions();
    updateSelected();

});
