/* Copilot was used to help make the slider (for Your SUpport in Action section) and the FAQ accordion possible. */

/* EMAIL SIGN UP (EmailJS)
   Setup adapted from the in-class contact form example */
const EMAILJS_USER_ID = "UzBlFt0_a4yqIMTiH";
const EMAILJS_SERVICE_ID = "service_i90d2q5";
const EMAILJS_TEMPLATE_ID = "template_jem3g3y";

window.addEventListener("DOMContentLoaded", () => {

    if (window.emailjs) {
        emailjs.init(EMAILJS_USER_ID);
    }

    document.querySelectorAll(".signup-form").forEach((form) => {
        const emailInput = form.querySelector('input[type="email"]');
        const button = form.querySelector("button");
        const status = form.querySelector(".form-status");

        function showStatus(message, state) {
            status.textContent = message;
            status.dataset.state = state;
        }

        form.addEventListener("submit", (event) => {
            event.preventDefault();

            // Simple validation before sending
            if (!emailInput.value.trim() || !emailInput.checkValidity()) {
                emailInput.classList.add("is-invalid");
                showStatus("Please enter a valid email address.", "error");
                emailInput.focus();
                return;
            }
            emailInput.classList.remove("is-invalid");

            if (!window.emailjs) {
                showStatus("Sorry, the sign up service could not load. Please try again later.", "error");
                return;
            }

            button.disabled = true;
            showStatus("Sending...", "");

            emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form)
                .then(() => {
                    showStatus("Thanks! Your free guide is on its way.", "success");
                    form.reset();
                })
                .catch((error) => {
                    console.error("EmailJS error:", error);
                    showStatus("Something went wrong. Please try again.", "error");
                })
                .finally(() => {
                    button.disabled = false;
                });
        });

        emailInput.addEventListener("input", () => emailInput.classList.remove("is-invalid"));
    });

    initSlider();
    initFaq();
});

/* SLIDER
   The gold handle matches how much of the card row is visible.
   Dragging it (or clicking the bar) scrolls the cards, and
   scrolling/swiping the cards moves the handle. */
function initSlider() {
    const cards = document.querySelector(".cards");
    const track = document.querySelector(".slider-track");
    const rail = document.querySelector(".slider-rail");
    const thumb = document.querySelector(".slider-thumb");
    if (!cards || !track || !rail || !thumb) return;

    let dragging = false;
    let startX = 0;
    let startScroll = 0;

    // Size and position the handle from the cards' scroll position
    function updateThumb() {
        const maxScroll = cards.scrollWidth - cards.clientWidth;
        const railWidth = rail.clientWidth;
        const thumbWidth = Math.max(40, railWidth * (cards.clientWidth / cards.scrollWidth));
        const progress = maxScroll > 0 ? cards.scrollLeft / maxScroll : 0;

        thumb.style.width = thumbWidth + "px";
        thumb.style.transform = `translateX(${progress * (railWidth - thumbWidth)}px)`;
    }

    cards.addEventListener("scroll", updateThumb, { passive: true });
    window.addEventListener("resize", updateThumb);
    updateThumb();

    // Drag the handle
    thumb.addEventListener("pointerdown", (event) => {
        dragging = true;
        startX = event.clientX;
        startScroll = cards.scrollLeft;
        cards.classList.add("dragging"); // turn off snapping while dragging
        thumb.setPointerCapture(event.pointerId);
        event.stopPropagation();
    });

    thumb.addEventListener("pointermove", (event) => {
        if (!dragging) return;
        const maxScroll = cards.scrollWidth - cards.clientWidth;
        const travel = rail.clientWidth - thumb.offsetWidth;
        const scrollPerPixel = travel > 0 ? maxScroll / travel : 0;
        cards.scrollLeft = startScroll + (event.clientX - startX) * scrollPerPixel;
    });

    function endDrag() {
        if (!dragging) return;
        dragging = false;
        cards.classList.remove("dragging"); // snapping returns and settles on the nearest card
    }
    thumb.addEventListener("pointerup", endDrag);
    thumb.addEventListener("pointercancel", endDrag);

    // Click the bar to jump there
    track.addEventListener("click", (event) => {
        if (event.target === thumb) return;
        const rect = rail.getBoundingClientRect();
        const maxScroll = cards.scrollWidth - cards.clientWidth;
        const travel = rail.clientWidth - thumb.offsetWidth;
        const clickPos = event.clientX - rect.left - thumb.offsetWidth / 2;
        const progress = travel > 0 ? Math.min(Math.max(clickPos / travel, 0), 1) : 0;
        cards.scrollTo({ left: progress * maxScroll, behavior: "smooth" });
    });

}

/* FAQ ACCORDION
   Opens one answer at a time. The slide animation is done in CSS. */
function initFaq() {
    const items = document.querySelectorAll(".faq-item");

    items.forEach((item) => {
        const question = item.querySelector(".faq-q");

        question.addEventListener("click", () => {
            const isOpen = item.classList.contains("open");

            // Close everything first
            items.forEach((other) => {
                other.classList.remove("open");
            });

            // Re-open this one unless it was already open
            if (!isOpen) {
                item.classList.add("open");
            }
        });
    });
}
