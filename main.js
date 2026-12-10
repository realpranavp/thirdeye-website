const FORM_ENDPOINT = "https://formspree.io/f/xppravnv"; // Emails go to the address set in Formspree, never shown here.

const nav = document.getElementById('nav');
const onScroll = () => nav.classList.toggle('scrolled', scrollY > 20);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const links = document.getElementById('navLinks');
document.getElementById('menuBtn').onclick = () => links.classList.toggle('open');
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));
document.getElementById('year').textContent = new Date().getFullYear();

const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .1 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

document.querySelectorAll('.js-form').forEach(form => {
  const status = form.querySelector('.status');
  const btn = form.querySelector('button[type=submit]');
  const label = btn.innerHTML;
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    status.className = 'status'; status.textContent = '';
    const fd = new FormData(form);
    if (fd.get('_gotcha')) return;
    const bad = [...form.querySelectorAll('[required]')].some(f => !f.value.trim() || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value)) || (f.type === 'url' && !/^https?:\/\/\S+\.\S+/.test(f.value)));
    if (bad) { status.className = 'status err'; status.textContent = 'Please fill in all fields marked * (with a valid email and link).'; return; }
    fd.append('_subject', `${form.dataset.subject}: ${fd.get('name')}`);
    btn.disabled = true; btn.textContent = 'Sending…';
    try {
      const r = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Accept': 'application/json' }, body: fd });
      if (!r.ok) throw new Error();
      form.reset(); status.className = 'status ok'; status.textContent = 'Thanks! We got your details and will reply within one business day.';
    } catch {
      status.className = 'status err'; status.textContent = 'Sorry, that did not send. Please try again, or message us on LinkedIn.';
    } finally { btn.disabled = false; btn.innerHTML = label; }
  });
});
