
document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. HOTEL ID
    // ==========================================

    const params = new URLSearchParams(window.location.search);
    const hotelId = params.get("id");

    if (!hotelId) {
        console.error("Qonaq Reviews: hotel ID not found.");
        return;
    }


    // ==========================================
    // 2. HTML ELEMENTS
    // ==========================================

    const form = document.getElementById("reviewForm");

    const ratingInput = document.getElementById("reviewRating");
    const ratingStarsPicker = document.getElementById("ratingStarsPicker");
    const ratingDescription = document.getElementById("ratingDescription");

    const textInput = document.getElementById("reviewText");

    const reviewsList = document.getElementById("reviewsList");
    const reviewsAverage = document.getElementById("reviewsAverage");
    const reviewsAverageStars = document.getElementById("reviewsAverageStars");
    const reviewsCount = document.getElementById("reviewsCount");
    const reviewsListCount = document.getElementById("reviewsListCount");

    const message = document.getElementById("reviewMessage");
    const submitButton = document.getElementById("reviewSubmit");
    const cancelButton = document.getElementById("cancelReview");
    const formTitle = document.getElementById("reviewFormTitle");
    const loginNote = document.getElementById("reviewLoginNote");
    const counter = document.getElementById("reviewCounter");

    // Custom delete modal
    const deleteReviewModal = document.getElementById("deleteReviewModal");
    const cancelDeleteReview = document.getElementById("cancelDeleteReview");
    const confirmDeleteReview = document.getElementById("confirmDeleteReview");


    // ==========================================
    // 3. CHECK REQUIRED ELEMENTS
    // ==========================================

    if (
        !form ||
        !ratingInput ||
        !ratingStarsPicker ||
        !ratingDescription ||
        !textInput ||
        !reviewsList
    ) {
        console.error("Qonaq Reviews: required HTML elements not found.");
        return;
    }

    if (
        !deleteReviewModal ||
        !cancelDeleteReview ||
        !confirmDeleteReview
    ) {
        console.error(
            "Qonaq Reviews: delete modal elements not found. Check hotel-details.html."
        );
    }


    // ==========================================
    // 4. USER AND STORAGE
    // ==========================================

    const session = localStorage.getItem("qonaqSession");
    const storageKey = "qonaqReviews_" + hotelId;

    let editingReviewId = null;
    let pendingDeleteReviewId = null;


    function getUser() {
        try {
            return JSON.parse(
                localStorage.getItem("qonaqUser") || "{}"
            );
        } catch {
            return {};
        }
    }


    function getUserEmail() {
        return getUser().email || session || "";
    }


    function getUserName() {
        const user = getUser();

        const fullName = [
            user.firstName,
            user.lastName
        ].filter(Boolean).join(" ");

        return fullName || "Гость Qonaq";
    }


    function getReviews() {
        try {
            const reviews = JSON.parse(
                localStorage.getItem(storageKey) || "[]"
            );

            return Array.isArray(reviews) ? reviews : [];

        } catch {
            return [];
        }
    }


    function saveReviews(reviews) {
        localStorage.setItem(
            storageKey,
            JSON.stringify(reviews)
        );
    }


    // ==========================================
    // 5. HELPER FUNCTIONS
    // ==========================================

    function formatDate(value) {
        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Дата не указана";
        }

        return date.toLocaleDateString("ru-RU", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }


    function showMessage(text, success = false) {
        if (!message) return;

        message.textContent = text;
        message.classList.toggle("success", success);
    }


    function getValidRating(value) {
        const rating = Number(value);

        if (
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5
        ) {
            return 5;
        }

        return rating;
    }


    function getStars(rating) {
        const value = Math.max(
            0,
            Math.min(5, Math.round(Number(rating) || 0))
        );

        return "★".repeat(value) + "☆".repeat(5 - value);
    }


    function pluralReviews(count) {
        const lastTwo = count % 100;
        const last = count % 10;

        if (lastTwo >= 11 && lastTwo <= 14) {
            return count + " отзывов";
        }

        if (last === 1) {
            return count + " отзыв";
        }

        if (last >= 2 && last <= 4) {
            return count + " отзыва";
        }

        return count + " отзывов";
    }


    // ==========================================
    // 6. INTERACTIVE STAR RATING
    // ==========================================

    const ratingLabels = {
        1: "Очень плохо",
        2: "Плохо",
        3: "Нормально",
        4: "Хорошо",
        5: "Отлично"
    };


    function setRating(value) {
        const rating = getValidRating(value);

        ratingInput.value = String(rating);

        const stars = ratingStarsPicker.querySelectorAll(".rating-star");

        stars.forEach(star => {
            const starValue = Number(star.dataset.rating);

            star.classList.toggle(
                "active",
                starValue <= rating
            );

            star.classList.remove("hovered");

            star.setAttribute(
                "aria-pressed",
                starValue === rating ? "true" : "false"
            );
        });

        ratingDescription.textContent = ratingLabels[rating];
    }


    ratingStarsPicker.querySelectorAll(".rating-star").forEach(star => {

        star.addEventListener("click", () => {
            setRating(star.dataset.rating);
        });


        star.addEventListener("mouseenter", () => {
            const value = Number(star.dataset.rating);

            ratingStarsPicker.querySelectorAll(".rating-star").forEach(item => {
                item.classList.toggle(
                    "hovered",
                    Number(item.dataset.rating) <= value
                );
            });

            ratingDescription.textContent = ratingLabels[value];
        });


        star.addEventListener("mouseleave", () => {
            setRating(ratingInput.value);
        });

    });


    setRating(5);


    // ==========================================
    // 7. UPDATE SUMMARY
    // ==========================================

    function updateSummary(reviews) {

        const validReviews = reviews.filter(review => {
            const rating = Number(review.rating);

            return (
                Number.isFinite(rating) &&
                rating >= 1 &&
                rating <= 5
            );
        });

        const count = validReviews.length;

        const average = count
            ? validReviews.reduce(
                (sum, review) => sum + Number(review.rating),
                0
            ) / count
            : 0;


        if (reviewsAverage) {
            reviewsAverage.textContent = average.toFixed(1);
        }

        if (reviewsAverageStars) {
            reviewsAverageStars.textContent = getStars(
                Math.round(average)
            );
        }

        if (reviewsCount) {
            reviewsCount.textContent = count
                ? pluralReviews(count)
                : "Пока нет отзывов";
        }

        if (reviewsListCount) {
            reviewsListCount.textContent = pluralReviews(count);
        }


        // Update hotel heading rating
        const detailRating = document.getElementById("detailRating");

        if (detailRating && count > 0) {
            detailRating.textContent = average.toFixed(1);
        }
    }


    // ==========================================
    // 8. CREATE RATING DISPLAY
    // ==========================================

    function createRatingDisplay(ratingValue) {

        const rating = getValidRating(ratingValue);

        const wrapper = document.createElement("div");
        wrapper.className = "review-rating-display";


        // Numeric rating
        const number = document.createElement("strong");
        number.className = "review-rating-number";
        number.textContent = rating.toFixed(1) + " / 5";


        // Stars
        const stars = document.createElement("span");
        stars.className = "review-stars";
        stars.textContent = getStars(rating);

        stars.setAttribute(
            "aria-label",
            rating + " из 5 звёзд"
        );


        wrapper.append(number, stars);

        return wrapper;
    }


    // ==========================================
    // 9. RENDER REVIEWS
    // ==========================================

    function renderReviews() {

        const reviews = getReviews();

        reviewsList.replaceChildren();

        updateSummary(reviews);


        // Empty state
        if (reviews.length === 0) {

            const empty = document.createElement("div");
            empty.className = "reviews-empty";

            const icon = document.createElement("i");
            icon.className = "fa-regular fa-comment-dots";

            const heading = document.createElement("h3");
            heading.textContent = "Здесь пока тихо";

            const description = document.createElement("p");
            description.textContent =
                "Станьте первым, кто поделится впечатлениями об этом отеле.";

            empty.append(icon, heading, description);

            reviewsList.appendChild(empty);

            return;
        }


        // Sort reviews
        reviews
            .slice()
            .sort((a, b) => {
                return new Date(b.date) - new Date(a.date);
            })
            .forEach(review => {

                const card = document.createElement("article");
                card.className = "review-card";


                // REVIEW HEADER

                const top = document.createElement("div");
                top.className = "review-top";


                // Avatar

                const avatar = document.createElement("div");
                avatar.className = "review-avatar";

                avatar.textContent =
                    (review.name || "Г").charAt(0).toUpperCase();


                // Author

                const author = document.createElement("div");
                author.className = "review-author";

                const name = document.createElement("strong");
                name.textContent = review.name || "Гость Qonaq";

                const date = document.createElement("p");
                date.textContent = formatDate(review.date);

                author.append(name, date);


                // Rating: number + stars

                const ratingDisplay = createRatingDisplay(review.rating);


                top.append(
                    avatar,
                    author,
                    ratingDisplay
                );


                // REVIEW TEXT

                const content = document.createElement("p");
                content.className = "review-content";
                content.textContent = review.text || "";

                card.append(top, content);


                // OWNER ACTIONS

                const isOwner =
                    review.userEmail === getUserEmail();


                if (isOwner) {

                    const actions = document.createElement("div");
                    actions.className = "review-actions";


                    // EDIT

                    const edit = document.createElement("button");

                    edit.type = "button";
                    edit.textContent = "Редактировать";

                    edit.addEventListener("click", () => {

                        editingReviewId = review.id;

                        setRating(review.rating);

                        textInput.value = review.text || "";

                        formTitle.textContent = "Изменить отзыв";

                        submitButton.innerHTML =
                            'Сохранить изменения <i class="fa-solid fa-check"></i>';

                        cancelButton.hidden = false;

                        updateCounter();

                        showMessage("");

                        form.scrollIntoView({
                            behavior: "smooth",
                            block: "center"
                        });

                    });


                    // DELETE

                    const remove = document.createElement("button");

                    remove.type = "button";
                    remove.textContent = "Удалить";

                    remove.addEventListener("click", () => {
                        openDeleteModal(review.id);
                    });


                    actions.append(edit, remove);
                    card.appendChild(actions);
                }


                reviewsList.appendChild(card);

            });
    }


    // ==========================================
    // 10. CUSTOM DELETE MODAL
    // ==========================================

    function openDeleteModal(reviewId) {

        if (!deleteReviewModal) {
            console.error("Qonaq: delete modal is missing.");
            return;
        }

        pendingDeleteReviewId = reviewId;

        deleteReviewModal.hidden = false;
        document.body.style.overflow = "hidden";

        cancelDeleteReview.focus();
    }


    function closeDeleteModal() {

        if (!deleteReviewModal) return;

        deleteReviewModal.hidden = true;

        pendingDeleteReviewId = null;

        document.body.style.overflow = "";
    }


    // Cancel deletion
    if (cancelDeleteReview) {
        cancelDeleteReview.addEventListener("click", closeDeleteModal);
    }


    // Confirm deletion
    if (confirmDeleteReview) {

        confirmDeleteReview.addEventListener("click", () => {

            if (!pendingDeleteReviewId) return;

            const reviewId = pendingDeleteReviewId;
            const email = getUserEmail();

            const reviews = getReviews();

            // Only delete the current user's review
            const reviewToDelete = reviews.find(review => {
                return (
                    review.id === reviewId &&
                    review.userEmail === email
                );
            });

            if (!reviewToDelete) {
                closeDeleteModal();
                showMessage("Не удалось найти ваш отзыв.");
                return;
            }


            const updatedReviews = reviews.filter(
                review => review.id !== reviewId
            );

            saveReviews(updatedReviews);


            if (editingReviewId === reviewId) {
                resetForm();
            }


            closeDeleteModal();

            renderReviews();

            showMessage("Ваш отзыв удалён.", true);

        });

    }


    // Close by clicking outside
    if (deleteReviewModal) {

        deleteReviewModal.addEventListener("click", event => {

            if (event.target === deleteReviewModal) {
                closeDeleteModal();
            }

        });

    }


    // Close with Escape
    document.addEventListener("keydown", event => {

        if (
            event.key === "Escape" &&
            deleteReviewModal &&
            !deleteReviewModal.hidden
        ) {
            closeDeleteModal();
        }

    });


    // ==========================================
    // 11. CHARACTER COUNTER
    // ==========================================

    function updateCounter() {

        if (!counter) return;

        counter.textContent =
            textInput.value.length + " / 1000 символов";
    }


    textInput.addEventListener("input", updateCounter);


    // ==========================================
    // 12. RESET FORM
    // ==========================================

    function resetForm() {

        editingReviewId = null;

        form.reset();

        setRating(5);

        if (formTitle) {
            formTitle.textContent = "Поделитесь впечатлениями";
        }

        submitButton.innerHTML =
            'Опубликовать отзыв <i class="fa-solid fa-arrow-right"></i>';

        cancelButton.hidden = true;

        updateCounter();

        showMessage("");
    }


    cancelButton.addEventListener("click", resetForm);


    // ==========================================
    // 13. LOGIN CHECK
    // ==========================================

    if (!session) {

        form.hidden = true;

        if (loginNote) {
            loginNote.hidden = false;
        }

    } else if (loginNote) {

        loginNote.hidden = true;

    }


    // ==========================================
    // 14. SUBMIT REVIEW
    // ==========================================

    form.addEventListener("submit", event => {

        event.preventDefault();


        if (!session) {
            showMessage("Сначала войдите в аккаунт.");
            return;
        }


        const rating = Number(ratingInput.value);
        const text = textInput.value.trim();

        const email = getUserEmail();


        // Validate rating

        if (
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5
        ) {
            showMessage("Выберите оценку от 1 до 5.");
            return;
        }


        // Validate text

        if (text.length < 10) {
            showMessage(
                "Отзыв должен содержать минимум 10 символов."
            );
            return;
        }

        if (text.length > 1000) {
            showMessage(
                "Отзыв не может содержать более 1000 символов."
            );
            return;
        }


        if (!email) {
            showMessage(
                "Не удалось определить аккаунт. Войдите заново."
            );
            return;
        }


        const reviews = getReviews();


        // EDIT REVIEW

        if (editingReviewId) {

            const index = reviews.findIndex(review => {
                return (
                    review.id === editingReviewId &&
                    review.userEmail === email
                );
            });


            if (index === -1) {
                showMessage("Не удалось найти ваш отзыв.");
                return;
            }


            reviews[index].rating = rating;
            reviews[index].text = text;
            reviews[index].updatedAt = new Date().toISOString();


        } else {

            // CHECK DUPLICATE

            const alreadyReviewed = reviews.some(review => {
                return review.userEmail === email;
            });


            if (alreadyReviewed) {

                showMessage(
                    "Вы уже оставили отзыв об этом отеле. Можете изменить его ниже."
                );

                return;
            }


            // CREATE REVIEW

            reviews.push({

                id: "review-" + Date.now(),

                userEmail: email,

                name: getUserName(),

                rating: rating,

                text: text,

                date: new Date().toISOString()

            });

        }


        // SAVE

        saveReviews(reviews);

        resetForm();

        renderReviews();

        showMessage(
            "Ваш отзыв успешно сохранён!",
            true
        );

    });


    // ==========================================
    // 15. INITIALIZE
    // ==========================================

    renderReviews();

    setRating(5);

    updateCounter();

    console.log(
        "Qonaq Reviews initialized for hotel:",
        hotelId
    );

});
