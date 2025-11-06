const readDiv = document.getElementById('readDiv');
const backBtn = document.getElementById('backBtn');
const fs = require('fs').promises;
const path = require('path');
const {ipcRenderer} = require('electron');

let file = null;

// Ask main process for the safe file path
ipcRenderer.invoke('get-itinerary-path').then(resolvedPath => {//ensureFile() = file path
  file = resolvedPath;
  displayData();//display data
});

// Ensure file exists before reading
async function ensureFileExists() {
  try {
    await fs.access(file);//file exist
  } catch {
    await fs.writeFile(file, '[]', 'utf8');//if not exist then create one with empty array
  }
}

async function readData() {
  try {
    await ensureFileExists();
    const data = await fs.readFile(file, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error(err);
    return [];
  }
}

async function displayData() {
  const dataValue = await readData();//wait for readData() to fecth
  readDiv.innerHTML = '';//clear previous to prevent duplicates after update or delete
  
  if (dataValue && dataValue.length > 0) {//if there is data
    
    dataValue.forEach((itinerary, index) => {
      readDiv.innerHTML += `
        <div class="data">
          <h2>Trip ${index + 1}</h2>
          <img src="${itinerary.flagUrl}" alt="Flag of ${itinerary.country}" class="flag" style="margin-left:20px">
          <p><strong>Country:</strong> ${itinerary.country}</p>
          <p><strong>Month:</strong> ${itinerary.month}</p>
          <button class="delete" data-index="${index}" style="margin-bottom:10px">Delete</button>
          <button class="update" data-index="${index}" style="margin-bottom:10px">Update</button>
          <button class="view" data-index="${index}">View Details</button>
        </div>
      `;

    });

    document.querySelectorAll('.delete').forEach(btn => {//when user click delete button on specifics country
      btn.addEventListener('click', () => {
        const index = parseInt(btn.getAttribute('data-index'));//get the country index
        //send index to delete function
        deleteData(index);
      });
    });

  
    document.querySelectorAll('.update').forEach(btn => {//when user click update on specifics country
      btn.addEventListener('click', () => {
        currentUpdateIndex = parseInt(btn.getAttribute('data-index'));//get indes of the country selected
        //fill the select with current month
        monthSelect.value = dataValue[currentUpdateIndex].month || '';
        popup.style.display = 'flex';// make popup for select month appear
        //update function will start after the popup appear so no need to call hear....this event listener is just to call popups
      });
    });

    // -------------------- VIEW DETAILS --------------------
    document.querySelectorAll('.view').forEach(btn => {//when user click deltails of specifics country
      btn.addEventListener('click', () => {
        const index = parseInt(btn.getAttribute('data-index'));//get index
        const itinerary = dataValue[index]; // get data (with country & month)

        //send country and month to main.js
        ipcRenderer.send('view-country', {
          country: itinerary.country,
          month: itinerary.month
        });

        //redirect to detail page
        window.location.href = 'detail.html';
      });
    });

    

    document.body.appendChild(readDiv)
  } else {
    readDiv.innerHTML = `<p>No itineraries saved yet.</p>`;
  }
}

// -------------------- DELETE --------------------
async function deleteData(index) {
  let dataValue = await readData();
  dataValue.splice(index, 1);
  await fs.writeFile(file, JSON.stringify(dataValue, null, 2), 'utf8');
  alert(`Deleted trip ${index + 1}`);
  displayData();
}

// -------------------- UPDATE --------------------
const popup = document.getElementById('popup');
const monthSelect = document.getElementById('monthSelect');
const confirmMonth = document.getElementById('confirmMonth');
const cancelMonth = document.getElementById('cancelMonth');

confirmMonth.addEventListener('click', async () => {
  const month = monthSelect.value;
  if (!month) {
    alert('Please select a month!');
    return;
  }

  let dataValue = await readData();
  if (currentUpdateIndex !== null && dataValue[currentUpdateIndex]) {
    dataValue[currentUpdateIndex].month = month;
    await fs.writeFile(file, JSON.stringify(dataValue, null, 2), 'utf8');
    popup.style.display = 'none';
    displayData();
  }
});

// Cancel button
cancelMonth.addEventListener('click', () => {
  popup.style.display = 'none';
  currentUpdateIndex = null;
});


// -------------------- BACK --------------------
//go back to home page
backBtn.addEventListener('click', () => {
  window.location.href = 'index.html';
});

