// Unpacks the app bundle and starts FLUENTIX.
const { execSync } = require('child_process');
const fs = require('fs');
if (!fs.existsSync('server.js')) {
  fs.writeFileSync('app.tgz', Buffer.from(fs.readFileSync('app.b64', 'utf8').trim(), 'base64'));
  execSync('tar xzf app.tgz', { stdio: 'inherit' });
}
require('./server.js');
