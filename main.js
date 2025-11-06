const { app, BrowserWindow , ipcMain} = require('electron');
const path = require('node:path');
const fs = require('fs');
const os = require('os');

if (require('electron-squirrel-startup')) {
  app.quit();
}

const createWindow = () => {
  const mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      contextIsolation: false,
      nodeIntegration: true, 
    },
  });
  mainWindow.loadFile(path.join(__dirname, 'index.html'));
  mainWindow.maximize()//to maximize the window
};

//-------------------Safe path for user data-----------------
const dataDir = path.join(os.homedir(), 'WorldExplorerData');//Gets the current user's home directory
const filePath = path.join(dataDir, 'itineraries.json');

//------------------Ensure folder and file exist--------------
function ensureFile() {
  if (!fs.existsSync(dataDir)) {//check if dataDir exisst
    fs.mkdirSync(dataDir, { recursive: true });//if no then create
  }
  if (!fs.existsSync(filePath)) {//same
    fs.writeFileSync(filePath, '[]');//create file with empty array
  }
}


//---------------Save to inierary.json-----------------------
ipcMain.on('save-itinerary', (event, data) => {
  console.log('Saving itinerary:', data);
  ensureFile(); // make sure folder and file exist

  let itineraries = [];
  try {
    itineraries = JSON.parse(fs.readFileSync(filePath));
  } catch (err) {
    console.error('Error reading file:', err);
  }

  itineraries.push(data);

  try {
    fs.writeFileSync(filePath, JSON.stringify(itineraries, null, 2));
  } catch (err) {
    console.error('Error writing file:', err);
  }
});

//-----------------------------to send country name to detail.js----------------
ipcMain.on('view-country', (event, data) => {
  selectedData = data; // data = {country: 'value', month: 'value' }
});

ipcMain.handle('get-country', () => {
  return selectedData;// send to detail.js by ipc
});

// Provide itinerary path to renderer
ipcMain.handle('get-itinerary-path', () => {
  ensureFile();
  return filePath;
});

//-------------------------------------------------------------------------------
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
