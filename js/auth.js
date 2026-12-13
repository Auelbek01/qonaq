
document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("authForm");

    const loginTab = document.getElementById("loginTab");
    const registerTab = document.getElementById("registerTab");

    const firstNameField = document.getElementById("firstNameField");
    const lastNameField = document.getElementById("lastNameField");
    const phoneField = document.getElementById("phoneField");
    const authPhoneField = document.getElementById("authPhoneField");
    const confirmPasswordField =
        document.getElementById("confirmPasswordField");

    const firstName = document.getElementById("authFirstName");
    const lastName = document.getElementById("authLastName");
    const phone = document.getElementById("authPhone");
    const phoneCountry = document.getElementById("authPhoneCountry");
    const email = document.getElementById("authEmail");
    const password = document.getElementById("authPassword");
    const confirmPassword =
        document.getElementById("authConfirmPassword");

    const title = document.getElementById("authTitle");
    const label = document.getElementById("authLabel");
    const description = document.getElementById("authDescription");
    const submit = document.getElementById("authSubmit");
    const message = document.getElementById("authMessage");

    const togglePassword = document.getElementById("togglePassword");

    let mode = "login";

    const phoneController = window.QonaqPhone
        ? window.QonaqPhone.init(phone, phoneCountry)
        : null;

    function readAccounts() {
        try {
            const accounts = JSON.parse(
                localStorage.getItem("qonaqAccounts") || "[]"
            );

            return Array.isArray(accounts) ? accounts : [];
        } catch {
            return [];
        }
    }

    function showMessage(text, success = false) {
        message.textContent = text;
        message.classList.toggle("success", success);
    }

    function setMode(nextMode) {
        mode = nextMode;

        const registering = mode === "register";

        loginTab.classList.toggle("active", !registering);
        registerTab.classList.toggle("active", registering);

        firstNameField.hidden = !registering;
        lastNameField.hidden = !registering;
        phoneField.hidden = !registering;
        authPhoneField.hidden = !registering;
        confirmPasswordField.hidden = !registering;

        firstName.required = registering;
        lastName.required = registering;
        phone.required = registering;
        phoneCountry.required = registering;
        confirmPassword.required = registering;

        password.autocomplete =
            registering ? "new-password" : "current-password";

        title.textContent =
            registering ? "Создайте аккаунт." : "С возвращением.";

        label.textContent =
            registering ? "ПРИСОЕДИНЯЙТЕСЬ К QONAQ" : "ДОБРО ПОЖАЛОВАТЬ";

        description.textContent =
            registering
                ? "Зарегистрируйтесь, чтобы сохранять свои путешествия."
                : "Войдите в свой аккаунт, чтобы продолжить путешествие.";

        submit.innerHTML = registering
            ? 'Создать аккаунт <i class="fa-solid fa-arrow-right"></i>'
            : 'Войти <i class="fa-solid fa-arrow-right"></i>';

        showMessage("");
    }

    loginTab.addEventListener("click", () => setMode("login"));
    registerTab.addEventListener("click", () => setMode("register"));

    togglePassword.addEventListener("click", () => {
        const isHidden = password.type === "password";

        password.type = isHidden ? "text" : "password";

        togglePassword.innerHTML = isHidden
            ? '<i class="fa-solid fa-eye-slash"></i>'
            : '<i class="fa-solid fa-eye"></i>';
    });

    async function hashPassword(value) {
        if (!window.crypto?.subtle) {
            throw new Error(
                "Безопасное хеширование недоступно. Откройте сайт через Live Server."
            );
        }

        const data = new TextEncoder().encode(value);
        const hash = await crypto.subtle.digest("SHA-256", data);

        return Array.from(new Uint8Array(hash))
            .map(byte => byte.toString(16).padStart(2, "0"))
            .join("");
    }

    form.addEventListener("submit", async (event) => {

        event.preventDefault();
        showMessage("");

        if (!form.reportValidity()) return;

        const normalizedEmail = email.value.trim().toLowerCase();
        const enteredPassword = password.value;

        submit.disabled = true;

        try {

            const accounts = readAccounts();

            if (mode === "register") {

                const first = firstName.value.trim();
                const last = lastName.value.trim();
                const phoneValue = phoneController
                    ? phoneController.getValue()
                    : phone.value.trim();

                if (!phoneController || !phoneController.isValid()) {
                    showMessage("Проверьте номер телефона. Указано неверное количество цифр.");
                    return;
                }

                if (enteredPassword.length < 8) {
                    showMessage("Пароль должен содержать минимум 8 символов.");
                    return;
                }

                if (enteredPassword !== confirmPassword.value) {
                    showMessage("Пароли не совпадают.");
                    return;
                }

                const existing = accounts.some(
                    account => account.email === normalizedEmail
                );

                if (existing) {
                    showMessage("Аккаунт с таким email уже существует.");
                    return;
                }

                const passwordHash = await hashPassword(enteredPassword);

                const newAccount = {
                    firstName: first,
                    lastName: last,
                    phone: phoneValue,
                    phoneCountry: phoneController.getCountry(),
                    phoneDialCode: phoneController.getDialCode(),
                    email: normalizedEmail,
                    passwordHash,
                    createdAt: new Date().toISOString()
                };

                accounts.push(newAccount);

                localStorage.setItem(
                    "qonaqAccounts",
                    JSON.stringify(accounts)
                );

                localStorage.setItem("qonaqSession", normalizedEmail);

                localStorage.setItem(
                    "qonaqUser",
                    JSON.stringify({
                        firstName: first,
                        lastName: last,
                        phone: phoneValue,
                        phoneCountry: newAccount.phoneCountry,
                        phoneDialCode: newAccount.phoneDialCode,
                        email: normalizedEmail
                    })
                );

                showMessage("Аккаунт успешно создан!", true);

                window.location.href = "account.html";

            } else {

                const account = accounts.find(
                    item => item.email === normalizedEmail
                );

                if (!account) {
                    showMessage("Аккаунт с таким email не найден.");
                    return;
                }

                const enteredHash = await hashPassword(enteredPassword);

                if (enteredHash !== account.passwordHash) {
                    showMessage("Неверный email или пароль.");
                    return;
                }

                localStorage.setItem("qonaqSession", normalizedEmail);

                localStorage.setItem(
                    "qonaqUser",
                    JSON.stringify({
                        firstName: account.firstName,
                        lastName: account.lastName,
                        phone: account.phone || "",
                        phoneCountry: account.phoneCountry || "KZ",
                        phoneDialCode: account.phoneDialCode || "+7",
                        email: account.email
                    })
                );

                window.location.href = "account.html";
            }

        } catch (error) {
            showMessage(error.message || "Произошла ошибка. Попробуйте ещё раз.");
        } finally {
            submit.disabled = false;
        }

    });

    setMode("login");

    console.log("Qonaq authentication initialized.");

});
