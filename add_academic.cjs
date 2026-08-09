const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

// 1. Update Navigation
html = html.replace(
  /<div class="wall-nav" id="wall-nav">[\s\S]*?<\/div>/,
  `<div class="wall-nav" id="wall-nav">
      <button class="wn-btn active" data-wall="0">About Me</button>
      <button class="wn-btn" data-wall="1">Academic</button>
      <button class="wn-btn" data-wall="2">Skills</button>
      <button class="wn-btn" data-wall="3">Projects</button>
      <button class="wn-btn" data-wall="4">Achievements</button>
      <button class="wn-btn" data-wall="5">Certificates</button>
      <button class="wn-btn" data-wall="6">Contact</button>
    </div>`
);

// 2. Renumber existing walls
html = html.replace(/wall-(\d)/g, (match, p1) => {
  const num = parseInt(p1);
  if (num >= 1) return `wall-${num + 1}`;
  return match;
});
html = html.replace(/WALL (\d):/g, (match, p1) => {
  const num = parseInt(p1);
  if (num >= 1) return `WALL ${num + 1}:`;
  return match;
});

// 3. Insert Academic wall
const academicWall = `
<!-- ══ WALL 1: ACADEMIC ══ -->
        <div class="wall wall-1">
          <div class="wall-surface">
            <div class="wall-texture"></div>
            <div class="wall-frames achievements-frames">
              <div class="wall-title-frame">
                <h2>ACADEMIC</h2>
              </div>
              <div class="ach-wall-grid" style="display:flex; justify-content:center; gap:32px;">
                <div class="ach-frame cert-frame" style="width: 300px;">
                  <div class="frame-border"><div class="frame-inner">
                    <div class="ach-medal">🎓</div>
                    <h4>PSNACET, Dindigul</h4>
                    <p class="ach-ev">B.E. Computer Science & Engineering<br>2024–2028</p>
                  </div></div>
                </div>
                <div class="ach-frame cert-frame" style="width: 300px;">
                  <div class="frame-border"><div class="frame-inner">
                    <div class="ach-medal">📊</div>
                    <h4>CGPA</h4>
                    <p class="ach-ev" style="font-size:24px; font-weight:700; color:var(--gold); margin-top:12px;">8.17 / 10</p>
                  </div></div>
                </div>
              </div>
            </div>
          </div>
        </div>`;

const searchString = '<!-- ══ WALL 2: SKILLS ══ -->';
html = html.replace(searchString, academicWall + '\n' + searchString);

fs.writeFileSync('index.html', html);
console.log('Success');
