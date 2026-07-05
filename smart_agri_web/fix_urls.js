const fs = require('fs');
const path = require('path');
const dir = './src/components';

const oldUrl = 'https://3ed2e90bf791ae.lhr.life';
const newUrl = 'https://213bd0b3ddb843.lhr.life';

fs.readdirSync(dir).filter(f => f.endsWith('.jsx')).forEach(file => {
  const p = path.join(dir, file);
  let content = fs.readFileSync(p, 'utf8');
  if (content.includes(oldUrl)) {
    content = content.replace(new RegExp(oldUrl, 'g'), newUrl);
    fs.writeFileSync(p, content, 'utf8');
    console.log(`Updated ${file}`);
  }
});
