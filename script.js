(() => {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");
  toggle?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle?.setAttribute("aria-expanded", "false");
  }));

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduced) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => observer.observe(item));
  } else revealItems.forEach(item => item.classList.add("visible"));

  // Monochrome particle field with cursor-driven parallax. No external library.
  const canvas = document.getElementById("ambient");
  const ctx = canvas?.getContext("2d");
  const glow = document.querySelector(".cursor-glow");
  if (!canvas || !ctx || reduced) return;

  let width = 0, height = 0, dpr = 1, px = 0, py = 0, tx = 0, ty = 0;
  const mobile = window.matchMedia("(pointer: coarse)").matches;
  const count = mobile ? 24 : 48;
  const particles = Array.from({length: count}, (_, i) => ({
    x: Math.random(), y: Math.random(), r: Math.random() * 1.4 + .35,
    phase: Math.random() * Math.PI * 2, speed: .00025 + Math.random() * .00035
  }));
  function resize() {
    width = window.innerWidth; height = window.innerHeight; dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr); canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px"; canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resize, {passive:true}); resize();

  window.addEventListener("pointermove", e => {
    if (mobile) return;
    tx = (e.clientX / width - .5) * 18;
    ty = (e.clientY / height - .5) * 18;
    if (glow) { glow.style.left = e.clientX + "px"; glow.style.top = e.clientY + "px"; glow.style.opacity = ".75"; }
  }, {passive:true});
  window.addEventListener("pointerleave", () => { if (glow) glow.style.opacity = "0"; });

  let last = 0;
  function draw(now) {
    if (now - last < 32) { requestAnimationFrame(draw); return; }
    last = now; px += (tx - px) * .045; py += (ty - py) * .045;
    ctx.clearRect(0, 0, width, height);
    const points = particles.map(p => {
      const drift = Math.sin(now * p.speed + p.phase) * 5;
      return {x:p.x*width + px*(p.y-.5) + drift, y:p.y*height + py*(p.x-.5) + drift, r:p.r};
    });
    // Very fine, low-contrast network connections.
    for (let i=0;i<points.length;i++) for (let j=i+1;j<points.length;j++) {
      const dx=points[i].x-points[j].x, dy=points[i].y-points[j].y, dist=Math.hypot(dx,dy);
      if (dist<145) {
        ctx.strokeStyle=`rgba(235,235,235,${(1-dist/145)*.075})`;
        ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(points[i].x,points[i].y);ctx.lineTo(points[j].x,points[j].y);ctx.stroke();
      }
    }
    points.forEach(p=>{ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle="rgba(235,235,235,.24)";ctx.fill();});
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();