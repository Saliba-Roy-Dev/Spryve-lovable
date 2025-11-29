// Smooth scroll utility with navbar offset support

export function smoothScrollTo(targetId: string, offset: number = 80) {
  const element = document.getElementById(targetId);
  if (!element) return;

  const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
  const offsetPosition = elementPosition - offset;

  window.scrollTo({
    top: offsetPosition,
    behavior: 'smooth'
  });
}

export function handleSmoothScroll(event: React.MouseEvent<HTMLAnchorElement>, href: string) {
  // Only handle hash links on the same page
  if (!href.startsWith('/#')) return;
  
  event.preventDefault();
  const targetId = href.substring(2); // Remove '/#'
  smoothScrollTo(targetId);
}
