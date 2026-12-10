/* عکس‌های پوشه‌ی image: maman1 تا maman10 (jpg / jpeg / png / webp) */
window.Gallery = (() => {
  const COUNT = 10;
  const EXT = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG', 'WEBP'];
  const CAPTIONS = [
    'هر روز کنار تو قشنگ‌تره',
    'همیشه پشتم بودی',
    'خنده‌هات بهترین صدای دنیاست',
    'این روزها رو هیچ‌وقت فراموش نمی‌کنم',
    'تو امن‌ترین جای دنیایی',
    'ممنونم برای همه‌ی مهربونی‌هات',
    'با تو همه‌چیز راحت‌تره',
    'دوستت دارم مامان',
    'قاب‌های قشنگ ما دوتا',
    'و هنوز کلی خاطره‌ی خوب مونده',
  ];

  function probe(i) {
    return new Promise(resolve => {
      let k = 0;
      const next = () => {
        if (k >= EXT.length) return resolve(null);
        const im = new Image(), url = `image/maman${i}.${EXT[k++]}`;
        im.onload = () => resolve(url);
        im.onerror = next;
        im.src = url;
      };
      next();
    });
  }

  function item(i, url) {
    const fig = document.createElement('figure'); fig.className = 'pol';
    if (url) {
      const im = document.createElement('img');
      im.src = url; im.alt = `عکس ما دوتا (${i})`; im.loading = 'lazy'; im.decoding = 'async';
      fig.appendChild(im);
    } else {
      const ph = document.createElement('div'); ph.className = 'ph';
      ph.textContent = `عکس maman${i} رو توی پوشه‌ی image بذار`;
      fig.appendChild(ph);
    }
    const cap = document.createElement('figcaption'); cap.textContent = CAPTIONS[(i - 1) % CAPTIONS.length];
    fig.appendChild(cap);
    return fig;
  }

  async function build(track) {
    const urls = await Promise.all(Array.from({ length: COUNT }, (_, k) => probe(k + 1)));
    // دو نوبت پشت‌سرهم برای حلقه‌ی بی‌انتهای نرم
    for (let round = 0; round < 2; round++) urls.forEach((u, k) => track.appendChild(item(k + 1, u)));
  }
  return { build };
})();
