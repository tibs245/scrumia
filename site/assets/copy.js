(function () {
  // A copy button with no clipboard to write to is a control that lies.
  [].forEach.call(document.querySelectorAll('.copy-btn[data-copy]'), function (button) {
    if (!navigator.clipboard) { button.hidden = true; return; }
    var idle = button.textContent;
    button.addEventListener('click', function () {
      var source = document.getElementById(button.dataset.copy);
      navigator.clipboard.writeText(source.textContent).then(function () {
        button.textContent = button.dataset.done || idle;
        setTimeout(function () { button.textContent = idle; }, 1600);
      });
    });
  });
})();
