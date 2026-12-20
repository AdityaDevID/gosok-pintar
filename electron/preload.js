const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('native', {
  platform: 'desktop',
  fetchText: (url) => ipcRenderer.invoke('fetch-text', url),
});
