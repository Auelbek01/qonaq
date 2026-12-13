
/*
 * Qonaq — единое форматирование телефонных номеров.
 * Используется на страницах регистрации и бронирования.
 */

window.QonaqPhone = (() => {
    const countryLengths = {
        KZ: 10,
        RU: 10,
        US: 10,
        GB: 10,
        TR: 10,
        UZ: 9,
        KG: 9,
        DE: 10,
        FR: 9,
        CN: 11
    };

    function getDigits(value) {
        return value.replace(/\D/g, "");
    }

    function formatNational(digits, country, dialCode) {
        if (country === "KZ" || country === "RU") {
            let result = dialCode;

            if (digits.length > 0) result += "(" + digits.slice(0, 3);
            if (digits.length >= 3) result += ")" + digits.slice(3, 6);
            if (digits.length >= 6) result += "-" + digits.slice(6, 8);
            if (digits.length >= 8) result += "-" + digits.slice(8, 10);

            return result;
        }

        if (country === "US") {
            let result = dialCode;

            if (digits.length > 0) result += " (" + digits.slice(0, 3);
            if (digits.length >= 3) result += ") " + digits.slice(3, 6);
            if (digits.length >= 6) result += "-" + digits.slice(6, 10);

            return result;
        }

        const groups = digits.match(/.{1,3}/g) || [];
        return dialCode + (groups.length ? " " + groups.join(" ") : "");
    }

    function init(input, select) {
        if (!input || !select) return null;

        let previousDialCode = select.value;

        function getCountry() {
            return select.selectedOptions[0]?.dataset.country || "KZ";
        }

        function getNationalDigits() {
            let digits = getDigits(input.value);
            const dialDigits = getDigits(select.value);
            const previousDigits = getDigits(previousDialCode);

            if (previousDigits && digits.startsWith(previousDigits)) {
                digits = digits.slice(previousDigits.length);
            } else if (dialDigits && digits.startsWith(dialDigits)) {
                digits = digits.slice(dialDigits.length);
            }

            return digits;
        }

        function update() {
            const country = getCountry();
            const dialCode = select.value;
            const maxLength = countryLengths[country] || 10;

            let digits = getNationalDigits().slice(0, maxLength);

            input.value = formatNational(digits, country, dialCode);
            input.dataset.nationalDigits = digits;
            previousDialCode = dialCode;
        }

        input.addEventListener("input", update);

        select.addEventListener("change", () => {
            previousDialCode = select.value;
            input.value = select.value;
            input.dataset.nationalDigits = "";
        });

        input.addEventListener("paste", () => {
            setTimeout(update, 0);
        });

        input.value = select.value;
        input.dataset.nationalDigits = "";

        return {
            getValue() {
                return input.value.trim();
            },

            getDigits() {
                return input.dataset.nationalDigits || "";
            },

            isValid() {
                const country = getCountry();
                const expectedLength = countryLengths[country] || 10;
                return this.getDigits().length === expectedLength;
            },

            getCountry() {
                return getCountry();
            },

            getDialCode() {
                return select.value;
            }
        };
    }

    return { init };
})();
