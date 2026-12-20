// Unpacks the app bundle (app.b64) and starts FLUENTIX.
const { execSync } = require('child_process');
const fs = require('fs');
if (!fs.existsSync('server.js')) {
  const b64 = fs.readFileSync('app.b64', 'utf8').replace(/\s+/g, '');
  fs.writeFileSync('app.tgz', Buffer.from(b64, 'base64'));
  execSync('tar xzf app.tgz', { stdio: 'inherit' });
}
require('./server.js');
