/* ui.js - small UI polish animations (hero, reveal) */
document.addEventListener('DOMContentLoaded', ()=>{
  // subtle floating animation for hero orbs
  const orbs = document.querySelectorAll('#heroOrbs circle');
  if (orbs.length) {
    let t = 0;
    function float() {
      t += 0.02;
      orbs.forEach((c,i)=>{
        const dx = Math.sin(t * (0.6 + i*0.2)) * (4 + i*2);
        const dy = Math.cos(t * (0.5 + i*0.15)) * (3 + i*1.5);
        c.setAttribute('cx', 60 + dx);
        c.setAttribute('cy', 60 + dy);
      });
      requestAnimationFrame(float);
    }
    float();
  }

  // reveal cards on scroll
  const revealEls = document.querySelectorAll('.card');
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(en=>{
      if (en.isIntersecting) en.target.classList.add('reveal');
      else en.target.classList.remove('reveal');
    });
  }, {threshold:0.12});
  revealEls.forEach(el=> io.observe(el));
});
