const { contextBridge, ipcRenderer: ipc } = require('electron');
const names = ['new', 'open-dialog', 'open-recent', 'forget-recent', 'home-data', 'recover', 'discard-recovery', 'init', 'loaded', 'load-failed', 'dirty', 'recovery-save', 'save-target', 'write', 'close-now', 'pdf', 'ask'];
const api = {};
for (const n of names) api[n.replace(/-(\w)/g, (_, c) => c.toUpperCase())] = (...a) => ipc.invoke(n, ...a);
api.onCmd = f => ipc.on('cmd', (_, c) => f(c));
api.onHomeRefresh = f => ipc.on('home-refresh', () => f());
contextBridge.exposeInMainWorld('ek', api);
