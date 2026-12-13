
document.addEventListener("DOMContentLoaded", () => {

    const select = document.getElementById("guests");

    if (!select || select.dataset.customized === "true") return;

    select.dataset.customized = "true";

    // Main wrapper
    const wrapper = document.createElement("div");
    wrapper.className = "qonaq-home-guests";

    // Trigger
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "qonaq-home-guests-trigger";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");

    const valueText = document.createElement("span");
    const arrow = document.createElement("i");
    arrow.className = "fa-solid fa-chevron-down";

    trigger.append(valueText, arrow);

    // Dropdown
    const menu = document.createElement("div");
    menu.className = "qonaq-home-guests-menu";
    menu.hidden = true;

    const heading = document.createElement("div");
    heading.className = "qonaq-home-guests-heading";
    heading.textContent = "Количество гостей";

    const optionsBox = document.createElement("div");
    optionsBox.className = "qonaq-home-guests-options";
    optionsBox.setAttribute("role", "listbox");

    menu.append(heading, optionsBox);

    // Hide native select without removing it.
    select.classList.add("qonaq-home-guests-native");

    select.parentNode.insertBefore(wrapper, select.nextSibling);
    wrapper.append(trigger, menu);

    function update() {
        const selected = select.selectedOptions[0];

        valueText.textContent = selected
            ? selected.textContent.trim()
            : "Выберите гостей";

        optionsBox.querySelectorAll("button").forEach(button => {
            const active = button.dataset.value === select.value;

            button.classList.toggle("selected", active);
            button.setAttribute("aria-selected", String(active));
        });
    }

    function render() {
        optionsBox.innerHTML = "";

        [...select.options].forEach(option => {
            const button = document.createElement("button");

            button.type = "button";
            button.className = "qonaq-home-guests-option";
            button.dataset.value = option.value;
            button.setAttribute("role", "option");

            const label = document.createElement("span");
            label.textContent = option.textContent.trim();

            const check = document.createElement("i");
            check.className = "fa-solid fa-check";

            button.append(label, check);

            button.addEventListener("click", () => {
                select.value = option.value;

                select.dispatchEvent(
                    new Event("change", { bubbles: true })
                );

                update();
                close();

                trigger.focus();
            });

            optionsBox.appendChild(button);
        });

        update();
    }

    function open() {
        menu.hidden = false;
        wrapper.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");
    }

    function close() {
        menu.hidden = true;
        wrapper.classList.remove("open");
        trigger.setAttribute("aria-expanded", "false");
    }

    trigger.addEventListener("click", () => {
        if (menu.hidden) {
            open();
        } else {
            close();
        }
    });

    document.addEventListener("click", event => {
        if (!wrapper.contains(event.target)) {
            close();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            close();
        }
    });

    select.addEventListener("change", update);

    render();

});
