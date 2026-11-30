// Unpacks the app bundle (app.b64 + app2.b64 + app3.b64 ... joined in order) and starts FLUENTIX.
const { execSync } = require('child_process');
const fs = require('fs');
if (!fs.existsSync('server.js')) {
  let b64 = '';
  for (const f of ['app.b64', 'app2.b64', 'app3.b64', 'app4.b64']) if (fs.existsSync(f)) b64 += fs.readFileSync(f, 'utf8').trim();
  fs.writeFileSync('app.tgz', Buffer.from(b64, 'base64'));
  execSync('tar xzf app.tgz', { stdio: 'inherit' });
}
require('./server.js');
