document.addEventListener("DOMContentLoaded", function () {

    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;
    const finePointer = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    ).matches;

    // MOBILE MENU
    const menuButton = document.querySelector(".menu-toggle");
    const navigation = document.querySelector(".nav-links");

    if (menuButton && navigation) {
        menuButton.addEventListener("click", function () {
            const isOpen = navigation.classList.toggle("active");
            menuButton.textContent = isOpen ? "✕" : "☰";
            menuButton.setAttribute("aria-expanded", String(isOpen));
        });

        navigation.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                navigation.classList.remove("active");
                menuButton.textContent = "☰";
                menuButton.setAttribute("aria-expanded", "false");
            });
        });
    }

    // TOAST & CLIPBOARD COPY
    const toast = document.getElementById("toast");
    let toastTimer = null;

    function showToast(message) {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
            toast.classList.remove("show");
        }, 2400);
    }

    document.querySelectorAll(".copy-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            const value = btn.getAttribute("data-copy");
            if (!value) return;

            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(value).then(function () {
                    showToast("COPIED: " + value);
                }).catch(function () {
                    showToast(value);
                });
            } else {
                showToast(value);
            }
        });
    });

    // CURSOR GLOW & CARD SPOTLIGHT (DESKTOP)
    if (finePointer && !reduceMotion) {
        const cursorGlow = document.querySelector(".cursor-glow");

        if (cursorGlow) {
            document.addEventListener("mousemove", function (e) {
                cursorGlow.style.left = e.clientX + "px";
                cursorGlow.style.top = e.clientY + "px";
                cursorGlow.classList.add("visible");
            }, { passive: true });

            document.addEventListener("mouseleave", function () {
                cursorGlow.classList.remove("visible");
            });
        }

        document.querySelectorAll(".spotlight-card").forEach(function (card) {
            card.addEventListener("mousemove", function (e) {
                const rect = card.getBoundingClientRect();
                card.style.setProperty("--mouse-x", (e.clientX - rect.left) + "px");
                card.style.setProperty("--mouse-y", (e.clientY - rect.top) + "px");
            }, { passive: true });
        });

        document.querySelectorAll(".magnetic").forEach(function (el) {
            el.addEventListener("mousemove", function (e) {
                const rect = el.getBoundingClientRect();
                const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
                const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
                el.style.transform = "translate(" + dx + "px, " + dy + "px)";
            });

            el.addEventListener("mouseleave", function () {
                el.style.transform = "";
            });
        });
    }

    // NAVBAR SCROLL STATE, PROGRESS BAR & ACTIVE SECTION
    const navbar = document.querySelector(".navbar");
    const progressBar = document.querySelector(".scroll-progress-bar");
    const navAnchors = document.querySelectorAll(".nav-links a[data-section]");
    const sections = document.querySelectorAll("main section[id]");

    function updateScrollUI() {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

        if (progressBar) {
            progressBar.style.width = progress + "%";
        }

        if (navbar) {
            if (scrollTop > 40) {
                navbar.classList.add("scrolled");
            } else {
                navbar.classList.remove("scrolled");
            }
        }
    }

    window.addEventListener("scroll", updateScrollUI, { passive: true });
    updateScrollUI();

    if ("IntersectionObserver" in window && sections.length && navAnchors.length) {
        const sectionObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute("id");
                    navAnchors.forEach(function (a) {
                        a.classList.toggle("active", a.getAttribute("data-section") === id);
                    });
                }
            });
        }, {
            rootMargin: "-40% 0px -45% 0px"
        });

        sections.forEach(function (sec) {
            sectionObserver.observe(sec);
        });
    }

    // GSAP + LENIS GUARD
    const preloader = document.querySelector(".preloader");

    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") {
        if (preloader) preloader.style.display = "none";
        return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // SMOOTH SCROLL (LENIS)
    let lenis = null;

    if (!reduceMotion && typeof Lenis !== "undefined") {
        lenis = new Lenis({
            duration: 1.1,
            smoothWheel: true,
            wheelMultiplier: 0.95
        });

        lenis.on("scroll", ScrollTrigger.update);

        gsap.ticker.add(function (time) {
            lenis.raf(time * 1000);
        });

        gsap.ticker.lagSmoothing(0);
    }

    // SMOOTH ANCHOR LINKS
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener("click", function (e) {
            const targetId = anchor.getAttribute("href");
            if (!targetId || targetId === "#") return;
            const targetEl = document.querySelector(targetId);
            if (!targetEl) return;

            e.preventDefault();
            if (lenis) {
                lenis.scrollTo(targetEl, { offset: -64 });
            } else {
                targetEl.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
            }
        });
    });

    // PRELOADER & HERO TIMELINE
    if (reduceMotion) {
        if (preloader) preloader.style.display = "none";
    } else {
        const intro = gsap.timeline({
            onComplete: function () {
                if (preloader) preloader.style.display = "none";
                ScrollTrigger.refresh();
            }
        });

        intro.to(".loader-progress", {
            width: "100%",
            duration: 0.75,
            ease: "power2.inOut"
        });

        intro.to(preloader, {
            yPercent: -100,
            duration: 0.7,
            ease: "power4.inOut"
        });

        intro.from(".hero-top > *", {
            opacity: 0,
            y: -14,
            stagger: 0.08,
            duration: 0.55,
            ease: "power2.out"
        }, "-=0.3");

        intro.from(".hero-label", {
            opacity: 0,
            x: -24,
            duration: 0.6
        }, "-=0.35");

        intro.from(".hero-title .outline-text", {
            y: 70,
            opacity: 0,
            duration: 0.8,
            ease: "power4.out"
        }, "-=0.3");

        intro.from(".hero-title .solid-text", {
            y: 70,
            opacity: 0,
            duration: 0.8,
            ease: "power4.out"
        }, "-=0.6");

        intro.from(".hero-bottom > *", {
            y: 32,
            opacity: 0,
            stagger: 0.14,
            duration: 0.75,
            ease: "power3.out"
        }, "-=0.4");
    }

    // SCROLL REVEALS & PARALLAX
    if (!reduceMotion) {
        const revealElements = document.querySelectorAll(
            ".section-top, .section-title, .about-side, .about-text, " +
            ".skill-card, .soft-skills, .project-card, .education-card, " +
            ".cert-item, .achievement, .contact-title, .contact-subtitle, " +
            ".contact-cta-row, .contact-card, .social-links"
        );

        revealElements.forEach(function (element) {
            gsap.fromTo(
                element,
                { autoAlpha: 0, y: 28 },
                {
                    autoAlpha: 1,
                    y: 0,
                    duration: 0.75,
                    ease: "power3.out",
                    clearProps: "transform",
                    scrollTrigger: {
                        trigger: element,
                        start: "top 89%",
                        once: true
                    }
                }
            );
        });

        gsap.to(".hero-grid", {
            yPercent: 18,
            ease: "none",
            scrollTrigger: {
                trigger: ".hero",
                start: "top top",
                end: "bottom top",
                scrub: 1
            }
        });

        gsap.to(".hero-portrait", {
            y: -36,
            ease: "none",
            scrollTrigger: {
                trigger: ".hero",
                start: "top top",
                end: "bottom top",
                scrub: 1
            }
        });

        const cgpaFill = document.querySelector(".cgpa-bar-fill");
        if (cgpaFill) {
            gsap.fromTo(
                cgpaFill,
                { scaleX: 0, transformOrigin: "left center" },
                {
                    scaleX: 1,
                    duration: 1.2,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: ".cgpa-box",
                        start: "top 88%",
                        once: true
                    }
                }
            );
        }
    }

    window.addEventListener("load", function () {
        ScrollTrigger.refresh();
    });

});