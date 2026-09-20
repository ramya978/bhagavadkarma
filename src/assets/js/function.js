/* ============================================================================
 *  function.js — theme initialisation (Awaiken "Restraint" template)
 * ============================================================================
 *  Bundled into app.min.js via angular.json → "scripts" (runs once, before
 *  Angular boots).
 *
 *  WHY MOST BLOCKS BELOW ARE COMMENTED OUT
 *  --------------------------------------
 *  This file came from the static HTML version of the theme, where the page
 *  markup already existed when the script ran. In this Angular app the script
 *  runs BEFORE Angular renders any page, so every `$('.selector')` below found
 *  zero elements and every plugin initialiser was a silent no-op. They never
 *  affected the live UI. Their plugins (Swiper, SlickNav, Waypoints,
 *  CounterUp, YTPlayer, Magnific Popup, jQuery Validator, SplitText,
 *  ScrollTrigger, Parallaxie) were therefore removed from the bundle to cut
 *  ~430 KB of render-blocking JavaScript.
 *
 *  They must stay disabled now that pages are prerendered to static HTML:
 *  the markup IS present when this script runs, so re-enabling them would
 *  start effects the site has never shown (split-text animations, a duplicate
 *  SlickNav mobile menu, counters restarting, etc.) — i.e. a UI change.
 *
 *  What still runs: WOW.js scroll animations (started when Angular signals the
 *  app is ready — see initWow) and the two guarded helpers.
 * ========================================================================== */
(function ($) {
	"use strict";

	var $window = $(window);

	/* Preloader Effect
	 * DISABLED — the preloader is now removed by Angular (App component) at the
	 * exact moment the page is ready, which matches the previous behaviour
	 * (Angular used to replace the preloader markup on bootstrap). A 600 ms
	 * fade on window "load" would have introduced a new, different transition.
	 *
	 * $window.on('load', function(){
	 *	$(".preloader").fadeOut(600);
	 * });
	 */

	/* Sticky Header — kept (guarded; no-op unless .active-sticky-header exists) */
	if($('.active-sticky-header').length){
		$window.on('resize', function(){
			setHeaderHeight();
		});

		function setHeaderHeight(){
	 		$("header.main-header").css("height", $('header .header-sticky').outerHeight());
		}

		$window.on("scroll", function() {
			var fromTop = $(window).scrollTop();
			setHeaderHeight();
			var headerHeight = $('header .header-sticky').outerHeight()
			$("header .header-sticky").toggleClass("hide", (fromTop > headerHeight + 100));
			$("header .header-sticky").toggleClass("active", (fromTop > 600));
		});
	}

	/* Slick Menu JS
	 * DISABLED — plugin (jquery.slicknav.js) removed. The mobile menu is the
	 * Angular one in app.html (isMenuOpen / toggleMenu()).
	 *
	 * $('#menu').slicknav({ label : '', prependTo : '.responsive-menu' });
	 */

	/* Scroll-to-top links — kept (guarded; no-op unless a[href='#top'] exists) */
	if($("a[href='#top']").length){
		$(document).on("click", "a[href='#top']", function() {
			$("html, body").animate({ scrollTop: 0 }, "slow");
			return false;
		});
	}

	/* Hero Slider Layout JS
	 * DISABLED — plugin (swiper-bundle.min.js) removed; no .hero-slider-layout
	 * slider exists in any template.
	 *
	 * const hero_slider_layout = new Swiper('.hero-slider-layout .swiper', {
	 *	slidesPerView : 1, speed: 1000, spaceBetween: 0, loop: true,
	 *	autoplay: { delay: 4000 },
	 *	pagination: { el: '.hero-pagination', clickable: true },
	 * });
	 */

	/* Skill Bar
	 * DISABLED — plugin (jquery.waypoints.min.js) removed; no .skills-progress-bar
	 * exists in any template.
	 *
	 * if ($('.skills-progress-bar').length) {
	 *	$('.skills-progress-bar').waypoint(function() {
	 *		$('.skillbar').each(function() {
	 *			$(this).find('.count-bar').animate({ width:$(this).attr('data-percent') },2000);
	 *		});
	 *	},{ offset: '70%' });
	 * }
	 */

	/* Youtube Background Video JS
	 * DISABLED — plugin (jquery.mb.YTPlayer.min.js) removed; no #herovideo
	 * element exists (the hero uses a native <video>).
	 *
	 * if ($('#herovideo').length) { var myPlayer = $("#herovideo").YTPlayer(); }
	 */

	/* Init Counter
	 * DISABLED — plugins (waypoints + counterup) removed. The numbers inside
	 * .counter always rendered as static text in the Angular app.
	 *
	 * if ($('.counter').length) { $('.counter').counterUp({ delay: 6, time: 3000 }); }
	 */

	/* Image Reveal Animation + Text Effect Animations (.reveal,
	 * .text-anime-style-1/2/3)
	 * DISABLED — plugins (SplitText.js, ScrollTrigger.min.js) removed. These
	 * never ran in the Angular app (no matching elements at script time), so
	 * headings always rendered as plain text. GSAP core is still bundled
	 * because magiccursor.js uses it.
	 *
	 * Original code preserved in git history (commit before the SEO pass).
	 */

	/* Parallaxie js — already commented out in the original theme; plugin
	 * (parallaxie.js) removed from the bundle. */

	/* Zoom Gallery screenshot + Popup Video
	 * DISABLED — plugin (jquery.magnific-popup.min.js) removed. .gallery-items
	 * and .popup-video links were never initialised in the Angular app, so they
	 * always behaved as normal links.
	 *
	 * $('.gallery-items').magnificPopup({ delegate: 'a', type: 'image', ... });
	 * $('.popup-video').magnificPopup({ type: 'iframe', mainClass: 'mfp-fade', ... });
	 */

	/* Contact + Appointment form validation
	 * DISABLED — plugin (validator.min.js) removed. #contactForm /
	 * #appointmentForm do not exist, and the PHP endpoints it posted to
	 * (form-process.php / form-appointment.php) are not part of this site.
	 * Forms are validated and submitted by the Angular components
	 * (pages/contact/contact.ts, pages/appontment/appontment.ts).
	 */

	/* Animated Wow Js — ACTIVE.
	 * Started once Angular dispatches "bk:app-ready" (App component, after the
	 * first render), so elements animate when the visitor first sees the page,
	 * exactly as before prerendering. The 10 s timer is a safety net in case
	 * that event never arrives (e.g. a JavaScript error elsewhere).
	 */
	var wowStarted = false;
	function initWow() {
		if (wowStarted) { return; }
		wowStarted = true;
		new WOW().init();
	}
	window.addEventListener('bk:app-ready', initWow, { once: true });
	setTimeout(initWow, 10000);

})(jQuery);
