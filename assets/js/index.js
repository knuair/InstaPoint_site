function setupTeaserCarousel() {
  var carousel = document.querySelector('[data-teaser-carousel]');
  if (!carousel) {
    return;
  }

  var carouselSection = carousel.parentElement;
  var slides = Array.prototype.slice.call(carousel.querySelectorAll('[data-teaser-slide]'));
  var dots = Array.prototype.slice.call(carouselSection.querySelectorAll('[data-teaser-dot]'));
  var currentIndex = 0;

  function showSlide(index) {
    currentIndex = (index + slides.length) % slides.length;
    slides.forEach(function(slide, slideIndex) {
      var isActive = slideIndex === currentIndex;
      slide.classList.toggle('is-active', isActive);
      slide.setAttribute('aria-hidden', String(!isActive));
    });
    dots.forEach(function(dot, dotIndex) {
      var isActive = dotIndex === currentIndex;
      dot.classList.toggle('is-active', isActive);
      if (isActive) {
        dot.setAttribute('aria-current', 'true');
      } else {
        dot.removeAttribute('aria-current');
      }
    });
  }

  slides.forEach(function(slide) {
    var images = Array.prototype.slice.call(slide.querySelectorAll('img'));
    function markMissing() {
      slide.classList.add('is-missing');
    }
    images.forEach(function(image) {
      image.addEventListener('error', markMissing);
      if (image.complete && image.naturalWidth === 0) {
        markMissing();
      }
    });
  });

  Array.prototype.slice.call(carousel.querySelectorAll('[data-image-compare]')).forEach(function(compare) {
    var range = compare.querySelector('[data-compare-range]');
    var beforeImage = compare.querySelector('[data-compare-before]');
    var divider = compare.querySelector('[data-compare-divider]');

    function updateComparison() {
      var position = Number(range.value);
      beforeImage.style.clipPath = 'inset(0 ' + (100 - position) + '% 0 0)';
      divider.style.left = position + '%';
    }

    range.addEventListener('input', updateComparison);
    updateComparison();
  });

  dots.forEach(function(dot) {
    dot.addEventListener('click', function() {
      showSlide(Number(dot.getAttribute('data-teaser-dot')));
    });
  });
  showSlide(0);
}

document.addEventListener('DOMContentLoaded', function() {
  setupTeaserCarousel();
  setupFigureViewer();
  setupCitationCopy();
});

function setupFigureViewer() {
  var dialog = document.querySelector('.figure-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  var image = dialog.querySelector('img');
  var title = dialog.querySelector('h2');
  var sizeButton = dialog.querySelector('[data-figure-size]');
  var view = dialog.querySelector('.figure-dialog-view');
  var trigger;

  document.querySelectorAll('[data-figure-zoom]').forEach(function(link) {
    link.addEventListener('click', function(event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = link;
      image.src = link.href;
      image.alt = link.querySelector('img').alt;
      title.textContent = image.alt;
      dialog.classList.remove('is-zoomed');
      sizeButton.textContent = 'Original size';
      sizeButton.setAttribute('aria-pressed', 'false');
      dialog.showModal();
      view.scrollTop = view.scrollLeft = 0;
      document.body.classList.add('figure-viewer-open');
    });
  });
  sizeButton.addEventListener('click', function() {
    var zoomed = dialog.classList.toggle('is-zoomed');
    sizeButton.textContent = zoomed ? 'Fit to screen' : 'Original size';
    sizeButton.setAttribute('aria-pressed', String(zoomed));
  });
  dialog.querySelector('[data-figure-close]').addEventListener('click', function() {
    dialog.close();
  });
  dialog.addEventListener('click', function(event) {
    var bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
  });
  dialog.addEventListener('close', function() {
    document.body.classList.remove('figure-viewer-open');
    if (trigger) trigger.focus({preventScroll: true});
  });
}

function setupCitationCopy() {
  var button = document.querySelector('[data-copy-bibtex]');
  var code = document.querySelector('#BibTeX code');
  var status = document.querySelector('[data-copy-status]');
  if (!button || !code || !status) return;
  button.hidden = false;
  button.addEventListener('click', async function() {
    try {
      await navigator.clipboard.writeText(code.textContent.trim());
      status.textContent = 'BibTeX copied.';
    } catch (error) {
      var range = document.createRange();
      range.selectNodeContents(code);
      var selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Automatic copy is unavailable. The citation is selected; use Ctrl+C or ⌘C to copy.';
    }
  });
}
