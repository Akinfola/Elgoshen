(function ($) {
    "use strict";

    var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Spinner
    var spinner = function () {
        setTimeout(function () {
            if ($('#spinner').length > 0) {
                $('#spinner').removeClass('show');
            }
        }, 1);
    };
    spinner();
    
    
    // Initiate the wowjs
    new WOW().init();


    // Update scroll UI once per frame to avoid repeated layout work while scrolling.
    var navBar = document.querySelector('.nav-bar');
    var navShell = navBar && navBar.parentElement;
    var backToTop = document.querySelector('.back-to-top');
    var scrollFramePending = false;

    var updateScrollUI = function () {
        var scrollY = window.scrollY || window.pageYOffset;
        var isSmallScreen = window.matchMedia('(max-width: 765px)').matches;

        if (navBar) {
            var shouldPinNav = !isSmallScreen && scrollY > 0;
            if (shouldPinNav && !navBar.classList.contains('fixed-top')) {
                if (navShell) navShell.style.minHeight = navBar.offsetHeight + 'px';
                navBar.classList.add('fixed-top');
            } else if (!shouldPinNav && navBar.classList.contains('fixed-top')) {
                navBar.classList.remove('fixed-top');
                if (navShell) navShell.style.minHeight = '';
            }
            navBar.classList.toggle('mobile-scrolled', window.innerWidth < 992 && scrollY > 10);
        }

        if (backToTop) backToTop.classList.toggle('is-visible', scrollY > 300);
        scrollFramePending = false;
    };

    var queueScrollUIUpdate = function () {
        if (scrollFramePending) return;
        scrollFramePending = true;
        window.requestAnimationFrame(updateScrollUI);
    };

    updateScrollUI();
    window.addEventListener('scroll', queueScrollUIUpdate, {passive: true});
    window.addEventListener('resize', queueScrollUIUpdate);

    // Back to top button
    $('.back-to-top').click(function () {
        window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
        return false;
    });

    $(document).on('click', 'a[href*="#"]', function (event) {
        var destination = new URL(this.href, window.location.href);
        if (destination.origin !== window.location.origin ||
            destination.pathname !== window.location.pathname ||
            destination.search !== window.location.search || !destination.hash) return;

        var target = document.getElementById(decodeURIComponent(destination.hash.slice(1)));
        if (!target) return;

        event.preventDefault();
        if (window.location.hash !== destination.hash) {
            window.history.pushState(null, '', destination.hash);
        }
        target.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start'
        });
    });


    var initYoutubeHoverPreviews = function () {
        var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

        document.querySelectorAll('[data-youtube-hover]').forEach(function (container) {
            var videoId = container.getAttribute('data-youtube-hover');
            var poster = container.querySelector('img');
            var playIcon = container.querySelector('[data-video-play-icon]');
            var playerHost = null;
            var iframe = null;
            var iframeReady = false;
            var isPreviewActive = false;

            var showPoster = function () {
                poster.hidden = false;
                if (playIcon) playIcon.hidden = false;
            };

            var sendPlayerCommand = function (command) {
                if (!iframeReady || !iframe || !iframe.contentWindow) return;
                iframe.contentWindow.postMessage(JSON.stringify({event: 'command', func: command, args: ''}), 'https://www.youtube.com');
            };

            var startPreview = function (isTouch) {
                if (!videoId || !poster) return;
                isPreviewActive = true;
                poster.hidden = true;
                if (playIcon) playIcon.hidden = true;

                if (iframe) {
                    playerHost.style.display = 'block';
                    sendPlayerCommand('playVideo');
                    return;
                }

                playerHost = document.createElement('div');
                playerHost.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:' + (isTouch ? 'auto' : 'none') + ';';
                iframe = document.createElement('iframe');
                iframe.src = 'https://www.youtube.com/embed/' + encodeURIComponent(videoId) + '?autoplay=1&mute=1&playsinline=1&controls=' + (isTouch ? '1' : '0') + '&enablejsapi=1&origin=' + encodeURIComponent(window.location.origin) + '&rel=0';
                iframe.title = container.getAttribute('aria-label') || 'Video preview';
                iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
                iframe.allowFullscreen = true;
                iframe.referrerPolicy = 'strict-origin-when-cross-origin';
                iframe.style.cssText = 'width:100%;height:100%;border:0;pointer-events:' + (isTouch ? 'auto' : 'none') + ';';
                iframe.addEventListener('load', function () {
                    iframeReady = true;
                    if (isPreviewActive) {
                        sendPlayerCommand('mute');
                        sendPlayerCommand('playVideo');
                    } else {
                        sendPlayerCommand('pauseVideo');
                        playerHost.style.display = 'none';
                    }
                });
                playerHost.appendChild(iframe);
                container.appendChild(playerHost);
            };

            var stopPreview = function () {
                isPreviewActive = false;
                sendPlayerCommand('pauseVideo');
                if (playerHost) playerHost.style.display = 'none';
                showPoster();
            };

            if (canHover) {
                container.addEventListener('mouseenter', function () { startPreview(false); });
                container.addEventListener('mouseleave', function () {
                    if (!container.matches(':focus-within')) stopPreview();
                });
                container.addEventListener('focusin', function () { startPreview(false); });
                container.addEventListener('focusout', function (event) {
                    if (!container.contains(event.relatedTarget) && !container.matches(':hover')) stopPreview();
                });
            } else {
                container.addEventListener('click', function (event) {
                    event.preventDefault();
                    if (isPreviewActive) stopPreview();
                    else startPreview(true);
                });
            }
        });
    };
    initYoutubeHoverPreviews();

    // Modal Video
    $(document).ready(function () {
        var $videoSrc;
        $('.btn-play').click(function () {
            $videoSrc = $(this).data("src");
        });
        console.log($videoSrc);

        $('#videoModal').on('shown.bs.modal', function (e) {
            $("#video").attr('src', $videoSrc + "?autoplay=1&amp;modestbranding=1&amp;showinfo=0");
        })

        $('#videoModal').on('hide.bs.modal', function (e) {
            $("#video").attr('src', $videoSrc);
        })
    });


    // Facts counter
    $('[data-toggle="counter-up"]').counterUp({
        delay: 10,
        time: 2000
    });


    // Donation progress
    $('.donation-item .donation-progress').waypoint(function () {
        $('.donation-item .progress .progress-bar').each(function () {
            $(this).css("height", $(this).attr("aria-valuenow") + '%');
        });
    }, {offset: '80%'});


    // Header carousel
    $(".header-carousel").owlCarousel({
        animateOut: prefersReducedMotion ? false : 'fadeOut',
        animateIn: prefersReducedMotion ? false : 'fadeIn',
        items: 1,
        autoplay: !prefersReducedMotion,
        autoplayTimeout: 6000,
        smartSpeed: prefersReducedMotion ? 0 : 850,
        dots: false,
        loop: true,
        nav : true,
        navText : [
            '<i class="bi bi-chevron-left"></i>',
            '<i class="bi bi-chevron-right"></i>'
        ]
    });


    // Outreach team photo carousel
    $(".refuge-photo-carousel").owlCarousel({
        items: 1,
        animateIn: prefersReducedMotion ? false : 'zoomIn',
        animateOut: prefersReducedMotion ? false : 'zoomOut',
        autoplay: !prefersReducedMotion,
        autoplayTimeout: 4500,
        autoplayHoverPause: false,
        smartSpeed: prefersReducedMotion ? 0 : 700,
        dots: false,
        loop: true,
        nav: false,
        navText: [
            '<i class="bi bi-chevron-left"></i>',
            '<i class="bi bi-chevron-right"></i>'
        ]
    });


    // Testimonials carousel
    $(".testimonial-carousel").owlCarousel({
        items: 1,
        autoplay: !prefersReducedMotion,
        smartSpeed: prefersReducedMotion ? 0 : 1000,
        animateIn: 'fadeIn',
        animateOut: 'fadeOut',
        dots: false,
        loop: true,
        nav: true,
        navText : [
            '<i class="bi bi-chevron-left"></i>',
            '<i class="bi bi-chevron-right"></i>'
        ]
    });

    
    // Dark / Light Theme Toggle
    var updateToggleUI = function (isDark) {
        $('.theme-toggle-trigger i').attr('class', isDark ? 'fa fa-sun text-warning' : 'fa fa-moon');
    };

    var initThemeToggle = function () {
        var savedTheme = localStorage.getItem('elgoshen-theme');
        var isDark = savedTheme === 'dark';
        
        if (isDark) {
            $('body').addClass('dark-mode');
        } else {
            $('body').removeClass('dark-mode');
        }
        updateToggleUI(isDark);

        $(document).on('click', '#theme-toggle-btn, .theme-toggle-trigger', function (e) {
            e.preventDefault();
            var currentlyDark = $('body').toggleClass('dark-mode').hasClass('dark-mode');
            localStorage.setItem('elgoshen-theme', currentlyDark ? 'dark' : 'light');
            updateToggleUI(currentlyDark);
        });
    };
    initThemeToggle();

})(jQuery);

