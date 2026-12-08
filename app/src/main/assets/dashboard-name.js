(function () {
'use strict';
var header = document.getElementById('dashboardName');
var button = document.getElementById('rename');
window.pixelSetDashboardName = function (name) {
  var text = name ? name + (/['’]s$/i.test(name) ? '' : '’s') + ' Pixel World' : 'Pixel World';
  header.textContent = text;
  header.setAttribute('data-long', String(text.length > 30));
  document.title = text;
};
button.onclick = function () { window.location.href = 'pixel-world://rename'; };
})();
