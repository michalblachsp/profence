const gallery = document.querySelector<HTMLElement>('.product-gallery');
const dialog = document.querySelector<HTMLDialogElement>('.gallery-lightbox');
if (gallery && dialog) {
  const viewport = gallery.querySelector<HTMLElement>('.gallery-viewport')!;
  const track = gallery.querySelector<HTMLElement>('.gallery-track')!;
  const slides = Array.from(track.querySelectorAll<HTMLElement>('.gallery-slide'));
  const photos = slides.map(slide => ({
    src: slide.querySelector('img')!.getAttribute('src')!,
    title: slide.querySelector('h3')!.textContent!,
    description: slide.querySelector('figcaption p')!.textContent!,
  }));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const dots = gallery.querySelector<HTMLElement>('.gallery-dots')!;
  let current = 0;
  const step = () => slides[1].offsetLeft - slides[0].offsetLeft;
  const maxScroll = () => Math.max(0, viewport.scrollWidth - viewport.clientWidth);
  const updateDots = () => {
    const active = Math.min(dots.children.length - 1, Math.round(viewport.scrollLeft / step()));
    Array.from(dots.children).forEach((dot, i) => {
      dot.setAttribute('aria-current', String(i === active));
    });
  };
  const goTo = (index: number) => viewport.scrollTo({
    left: Math.min(maxScroll(), Math.max(0, index * step())),
    behavior: reduced.matches ? 'instant' : 'smooth',
  });
  const buildDots = () => {
    const count = Math.ceil(maxScroll() / step()) + 1;
    if (dots.children.length !== count) {
      dots.replaceChildren();
      for (let i = 0; i < count; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', `Widok galerii ${i + 1} z ${count}`);
        dot.addEventListener('click', () => goTo(i));
        dots.append(dot);
      }
    }
    updateDots();
  };
  new ResizeObserver(buildDots).observe(viewport);
  viewport.addEventListener('scroll', updateDots, { passive: true });
  viewport.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(Math.round(viewport.scrollLeft / step()) + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  buildDots();
  const show = (index: number) => {
    current = (index + photos.length) % photos.length;
    const photo = photos[current];
    const image = dialog.querySelector<HTMLImageElement>('.gallery-lightbox-image')!;
    image.src = photo.src; image.alt = photo.title;
    dialog.querySelector('#gallery-lightbox-title')!.textContent = photo.title;
    dialog.querySelector('.gallery-lightbox-description')!.textContent = photo.description;
    dialog.querySelector('.gallery-lightbox-count')!.textContent = `${current + 1} / ${photos.length}`;
  };
  let savedOverflow = '';
  gallery.addEventListener('click', event => {
    const button = (event.target as Element).closest<HTMLElement>('[data-gallery-index]');
    if (!button) return;
    show(Number(button.dataset.galleryIndex));
    savedOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    dialog.querySelector<HTMLButtonElement>('.gallery-close')!.focus();
  });
  dialog.querySelector('.gallery-close')!.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { document.body.style.overflow = savedOverflow; });
  dialog.querySelector('.gallery-lightbox-prev')!.addEventListener('click', () => show(current - 1));
  dialog.querySelector('.gallery-lightbox-next')!.addEventListener('click', () => show(current + 1));
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault(); show(current + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  let touchStart = 0;
  const image = dialog.querySelector<HTMLImageElement>('.gallery-lightbox-image')!;
  image.addEventListener('touchstart', event => { touchStart = event.changedTouches[0].clientX; }, { passive: true });
  image.addEventListener('touchend', event => { const delta = event.changedTouches[0].clientX - touchStart; if (Math.abs(delta) > 60) show(current + (delta < 0 ? 1 : -1)); }, { passive: true });
}
