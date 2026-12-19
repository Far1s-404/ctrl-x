(function(){
  var items = document.querySelectorAll('.selwork-item');
  if (!items.length) return;
  var load = function (item) {
    item.querySelectorAll('img[data-src]').forEach(function (img) {
      img.src = img.getAttribute('data-src');
      img.removeAttribute('data-src');
    });
  };
  var set = function (item, open) {
    item.classList.toggle('open', open);
    item.querySelector('.selwork-btn').setAttribute('aria-expanded', open ? 'true' : 'false');
    var panel = item.querySelector('.selwork-panel');
    if (open) { panel.removeAttribute('inert'); load(item); } else { panel.setAttribute('inert', ''); }
  };
  Array.prototype.forEach.call(items, function (item) {
    item.querySelector('.selwork-btn').addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      Array.prototype.forEach.call(items, function (other) { if (other !== item) set(other, false); });
      set(item, !isOpen);
    });
  });
})();
