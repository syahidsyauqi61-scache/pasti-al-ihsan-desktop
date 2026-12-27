
const { app, BrowserWindow, shell, ipcMain } = require('electron');
const path = require('path');

const WEBSITE_URL = 'https://pasti-al-ihsan-inventory-1bps.vercel.app/';
let mainWindow;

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
}

ipcMain.handle('retry-connection', () => {
  if (mainWindow) mainWindow.loadURL(WEBSITE_URL);
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
