// Small progressive enhancements (no inline scripts, so the CSP stays strict).
document.addEventListener('submit', function (e) {
  var msg = e.target.getAttribute('data-confirm');
  if (msg && !window.confirm(msg)) e.preventDefault();
});
document.addEventListener('change', function (e) {
  if (e.target.hasAttribute('data-autosubmit')) e.target.form.submit();
});
var toast = document.getElementById('toast');
if (toast) setTimeout(function () { toast.classList.remove('on'); }, 3200);
