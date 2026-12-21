import { compact } from './mode.js';
import { gsap } from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import './contact.css';

gsap.registerPlugin(MotionPathPlugin);

// Public EmailJS settings. Use linked mode only after connecting the templates in EmailJS.
const config = {
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'Tl-ipH3T8XweKxVLA',
  service: import.meta.env.VITE_EMAILJS_SERVICE_ID || 'service_at3kuip',
  inbox: import.meta.env.VITE_EMAILJS_INBOX_TEMPLATE || 'template_y5am5de',
  reply: import.meta.env.VITE_EMAILJS_REPLY_TEMPLATE || 'template_kj7s16m',
  linked: import.meta.env.VITE_EMAILJS_LINKED_REPLY === 'true',
};

async function deliver(fields) {
  async function send(template) {
    const result = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service_id: config.service, template_id: template,
        user_id: config.publicKey, template_params: fields }),
      signal: AbortSignal.timeout(15000),
    });
    if (!result.ok) throw new Error('Email delivery failed');
  }
  await send(config.inbox);
  if (config.linked) return true;
  // EmailJS accepts one request per second. Keep the original submission intact.
  await new Promise(resolve => setTimeout(resolve, 1100));
  try {
    await send(config.reply);
    return true;
  } catch {
    return false;
  }
}

export function mountContact() {
  const form = document.getElementById('contact-form');
  const submit = document.getElementById('submit-button');
  const status = document.getElementById('form-status');
  const letter = document.querySelector('.mail-letter');
  const envelope = document.querySelector('.mail-object');
  const flap = document.querySelector('.mail-flap');
  const shadow = document.querySelector('.mail-shadow');
  const stage = document.querySelector('.mail-stage');
  const required = [...form.querySelectorAll('[required]')];
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const control = name => form.elements.namedItem(name);
  let flight;

  function update() {
    const name = control('name').value.trim();
    document.getElementById('mail-from').textContent = name ? 'From ' + name : 'From you';
    const message = control('message');
    document.getElementById('char-count').textContent = message.value.length + ' / ' + message.maxLength;
    const completed = required.filter(field => field.value.trim() && field.validity.valid).length;
    const progress = completed / required.length;
    document.getElementById('mail-progress').style.setProperty('--filled', progress);
    if ((motion.matches && !compact()) && !flight?.isActive()) {
      gsap.to(letter, { yPercent: -18 * progress, rotationZ: -4 + progress * 4,
        duration: .5, ease: 'power3.out', overwrite: true });
    }
  }
  form.addEventListener('input', event => {
    const field = event.target;
    if (field.required) {
      const short = field.value.trim().length < Math.max(1, field.minLength);
      field.setCustomValidity(short && field.value ? 'Please enter ' + Math.max(1, field.minLength) + ' or more characters.' : '');
    }
    status.textContent = '';
    update();
  });
  update();

  function tilt(x, y) {
    if (!(motion.matches && !compact()) || flight?.isActive()) return;
    gsap.to(envelope, { rotationY: -12 + x * 24, rotationX: 8 - y * 20, rotationZ: -6 + x * 6,
      duration: .55, ease: 'power3.out', overwrite: 'auto' });
  }
  stage.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const rect = stage.getBoundingClientRect();
    tilt((event.clientX - rect.left) / rect.width - .5, (event.clientY - rect.top) / rect.height - .5);
  });
  stage.addEventListener('pointerleave', () => tilt(0, 0));
  form.addEventListener('focusin', event => {
    const index = required.indexOf(event.target);
    tilt(.35, index < 0 ? 0 : index / required.length - .4);
  });
  form.addEventListener('focusout', () => tilt(0, 0));

  function celebrate() {
    if (!(motion.matches && !compact())) return;
    const distance = stage.clientWidth;
    gsap.killTweensOf([letter, envelope]);
    flight = gsap.timeline({ onComplete: update })
      .to(letter, { yPercent: 38, rotationZ: 0, duration: .34, ease: 'power2.in' })
      .to(flap, { rotationX: 0, z: 11, duration: .38, ease: 'power2.inOut' })
      .to(shadow, { scale: .3, opacity: 0, duration: .45 }, '>')
      .to(envelope, {
        motionPath: [{ x: -distance * .1, y: 12 }, { x: distance * .16, y: -45 }, { x: distance * .55, y: -210 }],
        rotationZ: 24, rotationY: 55, scale: .28, duration: .82, ease: 'power2.in',
      }, '<')
      .to(envelope, { opacity: 0, duration: .22 }, '-=.22')
      .set([letter, flap, envelope], { clearProps: 'transform' })
      .fromTo(envelope, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .55, ease: 'power3.out', clearProps: 'transform,opacity' })
      .to(shadow, { opacity: 1, scale: 1, duration: .45 }, '<');
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled || !form.reportValidity()) return;
    const fields = Object.fromEntries(new FormData(form));
    const controls = [...form.elements];
    controls.forEach(field => { field.disabled = true; });
    submit.firstElementChild.textContent = 'Sending…';
    status.className = 'form-status';
    status.textContent = 'Sending your message…';
    let confirmed;
    try {
      confirmed = await deliver(fields);
    } catch {
      status.textContent = 'Couldn’t confirm delivery. Your draft is still here. Please email me directly.';
      status.classList.add('error');
      return;
    } finally {
      controls.forEach(field => { field.disabled = false; });
      submit.firstElementChild.textContent = 'Send message';
    }
    status.textContent = confirmed ? 'Message sent. Thank you!' : 'Message sent. The confirmation email failed.';
    status.classList.add('success');
    form.reset();
    update();
    celebrate();
  });
}
