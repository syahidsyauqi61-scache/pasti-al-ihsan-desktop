
const { app, BrowserWindow, shell, ipcMain } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');

const WEBSITE_URL = 'https://pasti-al-ihsan-inventory-1bps.vercel.app/';

let mainWindow;
let updateWindow;

autoUpdater.autoDownload = false;
autoUpdater.autoInstallOnAppQuit = true;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 850,
    minWidth: 900,
    minHeight: 650,
    title: 'PASTI AL-IHSAN',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.loadURL(WEBSITE_URL);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(WEBSITE_URL)) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function sendUpdateStatus(data) {
  if (updateWindow && !updateWindow.isDestroyed()) {
    updateWindow.webContents.send('update-status', data);
  }
}

function createUpdateWindow(initialStatus) {
  if (updateWindow && !updateWindow.isDestroyed()) {
    updateWindow.show();
    sendUpdateStatus(initialStatus);
    return;
  }

  updateWindow = new BrowserWindow({
    width: 440,
    height: 330,
    resizable: false,
    minimizable: false,
    maximizable: false,
    title: 'Kemas Kini PASTI AL-IHSAN',
    autoHideMenuBar: true,
    parent: mainWindow || undefined,
    modal: Boolean(mainWindow),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  updateWindow.loadFile(path.join(__dirname, 'update.html'));

  updateWindow.webContents.once('did-finish-load', () => {
    sendUpdateStatus(initialStatus);
  });

  updateWindow.on('closed', () => {
    updateWindow = null;
  });
}

// Semakan kemas kini
function setupAutoUpdater() {
  auautoUpdater.on('checking-for-update', () => {
  console.log('Sedang menyemak kemas kini...');
});

  autoUpdater.on('update-available', (info) => {
    createUpdateWindow({
      status: 'available',
      version: info.version,
      message: `Versi ${info.version} tersedia.`
    });
  });

  autoUpdater.on('update-not-available', () => {
    sendUpdateStatus({
      status: 'not-available',
      message: 'Aplikasi anda sudah menggunakan versi terkini.'
    });
  });

  autoUpdater.on('download-progress', (progress) => {
    sendUpdateStatus({
      status: 'downloading',
      percent: Math.round(progress.percent),
      transferred: progress.transferred,
      total: progress.total,
      message: 'Sedang memuat turun kemas kini...'
    });
  });

  autoUpdater.on('update-downloaded', (info) => {
    sendUpdateStatus({
      status: 'downloaded',
      version: info.version,
      message: 'Kemas kini berjaya dimuat turun.'
    });
  });

  autoUpdater.on('error', (error) => {
    sendUpdateStatus({
      status: 'error',
      message: error.message || 'Kemas kini gagal. Sila cuba lagi.'
    });
  });
}

// Arahan daripada paparan kemas kini
ipcMain.handle('download-update', async () => {
  try {
    await autoUpdater.downloadUpdate();
    return { success: true };
  } catch (error) {
    return { success: false, message: error.message };
  }
});

ipcMain.handle('install-update', () => {
  autoUpdater.quitAndInstall();
});

ipcMain.handle('check-for-updates', async () => {
  try {
    await autoUpdater.checkForUpdates();
    return { success: true };
  } catch (error) {
    return { success: false, message: error.message };
  }
});

ipcMain.handle('retry-connection', () => {
  if (mainWindow) {
    mainWindow.loadURL(WEBSITE_URL);
  }
});

app.whenReady().then(() => {
  createWindow();
  setupAutoUpdater();

  // Semak kemas kini selepas aplikasi dibuka
  if (app.isPackaged) {
    setTimeout(() => {
      autoUpdater.checkForUpdates().catch((error) => {
        console.error('Update check failed:', error);
      });
    }, 5000);
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
