const fs = require('fs');

const htmlPath = 'index.html';
let html = fs.readFileSync(htmlPath, 'utf8');

const newSkillsHTML = `
              <!-- Main Skills View -->
              <div id="skills-main-view" style="width:100%; display:flex; flex-direction:column; align-items:center; gap:32px;">
                <div class="ach-wall-grid" style="display:flex; justify-content:center; gap:24px; flex-wrap:wrap; max-width: 1000px; margin: 0 auto;">
                  <div class="ach-frame cert-frame" style="width: 250px; flex: 1 1 250px; cursor:pointer;" onclick="showSkillDetail('programming')">
                    <div class="frame-border" style="height: 100%;"><div class="frame-inner" style="height: 100%; display: flex; flex-direction: column; padding: 24px; align-items:center; text-align:center; transition: background 0.3s;" onmouseover="this.style.background='rgba(184,148,62,0.1)'" onmouseout="this.style.background='transparent'">
                      <div class="ach-medal" style="margin-bottom:12px;">💻</div>
                      <h4 style="margin: 0; font-size: 18px;">Programming</h4>
                    </div></div>
                  </div>
                  <div class="ach-frame cert-frame" style="width: 250px; flex: 1 1 250px; cursor:pointer;" onclick="showSkillDetail('frontend')">
                    <div class="frame-border" style="height: 100%;"><div class="frame-inner" style="height: 100%; display: flex; flex-direction: column; padding: 24px; align-items:center; text-align:center; transition: background 0.3s;" onmouseover="this.style.background='rgba(184,148,62,0.1)'" onmouseout="this.style.background='transparent'">
                      <div class="ach-medal" style="margin-bottom:12px;">🎨</div>
                      <h4 style="margin: 0; font-size: 18px;">Frontend</h4>
                    </div></div>
                  </div>
                  <div class="ach-frame cert-frame" style="width: 250px; flex: 1 1 250px; cursor:pointer;" onclick="showSkillDetail('database')">
                    <div class="frame-border" style="height: 100%;"><div class="frame-inner" style="height: 100%; display: flex; flex-direction: column; padding: 24px; align-items:center; text-align:center; transition: background 0.3s;" onmouseover="this.style.background='rgba(184,148,62,0.1)'" onmouseout="this.style.background='transparent'">
                      <div class="ach-medal" style="margin-bottom:12px;">🗄️</div>
                      <h4 style="margin: 0; font-size: 18px;">Database</h4>
                    </div></div>
                  </div>
                  <div class="ach-frame cert-frame" style="width: 250px; flex: 1 1 250px; cursor:pointer;" onclick="showSkillDetail('tools')">
                    <div class="frame-border" style="height: 100%;"><div class="frame-inner" style="height: 100%; display: flex; flex-direction: column; padding: 24px; align-items:center; text-align:center; transition: background 0.3s;" onmouseover="this.style.background='rgba(184,148,62,0.1)'" onmouseout="this.style.background='transparent'">
                      <div class="ach-medal" style="margin-bottom:12px;">⚙️</div>
                      <h4 style="margin: 0; font-size: 18px;">Tools</h4>
                    </div></div>
                  </div>
                  <div class="ach-frame cert-frame" style="width: 250px; flex: 1 1 250px; cursor:pointer;" onclick="showSkillDetail('softskills')">
                    <div class="frame-border" style="height: 100%;"><div class="frame-inner" style="height: 100%; display: flex; flex-direction: column; padding: 24px; align-items:center; text-align:center; transition: background 0.3s;" onmouseover="this.style.background='rgba(184,148,62,0.1)'" onmouseout="this.style.background='transparent'">
                      <div class="ach-medal" style="margin-bottom:12px;">🤝</div>
                      <h4 style="margin: 0; font-size: 18px;">Softskills</h4>
                    </div></div>
                  </div>
                </div>
              </div>

              <!-- Programming Details -->
              <div id="skill-detail-programming" class="skill-detail-view" style="display:none; width:100%; flex-direction:column; align-items:center; gap:24px;">
                <div style="width:100%; max-width:800px; display:flex; justify-content:flex-start; margin-bottom: 16px;">
                  <button class="btn-outline-sm" onclick="hideSkillDetail()">← Back</button>
                </div>
                <h3 style="font-family:var(--font-display); color:var(--gold); margin-bottom:16px;">PROGRAMMING</h3>
                <div class="ach-wall-grid" style="display:flex; justify-content:center; gap:24px; flex-wrap:wrap; width:100%; max-width:800px;">
                  <div class="ach-frame cert-frame" style="width: 200px; flex: 1 1 200px;">
                    <div class="frame-border" style="height: 100%;"><div class="frame-inner" style="height: 100%; display: flex; flex-direction: column; padding: 24px; align-items:center; text-align:center;">
                      <div class="ach-medal" style="margin-bottom:12px; font-size: 40px;">☕</div><h4 style="margin:0; font-size: 20px;">Java</h4>
                    </div></div>
                  </div>
                  <div class="ach-frame cert-frame" style="width: 200px; flex: 1 1 200px;">
                    <div class="frame-border" style="height: 100%;"><div class="frame-inner" style="height: 100%; display: flex; flex-direction: column; padding: 24px; align-items:center; text-align:center;">
                      <div class="ach-medal" style="margin-bottom:12px; font-size: 40px;">C</div><h4 style="margin:0; font-size: 20px;">C</h4>
                    </div></div>
                  </div>
                </div>
              </div>

              <!-- Frontend Details -->
              <div id="skill-detail-frontend" class="skill-detail-view" style="display:none; width:100%; flex-direction:column; align-items:center; gap:24px;">
                <div style="width:100%; max-width:800px; display:flex; justify-content:flex-start; margin-bottom: 16px;">
                  <button class="btn-outline-sm" onclick="hideSkillDetail()">← Back</button>
                </div>
                <h3 style="font-family:var(--font-display); color:var(--gold); margin-bottom:16px;">FRONTEND</h3>
                <div class="ach-wall-grid" style="display:flex; justify-content:center; gap:24px; flex-wrap:wrap; width:100%; max-width:800px;">
                  <div class="ach-frame cert-frame" style="width: 180px; flex: 1 1 180px;">
                    <div class="frame-border" style="height: 100%;"><div class="frame-inner" style="height: 100%; display: flex; flex-direction: column; padding: 24px; align-items:center; text-align:center;">
                      <div class="ach-medal" style="margin-bottom:12px; font-size: 40px;">🌐</div><h4 style="margin:0; font-size: 20px;">HTML</h4>
                    </div></div>
                  </div>
                  <div class="ach-frame cert-frame" style="width: 180px; flex: 1 1 180px;">
                    <div class="frame-border" style="height: 100%;"><div class="frame-inner" style="height: 100%; display: flex; flex-direction: column; padding: 24px; align-items:center; text-align:center;">
                      <div class="ach-medal" style="margin-bottom:12px; font-size: 40px;">🎨</div><h4 style="margin:0; font-size: 20px;">CSS</h4>
                    </div></div>
                  </div>
                  <div class="ach-frame cert-frame" style="width: 180px; flex: 1 1 180px;">
                    <div class="frame-border" style="height: 100%;"><div class="frame-inner" style="height: 100%; display: flex; flex-direction: column; padding: 24px; align-items:center; text-align:center;">
                      <div class="ach-medal" style="margin-bottom:12px; font-size: 40px;">⚡</div><h4 style="margin:0; font-size: 20px;">JavaScript</h4>
                    </div></div>
                  </div>
                  <div class="ach-frame cert-frame" style="width: 180px; flex: 1 1 180px;">
                    <div class="frame-border" style="height: 100%;"><div class="frame-inner" style="height: 100%; display: flex; flex-direction: column; padding: 24px; align-items:center; text-align:center;">
                      <div class="ach-medal" style="margin-bottom:12px; font-size: 40px;">⚛️</div><h4 style="margin:0; font-size: 20px;">React.js</h4>
                    </div></div>
                  </div>
                </div>
              </div>

              <!-- Database Details -->
              <div id="skill-detail-database" class="skill-detail-view" style="display:none; width:100%; flex-direction:column; align-items:center; gap:24px;">
                <div style="width:100%; max-width:800px; display:flex; justify-content:flex-start; margin-bottom: 16px;">
                  <button class="btn-outline-sm" onclick="hideSkillDetail()">← Back</button>
                </div>
                <h3 style="font-family:var(--font-display); color:var(--gold); margin-bottom:16px;">DATABASE</h3>
                <div class="ach-wall-grid" style="display:flex; justify-content:center; gap:24px; flex-wrap:wrap; width:100%; max-width:800px;">
                  <div class="ach-frame cert-frame" style="width: 200px; flex: 1 1 200px;">
                    <div class="frame-border" style="height: 100%;"><div class="frame-inner" style="height: 100%; display: flex; flex-direction: column; padding: 24px; align-items:center; text-align:center;">
                      <div class="ach-medal" style="margin-bottom:12px; font-size: 40px;">🍃</div><h4 style="margin:0; font-size: 20px;">MongoDB</h4>
                    </div></div>
                  </div>
                  <div class="ach-frame cert-frame" style="width: 200px; flex: 1 1 200px;">
                    <div class="frame-border" style="height: 100%;"><div class="frame-inner" style="height: 100%; display: flex; flex-direction: column; padding: 24px; align-items:center; text-align:center;">
                      <div class="ach-medal" style="margin-bottom:12px; font-size: 40px;">🗄️</div><h4 style="margin:0; font-size: 20px;">SQL</h4>
                    </div></div>
                  </div>
                </div>
              </div>

              <!-- Tools Details -->
              <div id="skill-detail-tools" class="skill-detail-view" style="display:none; width:100%; flex-direction:column; align-items:center; gap:24px;">
                <div style="width:100%; max-width:800px; display:flex; justify-content:flex-start; margin-bottom: 16px;">
                  <button class="btn-outline-sm" onclick="hideSkillDetail()">← Back</button>
                </div>
                <h3 style="font-family:var(--font-display); color:var(--gold); margin-bottom:16px;">TOOLS</h3>
                <div class="ach-wall-grid" style="display:flex; justify-content:center; gap:24px; flex-wrap:wrap; width:100%; max-width:800px;">
                  <div class="ach-frame cert-frame" style="width: 200px; flex: 1 1 200px;">
                    <div class="frame-border" style="height: 100%;"><div class="frame-inner" style="height: 100%; display: flex; flex-direction: column; padding: 24px; align-items:center; text-align:center;">
                      <div class="ach-medal" style="margin-bottom:12px; font-size: 40px;">🔧</div><h4 style="margin:0; font-size: 20px;">Git</h4>
                    </div></div>
                  </div>
                  <div class="ach-frame cert-frame" style="width: 200px; flex: 1 1 200px;">
                    <div class="frame-border" style="height: 100%;"><div class="frame-inner" style="height: 100%; display: flex; flex-direction: column; padding: 24px; align-items:center; text-align:center;">
                      <div class="ach-medal" style="margin-bottom:12px; font-size: 40px;">🐙</div><h4 style="margin:0; font-size: 20px;">GitHub</h4>
                    </div></div>
                  </div>
                  <div class="ach-frame cert-frame" style="width: 200px; flex: 1 1 200px;">
                    <div class="frame-border" style="height: 100%;"><div class="frame-inner" style="height: 100%; display: flex; flex-direction: column; padding: 24px; align-items:center; text-align:center;">
                      <div class="ach-medal" style="margin-bottom:12px; font-size: 40px;">💻</div><h4 style="margin:0; font-size: 20px;">VS Code</h4>
                    </div></div>
                  </div>
                </div>
              </div>

              <!-- Softskills Details -->
              <div id="skill-detail-softskills" class="skill-detail-view" style="display:none; width:100%; flex-direction:column; align-items:center; gap:24px;">
                <div style="width:100%; max-width:800px; display:flex; justify-content:flex-start; margin-bottom: 16px;">
                  <button class="btn-outline-sm" onclick="hideSkillDetail()">← Back</button>
                </div>
                <h3 style="font-family:var(--font-display); color:var(--gold); margin-bottom:16px;">SOFTSKILLS</h3>
                <div class="ach-wall-grid" style="display:flex; justify-content:center; gap:24px; flex-wrap:wrap; width:100%; max-width:800px;">
                  <div class="ach-frame cert-frame" style="width: 200px; flex: 1 1 200px;">
                    <div class="frame-border" style="height: 100%;"><div class="frame-inner" style="height: 100%; display: flex; flex-direction: column; padding: 24px; align-items:center; text-align:center;">
                      <div class="ach-medal" style="margin-bottom:12px; font-size: 40px;">🧩</div><h4 style="margin:0; font-size: 20px;">Problem Solving</h4>
                    </div></div>
                  </div>
                  <div class="ach-frame cert-frame" style="width: 200px; flex: 1 1 200px;">
                    <div class="frame-border" style="height: 100%;"><div class="frame-inner" style="height: 100%; display: flex; flex-direction: column; padding: 24px; align-items:center; text-align:center;">
                      <div class="ach-medal" style="margin-bottom:12px; font-size: 40px;">🤝</div><h4 style="margin:0; font-size: 20px;">Teamwork</h4>
                    </div></div>
                  </div>
                  <div class="ach-frame cert-frame" style="width: 200px; flex: 1 1 200px;">
                    <div class="frame-border" style="height: 100%;"><div class="frame-inner" style="height: 100%; display: flex; flex-direction: column; padding: 24px; align-items:center; text-align:center;">
                      <div class="ach-medal" style="margin-bottom:12px; font-size: 40px;">⚡</div><h4 style="margin:0; font-size: 20px;">Quick Learner</h4>
                    </div></div>
                  </div>
                  <div class="ach-frame cert-frame" style="width: 200px; flex: 1 1 200px;">
                    <div class="frame-border" style="height: 100%;"><div class="frame-inner" style="height: 100%; display: flex; flex-direction: column; padding: 24px; align-items:center; text-align:center;">
                      <div class="ach-medal" style="margin-bottom:12px; font-size: 40px;">💬</div><h4 style="margin:0; font-size: 20px;">Communication</h4>
                    </div></div>
                  </div>
                </div>
              </div>
`;

// Replace the accordion
html = html.replace(/<div class="skills-accordion"[\s\S]*?<\/div>\n            <\/div>/, newSkillsHTML + '\n            </div>');

fs.writeFileSync(htmlPath, html);

let js = fs.readFileSync('script.js', 'utf8');
if (!js.includes('window.showSkillDetail')) {
  js += `
// ─── SKILLS INTERACTIVITY ───
window.showSkillDetail = function(category) {
  const titleFrame = document.querySelector('.wall-2 .wall-title-frame');
  if(titleFrame) titleFrame.style.display = 'none';
  document.getElementById('skills-main-view').style.display = 'none';
  const views = document.querySelectorAll('.skill-detail-view');
  views.forEach(v => v.style.display = 'none');
  const activeView = document.getElementById('skill-detail-' + category);
  if(activeView) activeView.style.display = 'flex';
};

window.hideSkillDetail = function() {
  const titleFrame = document.querySelector('.wall-2 .wall-title-frame');
  if(titleFrame) titleFrame.style.display = 'flex';
  document.getElementById('skills-main-view').style.display = 'flex';
  const views = document.querySelectorAll('.skill-detail-view');
  views.forEach(v => v.style.display = 'none');
};
`;
  fs.writeFileSync('script.js', js);
}
console.log('Success');
