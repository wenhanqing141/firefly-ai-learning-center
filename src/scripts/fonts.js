/* Reuse the portal's fonts across document.write and blob pages. */
window.fireflyFonts = (() => {
  const sheet = document.getElementById('portal-fonts');
  let link;
  function apply(html) {
    if (!link) {
      // A blob page has no relative base URL. One shared stylesheet also avoids
      // copying the portable file's data URLs into every student/teacher page.
      const css = sheet.textContent.replace(/url\("(\.\/assets\/fonts\/[^"]+)"\)/g,
        (_, src) => 'url("' + new URL(src, location.href).href + '")');
      const legacy = 'body,body *{font-family:var(--type)!important}';
      const url = URL.createObjectURL(new Blob([css, legacy], {type:'text/css'}));
      link = '<link rel="stylesheet" href="' + url + '">';
    }
    return html.replace('<style>', link + '<style>');
  }

  return {apply};
})();
