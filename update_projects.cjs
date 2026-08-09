const fs = require('fs');

const htmlPath = 'index.html';
let html = fs.readFileSync(htmlPath, 'utf8');

const newProjectsHTML = `
              <!-- Main Projects View -->
              <div id="projects-main-view" style="width:100%; display:flex; flex-direction:column; align-items:center; gap:32px;">
                <div class="wall-title-frame">
                  <h2>PROJECTS</h2>
                </div>
                <div class="ach-wall-grid" style="display:flex; justify-content:center; gap:24px; flex-wrap:wrap; max-width: 1000px; margin: 0 auto;">
                  
                  <div class="ach-frame cert-frame" style="width: 380px; flex: 1 1 380px; cursor:pointer;" onclick="showProjectDetail('hospital')">
                    <div class="frame-border" style="height: 100%;"><div class="frame-inner" style="height: 100%; display: flex; flex-direction: column; padding: 32px; transition: background 0.3s;" onmouseover="this.style.background='rgba(184,148,62,0.1)'" onmouseout="this.style.background='transparent'">
                      <span class="proj-num" style="font-family: var(--font-tech); color: var(--gold); font-size: 16px; letter-spacing: 2px;">01</span>
                      <h3 style="margin: 12px 0 8px 0; font-size: 24px;">Hospital Management & Prediction System</h3>
                      <p class="proj-tech" style="font-size: 12px; color: var(--text2); margin-bottom: 16px;">JAVA • MYSQL • HTML • CSS • JS</p>
                      <p style="font-size: 15px; margin-bottom: 24px; color: var(--text2); line-height: 1.6;">Centralized hospital operations to reduce manual record management, appointment delays, and inefficient resource allocation.</p>
                      <div style="margin-top: auto; color: var(--gold); font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Click to view details →</div>
                    </div></div>
                  </div>

                </div>
              </div>

              <!-- Hospital Project Detail View -->
              <div id="project-detail-hospital" class="project-detail-view" style="display:none; width:100%; flex-direction:column; align-items:center; gap:24px;">
                <div style="width:100%; max-width:800px; display:flex; justify-content:flex-start; margin-bottom: 8px;">
                  <button class="btn-gold" style="font-size: 14px; padding: 12px 32px;" onclick="hideProjectDetail()">← Back</button>
                </div>
                <div class="frame-border" style="width: 100%; max-width: 800px; background: rgba(255,255,255,0.85); box-shadow: 0 8px 30px rgba(0,0,0,0.1);">
                  <div class="frame-inner" style="padding: 40px; display: flex; flex-direction: column; gap: 24px;">
                    <h2 style="font-size: 28px; color: var(--gold-dark); margin: 0;">Hospital Management & Prediction System</h2>
                    
                    <div>
                      <h4 style="color: var(--gold); font-family: var(--font-tech); text-transform: uppercase; letter-spacing: 2px; font-size: 12px; margin-bottom: 8px;">Tech Stack</h4>
                      <p style="margin: 0; font-size: 15px;">Java, MySQL, HTML, CSS, JavaScript</p>
                    </div>

                    <div>
                      <h4 style="color: var(--gold); font-family: var(--font-tech); text-transform: uppercase; letter-spacing: 2px; font-size: 12px; margin-bottom: 8px;">Problem Statement</h4>
                      <p style="margin: 0; font-size: 15px; line-height: 1.6;">Centralized hospital operations to reduce manual record management, appointment delays, and inefficient resource allocation.</p>
                    </div>

                    <div>
                      <h4 style="color: var(--gold); font-family: var(--font-tech); text-transform: uppercase; letter-spacing: 2px; font-size: 12px; margin-bottom: 8px;">Features</h4>
                      <p style="margin: 0; font-size: 15px; line-height: 1.6;">Patient & doctor management, appointment scheduling, medical records, admission tracking, resource management, and patient admission prediction.</p>
                    </div>

                    <div>
                      <h4 style="color: var(--gold); font-family: var(--font-tech); text-transform: uppercase; letter-spacing: 2px; font-size: 12px; margin-bottom: 8px;">Architecture</h4>
                      <p style="margin: 0; font-size: 15px; line-height: 1.6;">Web-based application with Java backend and MySQL database for managing hospital data and prediction records.</p>
                    </div>

                    <div>
                      <h4 style="color: var(--gold); font-family: var(--font-tech); text-transform: uppercase; letter-spacing: 2px; font-size: 12px; margin-bottom: 8px;">Challenges</h4>
                      <p style="margin: 0; font-size: 15px; line-height: 1.6;">Maintaining data consistency, designing an efficient relational database, and analyzing historical data for predictions.</p>
                    </div>

                    <div>
                      <h4 style="color: var(--gold); font-family: var(--font-tech); text-transform: uppercase; letter-spacing: 2px; font-size: 12px; margin-bottom: 8px;">What I Learned</h4>
                      <p style="margin: 0; font-size: 15px; line-height: 1.6;">Database design, Java backend development, CRUD operations, data analysis, and prediction-based system development.</p>
                    </div>

                    <div>
                      <h4 style="color: var(--gold); font-family: var(--font-tech); text-transform: uppercase; letter-spacing: 2px; font-size: 12px; margin-bottom: 8px;">Future Improvements</h4>
                      <p style="margin: 0; font-size: 15px; line-height: 1.6;">AI-based disease prediction, real-time bed tracking, online consultation, and automated notifications.</p>
                    </div>
                  </div>
                </div>
              </div>
`;

// Replace the projects frames inside wall-3
html = html.replace(/<div class="wall-frames projects-frames">[\s\S]*?<\/div>\n          <\/div>\n        <\/div>\n<!-- ══ WALL 4: ACHIEVEMENTS ══ -->/, '<div class="wall-frames projects-frames" style="padding-top: 40px;">\n' + newProjectsHTML + '\n            </div>\n          </div>\n        </div>\n<!-- ══ WALL 4: ACHIEVEMENTS ══ -->');

fs.writeFileSync(htmlPath, html);

let js = fs.readFileSync('script.js', 'utf8');
if (!js.includes('window.showProjectDetail')) {
  js += `
// ─── PROJECTS INTERACTIVITY ───
window.showProjectDetail = function(projectId) {
  document.getElementById('projects-main-view').style.display = 'none';
  const views = document.querySelectorAll('.project-detail-view');
  views.forEach(v => v.style.display = 'none');
  const activeView = document.getElementById('project-detail-' + projectId);
  if(activeView) activeView.style.display = 'flex';
};

window.hideProjectDetail = function() {
  document.getElementById('projects-main-view').style.display = 'flex';
  const views = document.querySelectorAll('.project-detail-view');
  views.forEach(v => v.style.display = 'none');
};
`;
  fs.writeFileSync('script.js', js);
}
console.log('Success');
