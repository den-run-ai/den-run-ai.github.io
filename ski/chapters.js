// Chapter times on a film's page: a click seeks the film and plays it.
document.querySelectorAll('.chapters a[data-t]').forEach(function (a) {
  a.addEventListener('click', function (e) {
    e.preventDefault();
    var v = document.querySelector('.film video');
    v.currentTime = Number(a.dataset.t);
    v.play();
  });
});
