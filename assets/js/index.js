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
  setupAssignmentDemo();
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

// "Why instance-wise assignment?": real scenes, every object drawn with the mask of the source it is given.
// A preset gives all objects one source (patch-wise) or each its own (IDC, then ISA); a click flips one object.
// The scenes come from assign-scenes.js.
function setupAssignmentDemo() {
  var root = document.querySelector('[data-assign]');
  var scenes = window.INSTAPOINT_SCENES;
  if (!root || !scenes || !scenes.length) return;

  var NS = 'http://www.w3.org/2000/svg';
  var SIZE = 800;        // the scenes are 800 x 800 pixels
  var SOURCES = ['sam', 'watershed'];
  var NAME = {sam: 'SAM', watershed: 'watershed'};
  var REACH = 18;        // how far from a point a click may land and still count, in image pixels
  var DOT = 3.6;         // radius of a point annotation on screen, in CSS pixels
  var stage = root.querySelector('[data-assign-stage]');
  var photo = root.querySelector('[data-assign-photo]');
  var detail = root.querySelector('[data-assign-detail]');
  var ownRow = root.querySelector('[data-assign-own]');
  var sceneBox = root.querySelector('[data-assign-scenes]');
  var modeButtons = Array.prototype.slice.call(root.querySelectorAll('[data-assign-mode]'));
  var sceneButtons = [];
  var scene = null, mode = 'watershed', picks = [], focus = -1;
  var groups = [], dots = [], outline = [];

  function corners(points) {
    return points.split(' ').map(function(pair) { return pair.split(',').map(Number); });
  }
  scenes.forEach(function(item) {
    item.objects.forEach(function(object) {
      object.quad = corners(object.gt);
      SOURCES.forEach(function(source) { object[source].quad = corners(object[source].box); });
    });
  });

  function shape(tag, attrs, parent) {
    var node = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach(function(key) { node.setAttribute(key, attrs[key]); });
    parent.appendChild(node);
    return node;
  }
  function element(tag, className, text, parent) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    parent.appendChild(node);
    return node;
  }
  function inside(quad, x, y) {
    var sign = 0;
    for (var i = 0; i < quad.length; i++) {
      var a = quad[i], b = quad[(i + 1) % quad.length];
      var cross = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
      if (cross === 0) continue;
      if (sign && (cross > 0) !== (sign > 0)) return false;
      sign = cross;
    }
    return true;
  }
  function areaOf(quad) {
    var sum = 0;
    quad.forEach(function(a, i) {
      var b = quad[(i + 1) % quad.length];
      sum += a[0] * b[1] - b[0] * a[1];
    });
    return Math.abs(sum) / 2;
  }
  function sourceFor(object, which) {
    return which === 'idc' || which === 'isa' ? object[which] : which;
  }
  function meanIou(sources) {
    var sum = 0;
    scene.objects.forEach(function(object, i) { sum += object[sources[i]].iou; });
    return sum / scene.objects.length;
  }

  // The object under a position: the smallest GT box holding it, else the smallest drawn box
  // (a mask that spills past its object still belongs to it), else the nearest point annotation.
  function hit(x, y) {
    var best = -1, size = Infinity;
    scene.objects.forEach(function(object, i) {
      if (object.area < size && inside(object.quad, x, y)) { best = i; size = object.area; }
    });
    if (best !== -1) return best;
    scene.objects.forEach(function(object, i) {
      var quad = object[picks[i]].quad, area = areaOf(quad);
      if (area < size && inside(quad, x, y)) { best = i; size = area; }
    });
    if (best !== -1) return best;
    var reach = REACH;
    scene.objects.forEach(function(object, i) {
      var distance = Math.hypot(x - object.point[0], y - object.point[1]);
      if (distance < reach) { best = i; reach = distance; }
    });
    return best;
  }

  function sizeDots() {
    var width = stage.clientWidth;
    if (!width) return;
    var radius = (DOT * SIZE / width).toFixed(2);
    dots.forEach(function(dot) { dot.setAttribute('r', radius); });
  }

  function draw() {
    stage.textContent = '';
    photo.src = scene.image;
    groups = [];
    scene.objects.map(function(_, i) { return i; })
      .sort(function(a, b) { return scene.objects[b].area - scene.objects[a].area; })   // small objects on top
      .forEach(function(i) {
        var object = scene.objects[i];
        var group = shape('g', {'class': 'assign-object', 'data-source': picks[i]}, stage);   // set now, so nothing fades in
        SOURCES.forEach(function(source) {
          var candidate = shape('g', {'class': 'assign-cand assign-cand--' + source}, group);
          object[source].mask.forEach(function(points) {
            shape('polygon', {'class': 'assign-mask', points: points}, candidate);
          });
          shape('polygon', {'class': 'assign-box', points: object[source].box}, candidate);
        });
        groups[i] = group;
      });
    dots = scene.objects.map(function(object) {
      return shape('circle', {'class': 'assign-point', cx: object.point[0], cy: object.point[1], r: 5}, stage);
    });
    outline = [shape('polygon', {'class': 'assign-gt assign-gt--casing', hidden: ''}, stage),
               shape('polygon', {'class': 'assign-gt', hidden: ''}, stage)];
    sizeDots();
  }

  function fill(row, value) {
    row.querySelector('.assign-bar i').style.width = (value * 100).toFixed(1) + '%';
    row.querySelector('.assign-value').textContent = value.toFixed(2);
  }

  function describe() {
    detail.textContent = '';
    outline.forEach(function(node) { node.toggleAttribute('hidden', focus === -1); });
    if (focus === -1) {
      element('p', 'assign-detail-empty', 'Pick an object in the image to compare its two candidate masks.', detail);
      return;
    }
    var object = scene.objects[focus];
    outline.forEach(function(node) { node.setAttribute('points', object.gt); });

    var title = element('p', 'assign-detail-title', '', detail);
    element('b', '', object.label, title);
    var spacing = element('span', '', '', title);
    spacing.innerHTML = '<em>s<sub>i</sub></em> = ' + object.s.toFixed(2);

    SOURCES.forEach(function(source) {
      var row = element('div', 'assign-cand-row assign-cand-row--' + source, '', detail);
      if (picks[focus] === source) row.classList.add('is-used');
      element('span', 'assign-cand-name', NAME[source], row);
      element('i', '', '', element('span', 'assign-bar', '', row));
      element('span', 'assign-value', '', row);
      element('span', 'assign-cand-used', picks[focus] === source ? 'shown' : '', row);
      fill(row, object[source].iou);
    });

    var note = element('p', 'assign-detail-note', '', detail);
    var reason = object.s > 1 ? ' &gt; 1' : ' &le; 1';
    note.innerHTML = 'IDC picks ' + NAME[object.idc] + ' because <em>s<sub>i</sub></em>' + reason +
      (object.isa === object.idc ? ', and ISA keeps it.' : '; ISA switches it to ' + NAME[object.isa] + '.');
  }

  function render() {
    scene.objects.forEach(function(_, i) {
      groups[i].setAttribute('data-source', picks[i]);
      groups[i].classList.toggle('is-focus', i === focus);
    });
    modeButtons.forEach(function(button) {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-assign-mode') === mode));
    });
    ownRow.classList.toggle('is-active', mode === 'own');
    if (mode === 'own') fill(ownRow, meanIou(picks));
    stage.classList.toggle('has-target', focus !== -1);
    describe();
  }

  function setFocus(index) {
    if (index === focus) return;
    focus = index;
    render();
  }
  function setMode(next) {
    mode = next;
    picks = scene.objects.map(function(object) { return sourceFor(object, mode); });
    render();
  }
  function flip(index) {
    picks[index] = picks[index] === 'sam' ? 'watershed' : 'sam';
    mode = 'own';
    focus = index;
    render();
  }
  function setScene(index) {
    scene = scenes[index];
    focus = -1;
    if (mode === 'own') mode = 'watershed';
    picks = scene.objects.map(function(object) { return sourceFor(object, mode); });
    sceneButtons.forEach(function(button, i) { button.setAttribute('aria-pressed', String(i === index)); });
    draw();
    modeButtons.forEach(function(button) {
      var which = button.getAttribute('data-assign-mode');
      fill(button, meanIou(scene.objects.map(function(object) { return sourceFor(object, which); })));
    });
    render();
  }

  function locate(event) {
    var p = stage.createSVGPoint();
    p.x = event.clientX; p.y = event.clientY;
    return p.matrixTransform(stage.getScreenCTM().inverse());
  }
  stage.addEventListener('pointermove', function(event) {
    if (event.pointerType === 'touch') return;
    var p = locate(event);
    setFocus(hit(p.x, p.y));
  });
  stage.addEventListener('pointerleave', function(event) {
    if (event.pointerType !== 'touch') setFocus(-1);
  });
  stage.addEventListener('click', function(event) {
    var p = locate(event), index = hit(p.x, p.y);
    if (index === -1) setFocus(-1);
    else flip(index);
  });
  stage.addEventListener('keydown', function(event) {
    var count = scene.objects.length;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') setFocus((focus + 1) % count);
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') setFocus(focus <= 0 ? count - 1 : focus - 1);
    else if ((event.key === 'Enter' || event.key === ' ') && focus !== -1) flip(focus);
    else if (event.key === 'Escape') setFocus(-1);
    else return;
    event.preventDefault();
  });
  stage.addEventListener('blur', function() { setFocus(-1); });

  modeButtons.forEach(function(button) {
    button.addEventListener('click', function() { setMode(button.getAttribute('data-assign-mode')); });
  });
  scenes.forEach(function(item, index) {
    var button = element('button', 'assign-scene', item.name, sceneBox);
    button.type = 'button';
    button.addEventListener('click', function() { setScene(index); });
    sceneButtons.push(button);
  });
  if (typeof ResizeObserver === 'function') new ResizeObserver(sizeDots).observe(stage);

  root.hidden = false;
  setScene(0);
}
