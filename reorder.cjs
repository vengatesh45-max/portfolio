// script.js
const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Update Navigation
html = html.replace(
  /<div class="wall-nav" id="wall-nav">[\s\S]*?<\/div>/,
  `<div class="wall-nav" id="wall-nav">
      <button class="wn-btn active" data-wall="0">About Me</button>
      <button class="wn-btn" data-wall="1">Skills</button>
      <button class="wn-btn" data-wall="2">Projects</button>
      <button class="wn-btn" data-wall="3">Achievements</button>
      <button class="wn-btn" data-wall="4">Certificates</button>
      <button class="wn-btn" data-wall="5">Contact</button>
    </div>`
);

// We'll replace the entire room-cube content
const oldRoomCubeRegex = /<div class="room-cube" id="room-cube">([\s\S]*?)<\/div><!-- \/room-cube -->/;
const match = html.match(oldRoomCubeRegex);

if (match) {
  // Extract walls using regex
  const getWall = (index) => {
    const wallRegex = new RegExp(`<!-- ══ WALL ${index}[\\s\\S]*?<\\/div>\\s*<\\/div>\\s*<\\/div>\\s*<\\/div>`, 'g');
    return match[1].match(wallRegex)[0];
  };

  const wallAbout = getWall(0);
  const wallProjects = getWall(1).replace('wall-1', 'wall-2').replace('WALL 1: PROJECTS', 'WALL 2: PROJECTS');
  const wallSkills = getWall(2).replace('wall-2', 'wall-1').replace('WALL 2: SKILLS', 'WALL 1: SKILLS');
  
  let wallAchievements = getWall(3);
  // Extract certs from achievements
  const certsHTML = `
                <div class="ach-frame cert-frame">
                  <div class="frame-border"><div class="frame-inner">
                    <div class="ach-medal">📜</div>
                    <h4>DBMS — NPTEL</h4>
                    <p class="ach-ev">Online | 2026</p>
                  </div></div>
                </div>
                <div class="ach-frame cert-frame">
                  <div class="frame-border"><div class="frame-inner">
                    <div class="ach-medal">📜</div>
                    <h4>Intro to MongoDB</h4>
                    <p class="ach-ev">MongoDB University | 2026</p>
                  </div></div>
                </div>`;
  
  wallAchievements = wallAchievements.replace(certsHTML, '');

  const wallCertificates = `
        <!-- ══ WALL 4: CERTIFICATES ══ -->
        <div class="wall wall-4">
          <div class="wall-surface">
            <div class="wall-texture"></div>
            <div class="wall-frames achievements-frames">
              <div class="wall-title-frame">
                <h2>CERTIFICATES</h2>
              </div>
              <div class="ach-wall-grid">
                <div class="ach-frame cert-frame">
                  <div class="frame-border"><div class="frame-inner">
                    <div class="ach-medal">📜</div>
                    <h4>DBMS — NPTEL</h4>
                    <p class="ach-ev">Online | 2026</p>
                  </div></div>
                </div>
                <div class="ach-frame cert-frame">
                  <div class="frame-border"><div class="frame-inner">
                    <div class="ach-medal">📜</div>
                    <h4>Intro to MongoDB</h4>
                    <p class="ach-ev">MongoDB University | 2026</p>
                  </div></div>
                </div>
              </div>
            </div>
          </div>
        </div>`;

  const wallContact = getWall(4).replace('wall-4', 'wall-5').replace('WALL 4: CONTACT', 'WALL 5: CONTACT');

  const newRoomCube = `\n${wallAbout}\n${wallSkills}\n${wallProjects}\n${wallAchievements}\n${wallCertificates}\n${wallContact}\n      `;
  
  html = html.replace(match[1], newRoomCube);
  fs.writeFileSync('index.html', html);
  console.log('index.html updated successfully');
}
