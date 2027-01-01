const { app, BrowserWindow, Menu, shell, dialog } = require('electron');
const path = require('path');
const http = require('http');
const fs = require('fs');

let mainWindow = null;
let serverInstance = null;
const isDev = process.env.NODE_ENV !== 'production' && !app.isPackaged;
const PORT = process.env.PORT || 3000;

function setupUserData() {
  try {
    const userDataPath = app.getPath('userData');
    if (!fs.existsSync(userDataPath)) {
      fs.mkdirSync(userDataPath, { recursive: true });
    }
    const dbPath = path.join(userDataPath, 'dev.db');
    const possibleBundledDbs = [
      path.join(__dirname, '..', 'prisma', 'dev.db'),
      process.resourcesPath ? path.join(process.resourcesPath, 'dev.db') : null,
      path.resolve(process.cwd(), 'prisma', 'dev.db'),
    ].filter(Boolean);

    if (!fs.existsSync(dbPath)) {
      for (const bundledDb of possibleBundledDbs) {
        if (fs.existsSync(bundledDb)) {
          fs.copyFileSync(bundledDb, dbPath);
          console.log(`Copied seed database to ${dbPath}`);
          break;
        }
      }
    }
    const normalizedDbUri = `file:${dbPath.replace(/\\/g, '/')}`;
    process.env.DATABASE_URL = normalizedDbUri;
  } catch (err) {
    console.error('Error initializing user database:', err);
  }
}

function checkServerRunning(url) {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      res.resume();
      resolve(res.statusCode === 200 || res.statusCode === 304);
    });
    req.on('error', () => {
      resolve(false);
    });
    req.setTimeout(8000, () => {
      req.destroy();
      resolve(false);
    });
  });
}

function waitForServer(url, timeoutMs = 60000) {
  const startTime = Date.now();
  return new Promise((resolve, reject) => {
    const check = () => {
      checkServerRunning(url).then((running) => {
        if (running) {
          resolve(true);
        } else if (Date.now() - startTime > timeoutMs) {
          reject(new Error('Timeout waiting for server at ' + url));
        } else {
          setTimeout(check, 800);
        }
      });
    };
    check();
  });
}

async function startEmbeddedServer() {
  const appDir = path.join(__dirname, '..');
  const next = require('next');
  const nextApp = next({ dev: isDev, dir: appDir, hostname: 'localhost', port: PORT });
  const handle = nextApp.getRequestHandler();

  await nextApp.prepare();

  return new Promise((resolve, reject) => {
    serverInstance = http.createServer(async (req, res) => {
      try {
        await handle(req, res);
      } catch (err) {
        console.error('Next.js Request Error:', err);
        if (!res.headersSent) {
          res.statusCode = 500;
          res.setHeader('content-type', 'text/html; charset=utf-8');
          res.end(`<html><body style="background:#020617;color:#f8fafc;font-family:sans-serif;padding:40px;"><h2>Textile Manager Server Error</h2><p style="color:#ef4444;">${err && err.message ? err.message : String(err)}</p><pre style="background:#0f172a;padding:16px;border-radius:8px;overflow:auto;">${err && err.stack ? err.stack : ''}</pre></body></html>`);
        }
      }
    });

    serverInstance.listen(PORT, 'localhost', (err) => {
      if (err) return reject(err);
      console.log(`Textile Manager server ready on http://localhost:${PORT}`);
      resolve(PORT);
    });
  });
}

async function createWindow() {
  setupUserData();
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1200,
    minHeight: 720,
    backgroundColor: '#020617',
    title: 'Textile Manager Pro',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      spellcheck: false,
    },
    show: false,
  });

  const appUrl = `http://localhost:${PORT}/`;

  try {
    const isRunning = await checkServerRunning(appUrl);
    if (!isRunning) {
      console.log('No existing server detected. Starting embedded server...');
      await startEmbeddedServer();
    }
    await waitForServer(appUrl);
    await new Promise((r) => setTimeout(r, 600));
    mainWindow.loadURL(appUrl);
  } catch (err) {
    console.error('Error starting server / loading URL:', err);
    dialog.showErrorBox(
      'Startup Error',
      'Failed to start embedded server:\n' + (err && err.message ? err.message : String(err))
    );
    mainWindow.loadURL(appUrl);
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.maximize();
    mainWindow.show();
  });

  // Auto-recover from any initial Next.js server warm-up 500 (capped to prevent infinite loops)
  let warmUpReloads = 0;
  mainWindow.webContents.on('did-finish-load', () => {
    mainWindow.webContents.executeJavaScript('document.body ? document.body.innerText : ""').then((text) => {
      if (text && text.trim() === 'Internal Server Error' && warmUpReloads < 2) {
        warmUpReloads += 1;
        console.log(`Detected temporary 500 during warm-up, auto-reloading (${warmUpReloads}/2)...`);
        setTimeout(() => {
          if (mainWindow) mainWindow.reload();
        }, 1500);
      }
    }).catch(() => {});
  });

  mainWindow.webContents.on('did-fail-load', () => {
    setTimeout(() => {
      if (mainWindow) mainWindow.loadURL(appUrl);
    }, 1500);
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  setupMenu();
}

function setupMenu() {
  const template = [
    {
      label: 'File',
      submenu: [
        {
          label: 'Reload Report',
          accelerator: 'CmdOrCtrl+R',
          click: () => mainWindow && mainWindow.reload(),
        },
        { type: 'separator' },
        { role: 'quit', label: 'Exit' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'resetZoom', label: 'Actual Size' },
        { role: 'zoomIn', label: 'Zoom In' },
        { role: 'zoomOut', label: 'Zoom Out' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: 'Toggle Full Screen' },
        ...(isDev ? [{ role: 'toggleDevTools', label: 'Toggle Developer Tools' }] : []),
      ],
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'About Textile Manager Pro',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'Textile Manager Pro',
              message: 'Textile Manager Pro v2.4\nEnterprise Weaving & Wages Management System',
              detail: 'Tailored for textile factories, loom monitoring, employee averages, and Excel sync.\n\nAll rights reserved.',
            });
          },
        },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  dialog.showErrorBox('Textile Manager Pro Error', (err && (err.stack || err.message)) || String(err));
});

const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(createWindow);

  app.on('before-quit', () => {
    if (serverInstance) {
      serverInstance.close();
      serverInstance = null;
    }
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });

  app.on('activate', () => {
    if (mainWindow === null) {
      createWindow();
    }
  });
}
