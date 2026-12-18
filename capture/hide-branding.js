// Run in each frame before a screenshot to collapse third-party branding rows: frame.evaluate(hideBranding, ['Vendor', 'SOC 2'])
export const hideBranding = (texts = []) => {
  const patterns = texts.map((t) => new RegExp(t, 'i'));
  if (!patterns.length) return 0;
  let hidden = 0;
  for (const el of document.querySelectorAll('body *')) {
    const t = (el.textContent || '').trim();
    if (el.childElementCount <= 3 && t.length < 60 && patterns.some((p) => p.test(t))) {
      let row = el;
      while (row.parentElement && row.parentElement !== document.body && row.parentElement.getBoundingClientRect().height < 110) row = row.parentElement;
      row.style.display = 'none';
      hidden++;
    }
  }
  for (const img of document.querySelectorAll('img, svg')) {
    const label = img.getAttribute('alt') || img.getAttribute('aria-label') || '';
    if (patterns.some((p) => p.test(label))) {
      img.style.display = 'none';
      hidden++;
    }
  }
  return hidden;
};
