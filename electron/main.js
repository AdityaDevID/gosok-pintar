/* Gosok Pintar - versi desktop (Windows) */
const { app, BrowserWindow, Menu, ipcMain, shell } = require('electron');
const path = require('path');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

// satu jendela saja
if (!app.requestSingleInstanceLock()) { app.quit(); }

let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1180,
    height: 740,
    minWidth: 820,
    minHeight: 560,
    title: 'Gosok Pintar',
    backgroundColor: '#2f6bff',
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, '..', 'www', 'index.html'));
  win.once('ready-to-show', () => win.show());

  // link luar dibuka di browser, bukan di jendela game
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/i.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) e.preventDefault(); });

  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    else if (input.key === 'Escape' && win.isFullScreen()) { /* Esc tetap dipakai game untuk kembali */ }
  });
  win.on('closed', () => { win = null; });
}

/* ambil teks dari URL lewat proses utama (bebas CORS) untuk link soal Google Drive / GitHub */
ipcMain.handle('fetch-text', async (_e, url) => {
  try {
    if (!/^https?:\/\//i.test(String(url))) return { ok: false, status: 0, error: 'Link tidak valid.' };
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 20000);
    const res = await fetch(url, { redirect: 'follow', signal: ctrl.signal, headers: { 'User-Agent': 'GosokPintar/1.0' } });
    clearTimeout(t);
    const text = await res.text();
    return { ok: res.ok, status: res.status, text, error: res.ok ? '' : 'Gagal mengambil (HTTP ' + res.status + ').' };
  } catch (err) {
    return { ok: false, status: 0, error: err && err.name === 'AbortError' ? 'Waktu habis. Cek koneksi internet.' : 'Tidak bisa terhubung. Cek internet, atau pastikan link dibagikan ke publik.' };
  }
});

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
