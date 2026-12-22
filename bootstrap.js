// Unpacks the newest app bundle (*.b64) and starts FLUENTIX.
const { execSync } = require('child_process');
const fs = require('fs');
if (!fs.existsSync('server.js')) {
  const bundles = fs.readdirSync('.').filter((f) => /\.b64$/i.test(f) && !/^backup/i.test(f)).sort();
  const pick = bundles[bundles.length - 1];
  const b64 = fs.readFileSync(pick, 'utf8').replace(/\s+/g, '');
  fs.writeFileSync('app.tgz', Buffer.from(b64, 'base64'));
  execSync('tar xzf app.tgz', { stdio: 'inherit' });
}
require('./server.js');
