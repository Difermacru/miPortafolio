/*
	Interacciones personalizadas del portafolio
*/

(function() {

	var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	document.documentElement.classList.add('js');

	// Año actual en el footer.
		var year = document.getElementById('year');
		if (year)
			year.textContent = new Date().getFullYear();

	// Efecto de escritura en la intro.
		var typed = document.querySelector('.typed');
		if (typed && !reduceMotion) {

			var words = JSON.parse(typed.getAttribute('data-words')),
				wordIndex = 0,
				charIndex = words[0].length,
				deleting = true;

			var tick = function() {
				var word = words[wordIndex];

				charIndex += deleting ? -1 : 1;
				typed.textContent = word.substring(0, charIndex);

				var delay = deleting ? 45 : 90;

				if (!deleting && charIndex === word.length) {
					deleting = true;
					delay = 1800;
				}
				else if (deleting && charIndex === 0) {
					deleting = false;
					wordIndex = (wordIndex + 1) % words.length;
					delay = 400;
				}

				window.setTimeout(tick, delay);
			};

			window.setTimeout(tick, 2200);

		}

	// Contadores animados.
		var animateCounter = function(el) {
			var target = parseInt(el.getAttribute('data-target'), 10),
				suffix = el.getAttribute('data-suffix') || '',
				duration = 1500,
				start = null;

			var step = function(timestamp) {
				if (!start)
					start = timestamp;

				var progress = Math.min((timestamp - start) / duration, 1),
					eased = 1 - Math.pow(1 - progress, 3);

				el.textContent = Math.round(target * eased) + suffix;

				if (progress < 1)
					window.requestAnimationFrame(step);
			};

			window.requestAnimationFrame(step);
		};

	// Aparición de elementos al hacer scroll.
		var reveals = document.querySelectorAll('.reveal'),
			counters = document.querySelectorAll('.counter');

		if ('IntersectionObserver' in window && !reduceMotion) {

			var revealObserver = new IntersectionObserver(function(entries) {
				entries.forEach(function(entry) {
					if (!entry.isIntersecting)
						return;

					var siblings = Array.prototype.indexOf.call(entry.target.parentNode.children, entry.target);
					entry.target.style.transitionDelay = (siblings * 0.12) + 's';
					entry.target.classList.add('in-view');
					revealObserver.unobserve(entry.target);
				});
			}, { threshold: 0.15 });

			reveals.forEach(function(el) { revealObserver.observe(el); });

			var counterObserver = new IntersectionObserver(function(entries) {
				entries.forEach(function(entry) {
					if (!entry.isIntersecting)
						return;

					animateCounter(entry.target);
					counterObserver.unobserve(entry.target);
				});
			}, { threshold: 0.5 });

			counters.forEach(function(el) { counterObserver.observe(el); });

		}
		else {
			reveals.forEach(function(el) { el.classList.add('in-view'); });
		}

	// Barra de progreso y botón "volver arriba".
		var progress = document.getElementById('scroll-progress'),
			backToTop = document.getElementById('back-to-top');

		var onScroll = function() {
			var scrollTop = window.pageYOffset || document.documentElement.scrollTop,
				max = document.documentElement.scrollHeight - window.innerHeight;

			if (progress)
				progress.style.width = (max > 0 ? (scrollTop / max) * 100 : 0) + '%';

			if (backToTop)
				backToTop.classList.toggle('visible', scrollTop > window.innerHeight * 0.6);
		};

		window.addEventListener('scroll', onScroll, { passive: true });
		onScroll();

	// Copiar email al portapapeles.
		var copyButton = document.getElementById('copy-email'),
			toast = document.getElementById('toast'),
			toastTimer;

		var showToast = function(message) {
			if (!toast)
				return;

			toast.textContent = message;
			toast.classList.add('visible');
			window.clearTimeout(toastTimer);
			toastTimer = window.setTimeout(function() {
				toast.classList.remove('visible');
			}, 2500);
		};

		if (copyButton) {
			copyButton.addEventListener('click', function() {
				var email = copyButton.getAttribute('data-email');

				if (navigator.clipboard && window.isSecureContext) {
					navigator.clipboard.writeText(email).then(function() {
						showToast('Email copiado: ' + email);
					}, function() {
						showToast(email);
					});
				}
				else {
					var input = document.createElement('textarea');
					input.value = email;
					document.body.appendChild(input);
					input.select();

					try {
						document.execCommand('copy');
						showToast('Email copiado: ' + email);
					}
					catch (e) {
						showToast(email);
					}

					document.body.removeChild(input);
				}
			});
		}

})();
