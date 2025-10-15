document.addEventListener('DOMContentLoaded', function () {

    // ================= MOBILE MENU TOGGLE LOGIC =================
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const navbar = document.querySelector('.navbar'); // Used for checking clicks outside

    // Function to close the menu
    function closeMenu() {
        if (hamburger && navLinks) {
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
        }
    }

    if (hamburger && navLinks) {
        // 1. Toggle the menu when the hamburger is clicked
        hamburger.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevents the document click listener from immediately closing it
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
        });

        // 2. Close menu when clicking on a link
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', closeMenu);
        });

        // 3. Close menu when clicking outside the navbar area
        document.addEventListener('click', (e) => {
            if (navbar && !e.target.closest('.navbar')) {
                closeMenu();
            }
        });
    }


    // ================= PROJECT CARD EXPANSION LOGIC =================
    // Select all "Read More" buttons
    const readMoreButtons = document.querySelectorAll('.read-more-btn');

    readMoreButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault(); // Prevent the default link action (e.g., page jump)

            // Find the closest container, then find the description paragraph inside it
            // NOTE: Assuming your HTML wraps the description and button in a .project-description-container
            const container = button.closest('.project-description-container');
            const description = container ? container.querySelector('.project-description') : null;

            if (description) {
                // Toggle the 'expanded' class on the description paragraph
                description.classList.toggle('expanded');

                // Change the button text
                if (description.classList.contains('expanded')) {
                    button.textContent = 'Read Less';
                } else {
                    button.textContent = 'Read More';
                }
            }
        });
    });


    // ================= NAVBAR TRANSPARENCY ON SCROLL =================
    if (navbar) {
        // Function to handle scroll-based transparency
        const handleScroll = () => {
            if (window.scrollY > 50) {
                navbar.classList.add('transparent');
            } else {
                navbar.classList.remove('transparent');
            }
        };

        // Run once on load to set initial state
        handleScroll();

        // Add scroll listener
        window.addEventListener('scroll', handleScroll);
    }


    // ================= MAIN HERO CAROUSEL (INDEX PAGE ONLY) =================
    const carouselContainer = document.querySelector('.carousel');
    let slides;
    let currentSlide = 0;
    let nextBtn;
    let prevBtn;
    let autoSlideInterval;

    function showSlide(index) {
        // Re-query slides to ensure they are available if DOM was mutated
        slides = carouselContainer.querySelectorAll('.carousel-slide');
        if (slides.length === 0) return;

        slides.forEach((slide) => slide.classList.remove('active'));

        // Ensure the slide index is within bounds before trying to add a class
        const safeIndex = (index % slides.length + slides.length) % slides.length;
        if (slides[safeIndex]) {
            slides[safeIndex].classList.add('active');
            currentSlide = safeIndex; // Update the global index
        }
    }

    function startAutoSlide() {
        if (autoSlideInterval) {
            clearInterval(autoSlideInterval);
        }
        autoSlideInterval = setInterval(() => {
            showSlide(currentSlide + 1);
        }, 5000);
    }

    if (carouselContainer) {
        slides = carouselContainer.querySelectorAll('.carousel-slide');
        prevBtn = carouselContainer.querySelector('.carousel-controls .prev');
        nextBtn = carouselContainer.querySelector('.carousel-controls .next');

        if (nextBtn && prevBtn && slides.length > 0) {
            // Next button logic
            nextBtn.addEventListener('click', () => {
                showSlide(currentSlide + 1);
                // Reset interval on manual click
                startAutoSlide();
            });

            // Previous button logic
            prevBtn.addEventListener('click', () => {
                showSlide(currentSlide - 1);
                // Reset interval on manual click
                startAutoSlide();
            });

            // Auto slide logic
            startAutoSlide();
        }

        // Initial show of the first slide
        showSlide(currentSlide);
    }


    // ================= SMALL PROJECT CAROUSEL FUNCTIONALITY (PROJECT PAGE ONLY) =================
    document.querySelectorAll('.project-carousel').forEach(carousel => {
        let imgs = carousel.querySelectorAll('img');

        // Only run carousel logic if there's more than one image
        if (imgs.length > 1) {
            let index = 0;

            const showImg = i => {
                imgs.forEach(img => img.classList.remove('active'));

                // Use the modulus operator for continuous looping
                const safeIndex = (i % imgs.length + imgs.length) % imgs.length;
                imgs[safeIndex].classList.add('active');
                index = safeIndex;
            };

            const prevBtn = carousel.querySelector('.prev');
            const nextBtn = carousel.querySelector('.next');

            if (prevBtn && nextBtn) {
                prevBtn.addEventListener('click', () => {
                    showImg(index - 1);
                });

                nextBtn.addEventListener('click', () => {
                    showImg(index + 1);
                });
            }
            // Initial call to set the first image as active 
            showImg(index);
        } else {
            // Hide controls if there's only one image
            const prevBtn = carousel.querySelector('.prev');
            const nextBtn = carousel.querySelector('.next');
            if (prevBtn) prevBtn.style.display = 'none';
            if (nextBtn) nextBtn.style.display = 'none';
        }
    });


    // ================= SMOOTH SCROLLING FOR ANCHOR LINKS =================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();

            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                // Offset by 80px to account for the sticky navbar height
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });

    /* ================= CRITICAL FIX FOR MOBILE "DESKTOP SITE" VIEWPORT BUG ================= */

    /**
     * This function forces the browser to recalculate the layout/reflow.
     * This is essential for fixing rendering bugs on first load when a mobile
     * browser is forced into a desktop viewport (e.g., Chrome's "Desktop site").
     */
    function forceReflow() {
        // Reading a property that requires the browser to calculate layout forces a reflow.
        // It's benign, fast, and highly effective for this specific bug.
        document.body.offsetWidth;
    }

    // Delay the reflow to allow the mobile browser time to finalize its fake viewport size
    // Checking if the screen is physically small but the layout might be wide (a proxy for the bug)
    // We use a generous screen width of 900px to ensure the reflow runs in mobile viewports.
    if (window.matchMedia('(max-width: 900px)').matches) {
        setTimeout(() => {
            // console.log("Applying delayed reflow fix for mobile layout stability.");
            forceReflow();

            // OPTIONAL: If the hero carousel (which is likely the main issue) still fails, 
            // you can forcefully re-initialize it here:
            // if (carouselContainer && slides.length > 0) {
            //     showSlide(currentSlide);
            // }

        }, 300);
    }
});