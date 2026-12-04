document.addEventListener('DOMContentLoaded', () => {
    const menuButton = document.querySelector('.menu-button');
    const menu = document.querySelector('.mobile-menu');
    if (!menuButton || !menu) return;
    function setMenuState(isOpen, returnFocus = false) {
        menu.classList.toggle('open', isOpen);
        menuButton.setAttribute(
            'aria-expanded',
            isOpen ? 'true' : 'false'
        );

        menuButton.setAttribute(
            'aria-label',
            isOpen ? 'Close navigation' : 'Open navigation'
        );

        if (!isOpen && returnFocus) {
            menuButton.focus();
        }
    }

    // Open / close from menu button
    menuButton.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const isOpen =
            menuButton.getAttribute('aria-expanded') === 'true';
        setMenuState(!isOpen);
    });

    // Close when a navigation link is selected
    menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            setMenuState(false);
        });
    });

    // Escape closes the menu and returns focus to the button
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        const isOpen =
            menuButton.getAttribute('aria-expanded') === 'true';
        if (!isOpen) return;
        e.preventDefault();
        setMenuState(false, true);
    });
});

/* ==========================
   Project Cards Flip
========================== */
document.addEventListener('DOMContentLoaded', () => {

    document.querySelectorAll('.project-card').forEach(card => {

        const toggle =
            card.querySelector('.project-card-toggle');

        const initialLabel = toggle?.getAttribute('aria-label')
            || 'Show tile edge profile used in this project';
        const back = card.querySelector('.project-card-back');
        const front = card.querySelector('.project-card-front');

        const setFlipped = (isFlipped) => {

            card.classList.toggle(
                'is-flipped',
                isFlipped
            );

            if (back) back.inert = !isFlipped;
            if (front) front.inert = isFlipped;
            if (!toggle) return;

            toggle.setAttribute(
                'aria-expanded',
                String(isFlipped)
            );

            toggle.setAttribute(
                'aria-label',
                isFlipped
                    ? 'Show project photo'
                    : initialLabel
            );
        };

        card.addEventListener('click', event => {

            /* Protect any links we may add
               to the back of the card later. */
            if (event.target.closest('a')) {
                return;
            }

            setFlipped(
                !card.classList.contains('is-flipped')
            );
        });
        setFlipped(false);

    });

});

/* =========================================================
   20.10 - SHARED GALLERY SYSTEM
   Service images + client reviews
========================================================= */

(() => {

    const galleryCards =
        Array.from(
            document.querySelectorAll(
                "[data-service-gallery]"
            )
        );

    if (!galleryCards.length) {
        return;
    }

    const reducedMotion =
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

    const galleries = [];

    galleryCards.forEach(card => {

        const track =
            card.querySelector(
                "[data-gallery-track]"
            );

        const slides =
            Array.from(
                card.querySelectorAll(
                    ".service-gallery-slide, .review-gallery-slide"
                )
            );

        card.classList.toggle(
            "has-single-gallery-image",
            slides.length === 1
        );

        /* =====================================
           DETAIL PAGE EXPAND / COLLAPSE BUTTON
        ===================================== */
        
        if (
            card.classList.contains("service-detail") &&
            !card.querySelector("[data-gallery-toggle]")
        ) {
        
            const galleryMedia =
                card.querySelector(
                    ".service-detail-image"
                );
        
            const heading =
                card.querySelector(
                    ".service-detail-main h2"
                );
        
            const serviceName =
                heading
                    ? heading.textContent
                        .replace(/\s+/g, " ")
                        .trim()
                        .replace(/^\d+\s*/, "")
                    : "service";
        
            if (
                galleryMedia &&
                track?.id
            ) {
        
                const expandButton =
                    document.createElement("button");
        
                expandButton.type = "button";
        
                expandButton.className =
                    "service-gallery-expand";
        
                expandButton.setAttribute(
                    "data-gallery-toggle",
                    ""
                );
        
                expandButton.setAttribute(
                    "data-label-open",
                    `Expand ${serviceName}`
                );
        
                expandButton.setAttribute(
                    "data-label-close",
                    `Collapse ${serviceName}`
                );
        
                expandButton.setAttribute(
                    "aria-label",
                    `Expand ${serviceName}`
                );
        
                expandButton.setAttribute(
                    "aria-expanded",
                    "false"
                );
        
                expandButton.setAttribute(
                    "aria-controls",
                    track.id
                );
        
                expandButton.textContent = "+";
        
                galleryMedia.appendChild(
                    expandButton
                );
            }
        }

        const toggles =
            Array.from(
                card.querySelectorAll(
                    "[data-gallery-toggle]"
                )
            );
        
        const alwaysOpen =
            card.hasAttribute(
                "data-gallery-always-open"
            );

        const isReviewGallery =
            card.hasAttribute(
                "data-review-gallery"
            );

        const previousButton =
            card.querySelector(
                "[data-gallery-prev]"
            );

        const nextButton =
            card.querySelector(
                "[data-gallery-next]"
            );

        const currentCounter =
            card.querySelector(
                "[data-gallery-current]"
            );

        const totalCounter =
            card.querySelector(
                "[data-gallery-total]"
            );

        if (
            !track ||
            !slides.length ||
            (!alwaysOpen && !toggles.length) ||
            (!isReviewGallery && !previousButton) ||
            !nextButton ||
            !currentCounter ||
            !totalCounter
        ) {
            return;
        }

        let currentIndex = 0;

        let scrollFrame = null;

        /* =============================
            MOBILE REVIEW HEIGHT
        ============================= */

        const mobileReviewQuery =
            isReviewGallery
                ? window.matchMedia(
                    "(max-width: 700px)"
                )
                : null;

        const syncReviewTrackHeight = () => {

            if (!isReviewGallery) {
                return;
            }

            if (!mobileReviewQuery.matches) {

                track.style.height = "";

                return;
            }

            const activeSlide =
                slides[currentIndex];

            if (!activeSlide) {
                return;
            }

            requestAnimationFrame(() => {

                track.style.height =
                    `${activeSlide.scrollHeight}px`;
            });
        };

        const reviewHeightObserver =
            isReviewGallery &&
            "ResizeObserver" in window
                ? new ResizeObserver(
                    () => {
                        syncReviewTrackHeight();
                    }
                )
                : null;

        if (reviewHeightObserver) {

            slides.forEach(slide => {

                reviewHeightObserver.observe(
                    slide
                );
            });
        }

        /* =============================
            20.11 - LAZY GALLERY IMAGES
        ============================= */

        /*
        * Large service-gallery assets are only
        * requested once that service is expanded.
        *
        * Review galleries contain no gallery
        * images, so this safely does nothing there.
        */

        const loadGalleryImages = () => {

            const images =
                card.querySelectorAll(
                    "img[data-gallery-src]"
                );

            images.forEach(image => {

                const source =
                    image.dataset.gallerySrc;

                if (!source) {
                    return;
                }

                image.loading = "eager";
                image.src = source;
                image.removeAttribute(
                    "data-gallery-src"
                );
            });
        };
        
        /* ==========================
            20.12 - INTERFACE STATE
        ========================== */

        const updateInterface = () => {

            currentCounter.textContent =
                String(
                    currentIndex + 1
                );

            totalCounter.textContent =
                String(
                    slides.length
                );

            slides.forEach(
                (slide, index) => {

                    slide.setAttribute(
                        "aria-hidden",

                        index === currentIndex
                            ? "false"
                            : "true"
                    );
                    
                    if (
                        isReviewGallery &&
                        index !== currentIndex
                    ) {

                        slide
                            .querySelectorAll(
                                ".review-text-details[open]"
                            )
                            .forEach(details => {

                                details.removeAttribute(
                                    "open"
                                );
                            });

                        slide
                            .querySelectorAll(
                                "[data-review-photo-gallery].is-photo-open"
                            )
                            .forEach(photoGallery => {

                                photoGallery.dispatchEvent(
                                    new Event(
                                        "review-photo-close"
                                    )
                                );
                            });
                    }
                }
            );
            syncReviewTrackHeight();
        };

        /* ==========================
            20.13 - GALLERY STATE
        ========================== */

        const setExpanded =
            expanded => {

                card.classList.toggle(
                    "is-gallery-open",
                    expanded
                );

                toggles.forEach(toggle => {

                    toggle.setAttribute(
                        "aria-expanded",
                        String(expanded)
                    );

                    if (
                        toggle.tagName ===
                        "BUTTON"
                    ) {

                        const label =
                            expanded
                                ? toggle.dataset.labelClose
                                : toggle.dataset.labelOpen;

                        if (label) {

                            toggle.setAttribute(
                                "aria-label",
                                label
                            );
                        }
                    }
                });
            };

        const goToSlide = (
            index,
            behavior =
                reducedMotion.matches
                    ? "auto"
                    : "smooth"
        ) => {

            currentIndex =
                (
                    index +
                    slides.length
                ) %
                slides.length;
            track.scrollTo({
                left:
                    currentIndex *
                    track.clientWidth,
                behavior
            });
            updateInterface();
        };

        const closeGallery = () => {
            if (alwaysOpen) {
                return;
            }
            setExpanded(false);

            currentIndex = 0;

            track.scrollTo({
                left: 0,
                behavior: "auto"
            });

            updateInterface();

        };

        const openGallery = () => {

            /*
            * Preserve the clicked module's
            * position in the viewport.
            */

            const originalTop =
                card.getBoundingClientRect().top;

            /*
            * Only one expandable service gallery
            * is open at a time.
            *
            * Always-open galleries, such as
            * testimonials, are not added here.
            */

            galleries.forEach(gallery => {
                if (
                    gallery.card !== card
                ) {
                    gallery.close();
                }
            });

            loadGalleryImages();

            setExpanded(true);

            requestAnimationFrame(() => {

                goToSlide(
                    0,
                    "auto"
                );

                const newTop =
                    card.getBoundingClientRect().top;

                const movement =
                    newTop - originalTop;
                if (
                    Math.abs(movement) > 1
                ) {
                    window.scrollBy({
                        top: movement,
                        behavior: "auto"
                    });
                }
            });
        };

        /* ==========================
            20.14 - BUTTON CONTROLS
        ========================== */

        toggles.forEach(toggle => {

            toggle.addEventListener(
                "click",
                event => {
                    /*
                    * The Services-page href
                    * remains a valid no-JS
                    * fallback.
                    */
                    if (
                        toggle.tagName ===
                        "A"
                    ) {
                        event.preventDefault();

                    }
                    const isOpen =
                        card.classList.contains(
                            "is-gallery-open"
                        );
                    if (isOpen) {
                        closeGallery();
                    } else {
                        openGallery();
                    }
                }
            );
        });

        if (previousButton) {

            previousButton.addEventListener(
                "click",
                () => {
                    goToSlide(
                        currentIndex - 1
                    );
                }
            );
        }

        nextButton.addEventListener(
            "click",
            () => {
                goToSlide(
                    currentIndex + 1
                );
            }
        );

        /* ==========================
            20.15 - SWIPE / SCROLL
        ========================== */

        /*
        * Keep the counter and active slide
        * synchronized after manual swiping.
        */

        track.addEventListener(
            "scroll",
            () => {

                if (
                    !card.classList.contains(
                        "is-gallery-open"
                    )
                ) {
                    return;
                }

                if (scrollFrame) {

                    cancelAnimationFrame(
                        scrollFrame
                    );
                }

                scrollFrame =
                    requestAnimationFrame(
                        () => {

                            const width =
                                track.clientWidth;

                            if (!width) {
                                return;
                            }

                            currentIndex =
                                Math.max(
                                    0,
                                    Math.min(
                                        Math.round(
                                            track.scrollLeft /
                                            width
                                        ),
                                        slides.length - 1
                                    )
                                );
                            updateInterface();
                        }
                    );
            },
            {
                passive: true
            }
        );

        /* ==========================
            20.16 - KEYBOARD NAVIGATION
        ========================== */

        track.addEventListener(
            "keydown",
            event => {

                if (
                    !card.classList.contains(
                        "is-gallery-open"
                    )
                ) {
                    return;
                }

                if (
                    event.key ===
                    "ArrowLeft"
                ) {

                    event.preventDefault();

                    goToSlide(
                        currentIndex - 1
                    );
                }

                if (
                    event.key ===
                    "ArrowRight"
                ) {
                    event.preventDefault();

                    goToSlide(
                        currentIndex + 1
                    );
                }

                if (
                    event.key ===
                        "Escape" &&
                    !alwaysOpen
                ) {
                    event.preventDefault();
                    closeGallery();
                }
            }
        );

        /* ==========================
            20.17 - RESIZE HANDLING
        ========================== */

        /*
        * Realign the active slide after
        * orientation or viewport changes.
        */

        window.addEventListener(
            "resize",
            () => {
                if (
                    !card.classList.contains(
                        "is-gallery-open"
                    )
                ) {
                    return;
                }
                goToSlide(
                    currentIndex,
                    "auto"
                );
            }
        );

        /* ==========================
            20.18 - INITIALISATION
        ========================== */

        if (alwaysOpen) {
            card.classList.add(
                "is-gallery-open"
            );
        }

        updateInterface();

        if (!alwaysOpen) {
            galleries.push({
                card,
                open: openGallery,
                close: closeGallery
            });
        }
    });

    /* =====================================
       OPEN LINKED SERVICE AUTOMATICALLY
       e.g. profiles.html#half-bullnose
    ===================================== */
    
    const openLinkedGallery = () => {
    
        if (!window.location.hash) {
            return;
        }
    
        let targetId =
            window.location.hash.slice(1);
    
        try {
            targetId =
                decodeURIComponent(targetId);
        } catch {
            /* Keep raw hash if decoding fails */
        }
    
        const target =
            document.getElementById(
                targetId
            );
    
        if (!target) {
            return;
        }
    
        const card =
            target.matches(
                "[data-service-gallery]"
            )
                ? target
                : target.closest(
                    "[data-service-gallery]"
                );
    
        if (!card) {
            return;
        }
    
        const gallery =
            galleries.find(
                item =>
                    item.card === card
            );
    
        if (!gallery) {
            return;
        }
    
        gallery.open();
    
        /*
         * Wait for the card to finish
         * changing layout, then put its
         * top neatly into view.
         */
        requestAnimationFrame(() => {
    
            requestAnimationFrame(() => {
    
                card.scrollIntoView({
                    behavior: "auto",
                    block: "start"
                });
    
            });
    
        });
    };
    
    
    /* Initial page load with #profile */
    
    openLinkedGallery();
    
    
    /* Also support hash changes
       without a full reload */
    
    window.addEventListener(
        "hashchange",
        openLinkedGallery
    );
    
})();

/* ==========================
   Contact Form
   Attachment validation
========================== */

document.addEventListener('DOMContentLoaded', () => {
    const form =
        document.getElementById('contact-form');

    if (!form) return;

    const status =
        document.getElementById('form-status');

    const params =
        new URLSearchParams(window.location.search);
    
    if (
        params.get('sent') === '1' &&
        status
    ) {
        status.hidden = false;
    
        status.textContent =
            'Thanks — your enquiry has been sent. We’ll be in touch shortly.';
    
        status.classList.remove('is-error');
        status.classList.add('is-success');
    
        history.replaceState(
            {},
            '',
            `${window.location.pathname}#contact-form`
        );
    }

    const fileInputs =
        Array.from(
            form.querySelectorAll(
                'input[type="file"]'
            )
        );

    const MAX_TOTAL_SIZE =
        10 * 1024 * 1024;

    form.addEventListener('submit', (event) => {
        const totalSize =
            fileInputs.reduce(
                (total, input) => {
                    const file =
                        input.files?.[0];

                    return total +
                        (file ? file.size : 0);
                },
                0
            );

        if (totalSize <= MAX_TOTAL_SIZE) {
            return;
        }

        event.preventDefault();

        if (status) {
            status.hidden = false;
            status.textContent =
                'Your photos must be 10 MB or less combined.';

            status.classList.remove(
                'is-success'
            );

            status.classList.add(
                'is-error'
            );
        }

        fileInputs[0]?.focus();
    });
});

/* ==========================
   MANUAL CUSTOMER REVIEWS
========================== */

(() => {
    const gallery = document.querySelector('[data-review-gallery]');

    if (!gallery) return;

    const track =
        gallery.querySelector('[data-review-track]');

    const slides =
        Array.from(
            gallery.querySelectorAll('.review-gallery-slide')
        );

    const nextButton =
        gallery.querySelector('[data-review-next]');

    if (!track || !slides.length || !nextButton) return;

    let currentIndex = 0;
    let scrollFrame = null;

    // Keep only the active review accessible.
    function syncReviewAccessibility() {
        slides.forEach((slide, index) => {
            const isActive = index === currentIndex;
            slide.inert = !isActive;
            slide.setAttribute('aria-hidden', String(!isActive));
        });
    }

    const reducedMotion =
        window.matchMedia('(prefers-reduced-motion: reduce)');

    const mobileQuery =
        window.matchMedia('(max-width: 720px)');

    /* --------------------------
       Relative review dates
    -------------------------- */

    function getReviewDate(element) {
        const exactDate =
            element.dataset.reviewDate;

        if (exactDate) {
            return new Date(`${exactDate}T12:00:00`);
        }

        const captured =
            element.dataset.reviewCaptured;

        if (!captured) return null;

        const date =
            new Date(`${captured}T12:00:00`);

        const months =
            Number(element.dataset.reviewAgeMonths || 0);

        const years =
            Number(element.dataset.reviewAgeYears || 0);

        if (months) {
            date.setMonth(
                date.getMonth() - months
            );
        }

        if (years) {
            date.setFullYear(
                date.getFullYear() - years
            );
        }

        return date;
    }

    function getCalendarMonthsBetween(start, end) {
        let months =
            (
                end.getFullYear() -
                start.getFullYear()
            ) * 12;

        months +=
            end.getMonth() -
            start.getMonth();

        if (end.getDate() < start.getDate()) {
            months -= 1;
        }

        return Math.max(0, months);
    }

    function formatRelativeDate(date) {
        const now = new Date();

        const milliseconds =
            now.getTime() -
            date.getTime();

        const days =
            Math.max(
                0,
                Math.floor(
                    milliseconds /
                    86400000
                )
            );

        if (days < 1) {
            return 'today';
        }

        if (days < 7) {
            return `${days} ${days === 1 ? 'day' : 'days'} ago`;
        }

        const months =
            getCalendarMonthsBetween(
                date,
                now
            );

        if (months < 1) {
            const weeks =
                Math.max(
                    1,
                    Math.floor(days / 7)
                );

            return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
        }

        if (months < 12) {
            return `${months} ${months === 1 ? 'month' : 'months'} ago`;
        }

        const years =
            Math.floor(months / 12);

        return `${years} ${years === 1 ? 'year' : 'years'} ago`;
    }

    document
        .querySelectorAll('.review-relative-date')
        .forEach(element => {

            const reviewDate =
                getReviewDate(element);

            if (!reviewDate) return;

            element.dateTime =
                reviewDate
                    .toISOString()
                    .slice(0, 10);

            element.textContent =
                formatRelativeDate(
                    reviewDate
                );
        });

    /* --------------------------
       Gallery sizing
    -------------------------- */

    function syncTrackHeight() {
        requestAnimationFrame(() => {
            const activeSlide = slides[currentIndex];

            if (!activeSlide) return;

            track.style.height =
                `${Math.ceil(activeSlide.getBoundingClientRect().height)}px`;
        });
    }

    if ('ResizeObserver' in window) {
        const observer =
            new ResizeObserver(
                syncTrackHeight
            );

        slides.forEach(slide => {
            observer.observe(slide);
        });
    }

    /* --------------------------
       Gallery navigation
    -------------------------- */

    function goToSlide(index) {
        currentIndex =
            (
                index +
                slides.length
            ) %
            slides.length;
        syncReviewAccessibility();
        track.scrollTo({
            left:
                currentIndex *
                track.clientWidth,

            behavior:
                reducedMotion.matches
                    ? 'auto'
                    : 'smooth'
        });

        syncTrackHeight();
    }

    nextButton.addEventListener(
        'click',
        () => {
            goToSlide(
                currentIndex + 1
            );
        }
    );

    track.addEventListener(
        'scroll',
        () => {
            if (scrollFrame) {
                cancelAnimationFrame(
                    scrollFrame
                );
            }

            scrollFrame =
                requestAnimationFrame(
                    () => {
                        const width =
                            track.clientWidth;

                        if (!width) return;

                        currentIndex =
                            Math.max(
                                0,
                                Math.min(
                                    Math.round(
                                        track.scrollLeft /
                                        width
                                    ),
                                    slides.length - 1
                                )
                            );

                        syncReviewAccessibility();
                        syncTrackHeight();
                    }
                );
        },
        { passive: true }
    );

    track.addEventListener(
        'keydown',
        event => {

            if (event.key === 'ArrowRight') {
                event.preventDefault();

                goToSlide(
                    currentIndex + 1
                );
            }

            if (event.key === 'ArrowLeft') {
                event.preventDefault();

                goToSlide(
                    currentIndex - 1
                );
            }
        }
    );

    mobileQuery.addEventListener?.(
        'change',
        syncTrackHeight
    );

    syncReviewAccessibility();
    syncTrackHeight();
})();


/* ==============================================
   21. PROJECT GALLERY / 24-PHOTO IMAGE VIEWER
   Pinch-to-zoom, pan and normal swipe navigation
================================================= */
(() => {
    'use strict';

    const gallery = document.querySelector('[data-portfolio-gallery]');
    const viewer = document.querySelector('[data-portfolio-viewer]');
    if (!gallery || !viewer) return;

    const items = [...gallery.querySelectorAll('[data-portfolio-item]')];

    const expanded = viewer.querySelector('[data-portfolio-expanded]');
    const viewport = viewer.querySelector('[data-portfolio-image-viewport]');
    const counter = viewer.querySelector('[data-portfolio-counter]');
    const caption = viewer.querySelector('[data-portfolio-caption]');
    const closeButton = viewer.querySelector('[data-portfolio-close]');
    const prevButton = viewer.querySelector('[data-portfolio-prev]');
    const nextButton = viewer.querySelector('[data-portfolio-next]');

    if (!items.length || !expanded || !viewport || !counter ||
        !caption || !closeButton || !prevButton || !nextButton) return;

    let activeIndex = 0;
    let openingButton = null;

    const MAX_SCALE = 4;
    const SWIPE_THRESHOLD = 65;

    let scale = 1;
    let panX = 0;
    let panY = 0;

    let startX = 0;
    let startY = 0;
    let startPanX = 0;
    let startPanY = 0;

    let usedMultipleFingers = false;
    let pinchStartDistance = 1;
    let pinchStartScale = 1;
    let pinchAnchorX = 0;
    let pinchAnchorY = 0;

    /* Zoom helpers */

    function renderZoom() {
        expanded.style.transform =
            `translate3d(${panX}px, ${panY}px, 0) scale(${scale})`;
    }

    function resetZoom() {
        scale = 1;
        panX = 0;
        panY = 0;
        usedMultipleFingers = false;
        renderZoom();
    }

    function clampPan() {
        if (scale <= 1) {
            scale = 1;
            panX = 0;
            panY = 0;
            return;
        }

        const rect = viewport.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const ratio = expanded.naturalWidth && expanded.naturalHeight
            ? expanded.naturalWidth / expanded.naturalHeight
            : 4 / 3;

        const fittedWidth = Math.min(rect.width, rect.height * ratio);
        const fittedHeight = Math.min(rect.height, rect.width / ratio);

        const maxX = Math.max(0, (fittedWidth * scale - rect.width) / 2);
        const maxY = Math.max(0, (fittedHeight * scale - rect.height) / 2);

        panX = Math.max(-maxX, Math.min(maxX, panX));
        panY = Math.max(-maxY, Math.min(maxY, panY));
    }

    function midpoint(event) {
        const a = event.touches[0];
        const b = event.touches[1];
        const rect = viewport.getBoundingClientRect();

        return {
            x: (a.clientX + b.clientX) / 2 - rect.left - rect.width / 2,
            y: (a.clientY + b.clientY) / 2 - rect.top - rect.height / 2,
            distance: Math.hypot(
                a.clientX - b.clientX,
                a.clientY - b.clientY
            )
        };
    }

    function beginPinch(event) {
        usedMultipleFingers = true;

        const point = midpoint(event);

        pinchStartDistance = Math.max(1, point.distance);
        pinchStartScale = scale;
        pinchAnchorX = (point.x - panX) / scale;
        pinchAnchorY = (point.y - panY) / scale;
    }

    /* Display selected photograph */

    let navigationBusy = false;
    let navigationVersion = 0;
    let photoFade = null;
    
    const photoCache = new Map();
    
    function preparePhoto(index) {
        if (!photoCache.has(index)) {
            const thumbnail = items[index].querySelector('img');
            const photo = new Image();
    
            photo.src = thumbnail.getAttribute('src');
    
            const ready = photo.decode().then(() => photo);
    
            photoCache.set(index, ready);
    
            ready.catch(() => {
                if (photoCache.get(index) === ready) {
                    photoCache.delete(index);
                }
            });
        }
    
        return photoCache.get(index);
    }
    
    function preloadNeighbours() {
        const previous =
            (activeIndex - 1 + items.length) % items.length;
    
        const next =
            (activeIndex + 1) % items.length;
    
        for (const index of photoCache.keys()) {
            if (![previous, activeIndex, next].includes(index)) {
                photoCache.delete(index);
            }
        }
    
        preparePhoto(previous).catch(() => {});
        preparePhoto(next).catch(() => {});
    }
    
    function commitPhoto(index, preparedPhoto = null) {
        resetZoom();
    
        activeIndex = index;
    
        const thumbnail = items[index].querySelector('img');
    
        const imageWidth =
            preparedPhoto?.naturalWidth ||
            thumbnail.naturalWidth ||
            Number(thumbnail.getAttribute('width'));
    
        const imageHeight =
            preparedPhoto?.naturalHeight ||
            thumbnail.naturalHeight ||
            Number(thumbnail.getAttribute('height'));
    
        viewer.style.setProperty(
            '--portfolio-ratio',
            imageWidth > 0 && imageHeight > 0
                ? String(imageWidth / imageHeight)
                : String(4 / 3)
        );
    
        expanded.src = thumbnail.getAttribute('src');
        expanded.alt = thumbnail.alt;
        caption.textContent = thumbnail.alt;
    
        counter.textContent =
            `${String(activeIndex + 1).padStart(2, '0')} / ` +
            `${String(items.length).padStart(2, '0')}`;
    }
    
    async function display(index) {
        const target =
            (index + items.length) % items.length;
    
        if (!viewer.open) {
            commitPhoto(target);
            preloadNeighbours();
            return;
        }
    
        if (navigationBusy) return;
    
        navigationBusy = true;
    
        const version = ++navigationVersion;
    
        viewport.style.pointerEvents = 'none';
    
        const isCurrent = () =>
            version === navigationVersion && viewer.open;
    
        const animate =
            !window.matchMedia(
                '(prefers-reduced-motion: reduce)'
            ).matches &&
            typeof viewport.animate === 'function';
    
        try {
            const photo = await preparePhoto(target);
    
            if (!isCurrent()) return;
    
            if (animate) {
                photoFade = viewport.animate(
                    [{ opacity: 1 }, { opacity: 0 }],
                    { duration: 100, fill: 'forwards' }
                );
    
                await photoFade.finished;
            }
    
            if (!isCurrent()) return;
    
            commitPhoto(target, photo);
    
            await expanded.decode();
    
            if (!isCurrent()) return;
    
            preloadNeighbours();
    
            if (animate) {
                photoFade.cancel();
    
                photoFade = viewport.animate(
                    [{ opacity: 0 }, { opacity: 1 }],
                    { duration: 100, fill: 'forwards' }
                );
    
                await photoFade.finished;
            }
    
        } catch (error) {
            if (isCurrent()) {
                console.warn('Gallery navigation interrupted', error);
            }
    
        } finally {
            if (version === navigationVersion) {
                photoFade?.cancel();
                photoFade = null;
                navigationBusy = false;
                viewport.style.pointerEvents = '';
            }
        }
    }

    function closeViewer() {
        if (viewer.open) viewer.close();
    }

    /* Open / close / navigate */

    items.forEach((button, index) => {
        button.addEventListener('click', event => {
            openingButton = button;
            display(index);
    
            if (typeof viewer.showModal === 'function') {
                viewer.showModal();
    
                if (event.detail === 0) {
                    closeButton.focus();
                }
            }
        });
    });

    closeButton.addEventListener('click', closeViewer);

    prevButton.addEventListener('click', () => {
        display(activeIndex - 1);
    });

    nextButton.addEventListener('click', () => {
        display(activeIndex + 1);
    });

    viewer.addEventListener('click', event => {
        if (event.target === viewer) closeViewer();
    });

    document.addEventListener('keydown', event => {
        if (!viewer.open) return;

        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            display(activeIndex - 1);
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            display(activeIndex + 1);
        }
    });

    /* Touch gesture handling */

    viewport.addEventListener('touchstart', event => {
        if (event.touches.length >= 2) {
            beginPinch(event);
        } else if (
            event.touches.length === 1 &&
            !usedMultipleFingers
        ) {
            const touch = event.touches[0];

            startX = touch.clientX;
            startY = touch.clientY;
            startPanX = panX;
            startPanY = panY;
        }
    }, { passive: true });

    viewport.addEventListener('touchmove', event => {
        if (event.touches.length >= 2) {
            event.preventDefault();

            if (!usedMultipleFingers) beginPinch(event);

            const point = midpoint(event);

            scale = Math.max(
                1,
                Math.min(
                    MAX_SCALE,
                    pinchStartScale * point.distance / pinchStartDistance
                )
            );

            panX = point.x - pinchAnchorX * scale;
            panY = point.y - pinchAnchorY * scale;

            clampPan();
            renderZoom();

        } else if (event.touches.length === 1) {
            event.preventDefault();

            if (usedMultipleFingers) return;

            if (scale > 1) {
                panX = startPanX + event.touches[0].clientX - startX;
                panY = startPanY + event.touches[0].clientY - startY;

                clampPan();
                renderZoom();
            }
        }
    }, { passive: false });

    viewport.addEventListener('touchend', event => {
        /* Don't navigate after a two-finger pinch */
        if (event.touches.length) return;

        if (
            !usedMultipleFingers &&
            scale === 1 &&
            event.changedTouches.length === 1
        ) {
            const dx = event.changedTouches[0].clientX - startX;
            const dy = event.changedTouches[0].clientY - startY;

            if (
                Math.abs(dx) >= SWIPE_THRESHOLD &&
                Math.abs(dx) > Math.abs(dy)
            ) {
                display(activeIndex + (dx < 0 ? 1 : -1));
            }
        }

        usedMultipleFingers = false;
    }, { passive: true });

    viewport.addEventListener('touchcancel', () => {
        usedMultipleFingers = false;
    }, { passive: true });

    /* Prevent Safari zooming the entire document */

    viewport.addEventListener(
        'gesturestart',
        event => event.preventDefault(),
        { passive: false }
    );

    viewport.addEventListener(
        'gesturechange',
        event => event.preventDefault(),
        { passive: false }
    );
    expanded.addEventListener('load', () => {
        if (!expanded.naturalWidth || !expanded.naturalHeight) return;

        viewer.style.setProperty(
            '--portfolio-ratio',
            String(expanded.naturalWidth / expanded.naturalHeight)
        );

        clampPan();
        renderZoom();
    });
    expanded.addEventListener('dragstart', event => {
        event.preventDefault();
    });

    /* Recalculate zoom bounds after rotation */

    window.addEventListener('resize', () => {
        if (!viewer.open) return;

        clampPan();
        renderZoom();
    });

    /* Restore normal state when closed */

    viewer.addEventListener('close', () => {
        navigationVersion++;
    
        photoFade?.cancel();
        photoFade = null;
    
        navigationBusy = false;
        viewport.style.pointerEvents = '';
    
        photoCache.clear();
    
        resetZoom();
        expanded.removeAttribute('src');
    
        if (openingButton?.isConnected) {
            openingButton.focus();
        }
    });
})();
