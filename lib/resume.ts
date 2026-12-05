// Résumé page, rendered at build time to /resume.html (see src/pages/resume.html.ts).
// Visitors print it or save it as PDF from the browser.
import type { PortfolioData } from './types'

export function buildResumeHTML(data: PortfolioData, siteOrigin: string): string {
  const { profile, experiences, skills, projects } = data
  const currentOrigin = siteOrigin

  const emailHtml = profile.social.email ? `
    <div class="contact-item">
      <span class="contact-label">Email</span>
      <span class="contact-val"><a href="mailto:${profile.social.email}">${profile.social.email}</a></span>
    </div>
  ` : ''

  const phone = data.contact?.phone || ''
  const phoneHtml = phone ? `
    <div class="contact-item">
      <span class="contact-label">Phone</span>
      <span class="contact-val"><a href="tel:${phone.replace(/[^+\d]/g, '')}">${phone}</a></span>
    </div>
  ` : ''

  const avatarSrc = profile.avatarUrl || `${currentOrigin}/img/avatar.jpg`

  const github = profile.social.github || ''
  const linkedin = profile.social.linkedin || ''
  const website = profile.social.website || ''

  const formatUrlLabel = (url: string) => {
    return url.replace('https://', '').replace('www.', '')
  }

  const skillsHtml = skills.map(cat => {
    const itemsHtml = cat.items.map(item => {
      const label = `${item.name} (${item.years}y)`
      const wide = label.length > 15 ? ' wide' : ''
      return `<span class="skill-badge${wide}">${label}</span>`
    }).join('')
    return `
      <div class="skill-category">
        <div class="skill-category-title">${cat.category}</div>
        <div class="skill-items">${itemsHtml}</div>
      </div>
    `
  }).join('')

  const expHtml = experiences.map(exp => {
    const endLabel = exp.endDate ? exp.endDate : 'Present'
    const descHtml = exp.description ? `<p class="exp-desc">${exp.description}</p>` : ''
    return `
      <div class="timeline-item">
        <div class="timeline-node"></div>
        <div class="timeline-content">
          <div class="exp-header">
            <span class="exp-company">${exp.company}</span>
            <span class="exp-title">${exp.title}</span>
          </div>
          <div class="exp-date">${exp.startDate} – ${endLabel}</div>
          ${descHtml}
        </div>
      </div>
    `
  }).join('')

  const projHtml = (projects || []).slice(0, 3).map(proj => {
    const tagsHtml = proj.tags.map(t => `<span class="proj-tag">${t}</span>`).join('')
    return `
      <div class="proj-item">
        <div class="proj-title">${proj.title}</div>
        <div class="proj-tags">${tagsHtml}</div>
        <p class="proj-desc">${proj.description}</p>
      </div>
    `
  }).join('')

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Resume - ${profile.name || 'Chatkawin Taola'}</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;600;700&family=IBM+Plex+Sans:wght@300;400;500;600&display=swap" rel="stylesheet">
  <style>
    :root {
      --lg-radius: 28px;
      --lg-blur: 26px;
      --lg-sat: 190%;
      --ink: #e8ecf5;
      --ink-soft: #aeb7c9;
      --ink-mute: #6b7488;
      --accent: #8b93ff;
      --accent-2: #c084fc;
      --lg-rim: linear-gradient(135deg,
        rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.22) 18%,
        rgba(255,255,255,0) 46%, rgba(150,160,255,0.12) 80%, rgba(255,255,255,0.35) 100%);
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    /* ── Exact A4 page ─────────────────────────────────────────────────── */
    @page { size: A4 portrait; margin: 0; }

    body {
      background:
        radial-gradient(1200px 800px at 80% -10%, #12162a 0%, transparent 60%),
        radial-gradient(1000px 900px at -10% 40%, #0b1c17 0%, transparent 55%),
        radial-gradient(900px 700px at 100% 100%, #1c1024 0%, transparent 55%),
        #05070d;
      font-family: 'Kanit', 'IBM Plex Sans', sans-serif;
      color: var(--ink);
      min-height: 100vh;
      position: relative;
      overflow-x: hidden;
      display: flex; flex-direction: column; align-items: center;
    }

    .orb { position: fixed; border-radius: 50%; filter: blur(100px); z-index: -1; opacity: 0.55; pointer-events: none; }
    .orb-1 { top: -80px; right: -40px; width: 460px; height: 460px; background: #4f46e5; }
    .orb-2 { top: 36%; left: -140px; width: 520px; height: 520px; background: #10b981; }
    .orb-3 { bottom: -90px; right: 4%; width: 480px; height: 480px; background: #c026d3; }
    .orb-4 { top: 58%; right: 22%; width: 340px; height: 340px; background: #f59e0b; opacity: 0.4; }

    .lg { position: relative; overflow: hidden; }
    .lg::before { content: ''; position: absolute; inset: 0; border-radius: inherit;
      background: linear-gradient(140deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 40%);
      mix-blend-mode: screen; pointer-events: none; z-index: 2; }
    .lg::after { content: ''; position: absolute; inset: 0; border-radius: inherit; padding: 1px;
      background: var(--lg-rim);
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; z-index: 3; }
    .lg > * { position: relative; z-index: 4; }

    /* Control bar */
    .control-bar { width: 100%; max-width: 210mm; margin: 22px auto 0; padding: 14px 24px;
      background: rgba(255,255,255,0.06); border-radius: 22px;
      backdrop-filter: blur(22px) saturate(var(--lg-sat)); -webkit-backdrop-filter: blur(22px) saturate(var(--lg-sat));
      display: flex; justify-content: space-between; align-items: center; color: var(--ink); z-index: 10;
      box-shadow: 0 8px 32px rgba(0,0,0,0.5), inset 0 1px 1px rgba(255,255,255,0.14); }
    .control-title { font-size: 14px; font-weight: 600; letter-spacing: 0.4px; }
    .control-btns { display: flex; gap: 12px; }
    .btn { padding: 9px 18px; font-size: 13px; font-weight: 600; border-radius: 999px; border: none; cursor: pointer;
      transition: transform 0.15s ease; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
    .btn:hover { transform: translateY(-1px); }
    .btn-primary { background: linear-gradient(135deg, #6366f1, #a855f7); color: #fff; box-shadow: 0 6px 20px rgba(124,58,237,0.5); }
    .btn-secondary { background: rgba(255,255,255,0.09); color: var(--ink); box-shadow: inset 0 1px 1px rgba(255,255,255,0.18); }

    /* A4 container — panels fill full page height (no dead void) */
    .page-container {
      width: 210mm; min-height: 297mm; margin: 26px auto 44px;
      display: grid; grid-template-columns: 68mm 1fr; gap: 12px; z-index: 1;
      background:
        radial-gradient(360px 300px at 82% 4%, rgba(79,70,229,0.30), transparent 70%),
        radial-gradient(420px 360px at -6% 42%, rgba(16,185,129,0.22), transparent 70%),
        radial-gradient(380px 320px at 96% 98%, rgba(192,38,211,0.24), transparent 70%);
      background-repeat: no-repeat; border-radius: 32px;
    }

    .glass-card-left, .glass-card-right { min-height: 100%; }

    .glass-card-left {
      border-radius: var(--lg-radius); background: rgba(8,10,18,0.5);
      backdrop-filter: blur(var(--lg-blur)) saturate(var(--lg-sat)) brightness(1.08);
      -webkit-backdrop-filter: blur(var(--lg-blur)) saturate(var(--lg-sat)) brightness(1.08);
      box-shadow: 0 12px 44px rgba(0,0,0,0.55), inset 0 1px 1px rgba(255,255,255,0.16), inset 0 -1px 1px rgba(255,255,255,0.04);
      padding: 32px 22px; color: var(--ink); display: flex; flex-direction: column; align-items: center;
    }
    .glass-card-right {
      border-radius: var(--lg-radius); background: rgba(20,24,38,0.42);
      backdrop-filter: blur(var(--lg-blur)) saturate(var(--lg-sat)) brightness(1.08);
      -webkit-backdrop-filter: blur(var(--lg-blur)) saturate(var(--lg-sat)) brightness(1.08);
      box-shadow: 0 12px 44px rgba(0,0,0,0.5), inset 0 1px 1px rgba(255,255,255,0.14), inset 0 -1px 1px rgba(255,255,255,0.04);
      padding: 38px 36px; color: var(--ink);
    }

    .avatar-wrapper { position: relative; margin-bottom: 26px; display: flex; justify-content: center; align-items: center; }
    .avatar { width: 140px; height: 140px; border-radius: 50%; object-fit: cover; border: 2px solid rgba(255,255,255,0.55);
      box-shadow: 0 0 0 4px rgba(139,147,255,0.22), 0 8px 26px rgba(99,102,241,0.5); }
    .avatar-ring-outer { position: absolute; width: 156px; height: 156px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.2); }

    .side-section { width: 100%; margin-bottom: 24px; }
    .side-title { font-size: 10px; font-weight: 700; letter-spacing: 1.5px; color: var(--accent); text-transform: uppercase;
      margin-bottom: 12px; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 5px; }
    .contact-item { margin-bottom: 12px; }
    .contact-label { display: block; font-size: 8px; font-weight: 600; color: var(--ink-mute); text-transform: uppercase; margin-bottom: 2px; }
    .contact-val { font-size: 11px; color: var(--ink); word-break: break-all; }
    .contact-val a { color: var(--ink); text-decoration: none; }
    .contact-val a:hover { text-decoration: underline; }

    .skill-category { margin-bottom: 14px; }
    .skill-category-title { font-size: 11px; font-weight: 600; color: var(--ink-soft); margin-bottom: 6px; }
    .skill-items { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
    .skill-badge { display: flex; align-items: center; justify-content: center; text-align: center; min-height: 24px;
      font-size: 10px; line-height: 1.2; background: rgba(139,147,255,0.2);
      border: 1px solid rgba(255,255,255,0.16); color: #e5e9ff; padding: 4px 8px; border-radius: 4px;
      backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); box-shadow: inset 0 1px 0 rgba(255,255,255,0.18); }
    .skill-badge.wide { grid-column: 1 / -1; }

    .header-name { font-size: 26px; font-weight: 700; color: #ffffff; letter-spacing: -0.5px; text-transform: uppercase; }
    .header-title { font-size: 12px; font-weight: 700; color: var(--accent); margin-top: 2px; text-transform: uppercase; letter-spacing: 0.5px; }
    .divider { height: 1px; background: linear-gradient(90deg, rgba(255,255,255,0.25), rgba(255,255,255,0)); margin: 15px 0; }
    .bio-text { font-size: 12px; line-height: 1.6; color: var(--ink-soft); margin-bottom: 25px; }

    .section-title { font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #ffffff; margin-bottom: 18px; position: relative; }
    .section-title::after { content: ''; position: absolute; left: 0; bottom: -4px; width: 22px; height: 2px; border-radius: 2px; background: linear-gradient(90deg, var(--accent), var(--accent-2)); }

    .main-section { margin-bottom: 30px; }
    .timeline-container { position: relative; padding-left: 20px; }
    .timeline-container::before { content: ''; position: absolute; left: 3px; top: 6px; bottom: 6px; width: 1px; background: rgba(255,255,255,0.14); }
    .timeline-item { position: relative; margin-bottom: 22px; }
    .timeline-node { position: absolute; left: -20px; top: 4px; width: 9px; height: 9px; border-radius: 50%; background: #0b0f19; border: 2px solid var(--accent); box-shadow: 0 0 0 3px rgba(139,147,255,0.22); }
    .exp-header { display: flex; justify-content: space-between; align-items: baseline; }
    .exp-company { font-size: 12px; font-weight: 700; color: #ffffff; }
    .exp-title { font-size: 11px; font-weight: 500; color: var(--ink-soft); }
    .exp-date { font-size: 10px; font-weight: 600; color: var(--accent); margin-top: 1px; }
    .exp-desc { font-size: 11px; line-height: 1.5; color: var(--ink-soft); margin-top: 4px; }

    .proj-item { margin-bottom: 18px; }
    .proj-title { font-size: 12px; font-weight: 700; color: #ffffff; }
    .proj-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 3px; }
    .proj-tag { font-size: 9px; background: rgba(139,147,255,0.14); border: 1px solid rgba(139,147,255,0.28); color: #c7ccff; padding: 2px 8px; border-radius: 999px; }
    .proj-desc { font-size: 11px; line-height: 1.5; color: var(--ink-soft); margin-top: 4px; }

    .floating-badge { position: fixed; bottom: 26px; right: 26px; background: rgba(255,255,255,0.1);
      box-shadow: 0 8px 32px rgba(0,0,0,0.4), inset 0 1px 1px rgba(255,255,255,0.2);
      backdrop-filter: blur(14px) saturate(var(--lg-sat)); -webkit-backdrop-filter: blur(14px) saturate(var(--lg-sat));
      padding: 11px 22px; border-radius: 999px; font-size: 12px; font-weight: 600; z-index: 100;
      cursor: pointer; text-decoration: none; color: var(--ink); display: flex; align-items: center; gap: 6px;
      transition: transform 0.2s ease, background 0.3s; }
    .floating-badge:hover { transform: translateY(-2px); background: rgba(139,147,255,0.3); color: #fff; }

    /* ══ PRINT: auto LIGHT liquid glass — white-dominant = ink-friendly ══ */
    @media print {
      * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      .no-print { display: none !important; }
      .orb { display: none !important; }

      html, body {
        height: 297mm !important; max-height: 297mm !important;
        overflow: hidden !important; margin: 0 !important; padding: 0 !important;
      }
      body {
        background: #ffffff !important;
        color: #0f172a !important;
        display: block !important;
        min-height: 0 !important;
      }

      .page-container {
        margin: 0 !important; width: 210mm !important; min-height: 297mm !important;
        grid-template-columns: 62mm 1fr !important; gap: 6mm !important;
        border-radius: 0 !important;
        /* just a whisper of pastel at the edges — barely any ink */
        background:
          radial-gradient(70mm 55mm at 90% 2%, rgba(99,102,241,0.06), transparent 70%),
          radial-gradient(80mm 65mm at -4% 45%, rgba(16,185,129,0.05), transparent 70%),
          radial-gradient(72mm 60mm at 98% 99%, rgba(192,38,211,0.05), transparent 70%),
          #ffffff !important;
        background-repeat: no-repeat !important;
      }

      /* frosted panels — light, thin rim, subtle inner highlight (no live blur) */
      .lg::after { display: none !important; }
      .lg::before { background: linear-gradient(140deg, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0) 44%) !important; }

      .glass-card-left, .glass-card-right {
        backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
        border-radius: 12px !important;
        box-shadow: inset 0 1px 1px rgba(255,255,255,0.9) !important;
      }
      .glass-card-left {
        background: rgba(241,243,250,0.75) !important; color: #1e293b !important;
        border: 1px solid rgba(99,102,241,0.18) !important;
      }
      .glass-card-right {
        background: rgba(255,255,255,0.82) !important; color: #0f172a !important;
        border: 1px solid rgba(15,23,42,0.08) !important;
      }

      /* recolor text/lines for the light panels */
      .side-title { color: #4f46e5 !important; border-bottom-color: rgba(99,102,241,0.25) !important; }
      .contact-label { color: #64748b !important; }
      .contact-val, .contact-val a { color: #1e293b !important; }
      .skill-category-title { color: #334155 !important; }
      .skill-badge { background: rgba(99,102,241,0.1) !important; border: 1px solid rgba(99,102,241,0.3) !important; color: #4338ca !important; box-shadow: none !important; }
      .header-name { color: #0f172a !important; }
      .header-title { color: #4f46e5 !important; }
      .divider { background: linear-gradient(90deg, rgba(15,23,42,0.15), rgba(15,23,42,0)) !important; }
      .bio-text { color: #475569 !important; }
      .section-title { color: #0f172a !important; }
      .timeline-container::before { background: #e2e8f0 !important; }
      .timeline-node { background: #fff !important; border-color: #6366f1 !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.15) !important; }
      .exp-company, .proj-title { color: #0f172a !important; }
      .exp-title, .exp-desc, .proj-desc { color: #475569 !important; }
      .exp-date { color: #6366f1 !important; }
      .proj-tag { background: rgba(99,102,241,0.1) !important; border: 1px solid rgba(99,102,241,0.2) !important; color: #6366f1 !important; }
      .avatar { border-color: #6366f1 !important; box-shadow: none !important; }
    }
  </style>
</head>
<body>

  <svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <filter id="liquid-glass" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="42" result="noise"/>
      <feGaussianBlur in="noise" stdDeviation="2" result="soft"/>
      <feDisplacementMap in="SourceGraphic" in2="soft" scale="16" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </svg>

  <div class="orb orb-1"></div>
  <div class="orb orb-2"></div>
  <div class="orb orb-3"></div>
  <div class="orb orb-4"></div>

  <div class="control-bar lg no-print">
    <div class="control-title">🫧 Liquid Glass Resume · Dark screen / Light print</div>
    <div class="control-btns">
      <button class="btn btn-primary" onclick="window.print()">Print / Save PDF</button>
      <a class="btn btn-secondary" href="/">Back to portfolio</a>
    </div>
  </div>

  <a class="floating-badge lg no-print" href="${currentOrigin}" target="_blank">
    Open Portfolio ↗
  </a>

  <div class="page-container">

    <div class="glass-card-left lg">
      <div class="avatar-wrapper">
        <div class="avatar-ring-outer"></div>
        <img class="avatar" src="${avatarSrc}" alt="Avatar" onerror="if(!this.dataset.fb){this.dataset.fb=1;this.src='${currentOrigin}/img/avatar.jpg';}else{this.style.display='none'; this.nextElementSibling.style.display='flex';}">
        <div style="display:none; width:140px; height:140px; border-radius:50%; background:#1a202c; color:#fff; align-items:center; justify-content:center; font-size:26px; font-weight:bold; border:2px solid #8b93ff;">
          ${(profile.name || 'Resume').split(' ').map(n => n[0]).join('').toUpperCase()}
        </div>
      </div>

      <div class="side-section">
        <div class="side-title">Contact</div>
        ${emailHtml}
        ${phoneHtml}
        <div class="contact-item">
          <span class="contact-label">GitHub</span>
          <span class="contact-val"><a href="${github}" target="_blank">${formatUrlLabel(github)}</a></span>
        </div>
        <div class="contact-item">
          <span class="contact-label">LinkedIn</span>
          <span class="contact-val"><a href="${linkedin}" target="_blank">${formatUrlLabel(linkedin)}</a></span>
        </div>
        <div class="contact-item">
          <span class="contact-label">Website</span>
          <span class="contact-val"><a href="${website}" target="_blank">${formatUrlLabel(website)}</a></span>
        </div>
      </div>

      <div class="side-section">
        <div class="side-title">Core Skills</div>
        ${skillsHtml}
      </div>
    </div>

    <div class="glass-card-right lg">
      <h1 class="header-name">${profile.name || 'Chatkawin Taola'}</h1>
      <div class="header-title">${profile.title || 'System Analyst & Full Stack Developer'}</div>
      <div class="divider"></div>

      <p class="bio-text">${profile.bio || ''}</p>

      <div class="main-section">
        <div class="section-title">Work Experience</div>
        <div class="timeline-container">
          ${expHtml}
        </div>
      </div>

      <div class="main-section">
        <div class="section-title">Key Projects</div>
        <div>
          ${projHtml}
        </div>
      </div>
    </div>

  </div>

  <script>
    // Fit-to-one-page: scale the container down only if content exceeds A4 height.
    (function () {
      var MM_TO_PX = 96 / 25.4;          // 1mm at 96dpi
      var A4_H = 297 * MM_TO_PX;         // ~1122.5px
      // Transform does not shrink the layout box, so scale from top-left, widen the
      // box by 1/s (so it still fills 210mm after scaling) and clip html/body in print CSS.
      function reset(page) {
        page.style.transform = '';
        page.style.width = '';
        page.style.minHeight = '';
      }
      function fitToPage() {
        var page = document.querySelector('.page-container');
        if (!page) return;
        reset(page);
        var printing = window.matchMedia('print').matches || window.__printing;
        if (!printing) return;
        var h = page.scrollHeight;
        if (h <= A4_H) return;
        var s = A4_H / h;
        for (var i = 0; i < 3; i++) {   // widening reflows text shorter; refine once or twice
          page.style.width = (210 / s) + 'mm';
          page.style.minHeight = (297 / s) + 'mm';
          var h2 = page.scrollHeight;
          if (h2 * s <= A4_H + 0.5) break;
          s = A4_H / h2;
        }
        page.style.transformOrigin = 'top left';
        page.style.transform = 'scale(' + s.toFixed(4) + ')';
      }
      window.addEventListener('beforeprint', function () { window.__printing = true; fitToPage(); });
      window.addEventListener('afterprint', function () { window.__printing = false; fitToPage(); });
    })();
  </script>

</body>
</html>`;

  return htmlContent
}
