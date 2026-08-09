const fs = require('fs');

const htmlPath = 'index.html';
let html = fs.readFileSync(htmlPath, 'utf8');

const replacements = [
  {
    find: /<div class="ach-frame gold-frame">\s*<div class="frame-border"><div class="frame-inner">\s*<div class="ach-medal">🥇<\/div>\s*<h4>1st Place — Coding Manic<\/h4>/g,
    replace: `<div class="ach-frame gold-frame" onclick="window.open('https://www.linkedin.com/posts/vengatesh-perumal-s-ba8027330_champions-coding-problemsolving-activity-7436362227323912192-nMF1', '_blank')" style="cursor: pointer;">
                  <div class="frame-border"><div class="frame-inner">
                    <div class="ach-medal">🥇</div>
                    <h4>1st Place — Coding Manic</h4>`
  },
  {
    find: /<div class="ach-frame silver-frame">\s*<div class="frame-border"><div class="frame-inner">\s*<div class="ach-medal">🥈<\/div>\s*<h4>2nd Place — Code Combat<\/h4>/g,
    replace: `<div class="ach-frame silver-frame" onclick="window.open('https://www.linkedin.com/posts/vengatesh-perumal-s-ba8027330_mescia2k26-technicalsymposium-codingcompetition-activity-7441476831976783872-yZyw', '_blank')" style="cursor: pointer;">
                  <div class="frame-border"><div class="frame-inner">
                    <div class="ach-medal">🥈</div>
                    <h4>2nd Place — Code Combat</h4>`
  },
  {
    find: /<div class="ach-frame bronze-frame">\s*<div class="frame-border"><div class="frame-inner">\s*<div class="ach-medal">🥉<\/div>\s*<h4>3rd Place — Tech Clash<\/h4>/g,
    replace: `<div class="ach-frame bronze-frame" onclick="window.open('https://www.linkedin.com/posts/vengatesh-perumal-s-ba8027330_mescia2k26-technicalsymposium-codingcompetition-activity-7441476831976783872-yZyw', '_blank')" style="cursor: pointer;">
                  <div class="frame-border"><div class="frame-inner">
                    <div class="ach-medal">🥉</div>
                    <h4>3rd Place — Tech Clash</h4>`
  },
  {
    find: /<div class="ach-frame gold-frame">\s*<div class="frame-border"><div class="frame-inner">\s*<div class="ach-medal">🥇<\/div>\s*<h4>1st Place — Checkmate Coders<\/h4>/g,
    replace: `<div class="ach-frame gold-frame" onclick="window.open('https://www.linkedin.com/posts/vengatesh-perumal-s-ba8027330_cseutsav26-checkmatecoders-unoreverse-activity-7461407616846573568-Id3e', '_blank')" style="cursor: pointer;">
                  <div class="frame-border"><div class="frame-inner">
                    <div class="ach-medal">🥇</div>
                    <h4>1st Place — Checkmate Coders</h4>`
  },
  {
    find: /<div class="ach-frame silver-frame">\s*<div class="frame-border"><div class="frame-inner">\s*<div class="ach-medal">🥈<\/div>\s*<h4>2nd Place — Logic Building<\/h4>/g,
    replace: `<div class="ach-frame silver-frame" onclick="window.open('https://www.linkedin.com/posts/vengatesh-perumal-s-ba8027330_achievement-logicbuilding-coding-activity-7491113128189960192-INzU', '_blank')" style="cursor: pointer;">
                  <div class="frame-border"><div class="frame-inner">
                    <div class="ach-medal">🥈</div>
                    <h4>2nd Place — Logic Building</h4>`
  }
];

replacements.forEach(r => {
  html = html.replace(r.find, r.replace);
});

fs.writeFileSync(htmlPath, html);
console.log('Success');
