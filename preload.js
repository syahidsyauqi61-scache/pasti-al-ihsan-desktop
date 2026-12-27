
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  retryConnection: () => ipcRenderer.invoke('retry-connection'),

  checkForUpdates: () => ipcRenderer.invoke('check-for-updates'),

  downloadUpdate: () => ipcRenderer.invoke('download-update'),

  installUpdate: () => ipcRenderer.invoke('install-update'),

  onUpdateStatus: (callback) => {
    const listener = (_event, data) => callback(data);

    ipcRenderer.on('update-status', listener);

    return () => {
      ipcRenderer.removeListener('update-status', listener);
    };
  }
});
