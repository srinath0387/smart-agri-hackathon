const fs = require('fs');
const path = require('path');
const dir = './src/components';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.jsx'));

files.forEach(file => {
  const content = fs.readFileSync(path.join(dir, file), 'utf8');
  
  // Find all used components (Capitalized tags)
  const usedMatches = content.match(/<([A-Z][a-zA-Z]*)/g) || [];
  const usedComponents = [...new Set(usedMatches.map(m => m.slice(1)))];
  
  // Find imported lucide-react icons
  const lucideMatch = content.match(/import\s+{([^}]+)}\s+from\s+['"]lucide-react['"]/);
  const lucideImports = lucideMatch 
    ? lucideMatch[1].split(',').map(s => s.trim()) 
    : [];

  usedComponents.forEach(comp => {
    // We only care if it's a known lucide icon being used
    const commonIcons = ['Activity', 'AlertTriangle', 'ArrowLeft', 'Camera', 'CheckCircle', 'Cloud', 'CloudLightning', 'CloudRain', 'CloudSun', 'Droplet', 'FlaskConical', 'Globe', 'Leaf', 'LogOut', 'Map', 'MapPin', 'MessageSquare', 'Mic', 'Send', 'Sprout', 'Sun', 'Target', 'Thermometer', 'UploadCloud'];
    if (commonIcons.includes(comp) && !lucideImports.includes(comp)) {
      console.log(`Missing import: ${comp} in ${file}`);
    }
  });
});
