const { spawn } = require('child_process');
const http = require('http');

console.log('Starting Pathology Research Workbench in development mode...');

// Start Vite dev server
const vite = spawn('npx', ['vite'], {
  shell: true,
  stdio: 'inherit'
});

// Poll the local Vite server port until it's active
function checkServer() {
  http.get('http://localhost:5173', (res) => {
    console.log('Vite dev server is ready! Spawning Electron...');
    spawnElectron();
  }).on('error', () => {
    setTimeout(checkServer, 250);
  });
}

function spawnElectron() {
  const electron = spawn('npx', ['electron', '.'], {
    shell: true,
    stdio: 'inherit',
    env: { ...process.env, NODE_ENV: 'development' }
  });

  electron.on('close', () => {
    console.log('Electron client closed. Shutting down Vite server...');
    vite.kill();
    process.exit(0);
  });
}

// Start checking server readiness
checkServer();
