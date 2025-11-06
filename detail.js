const { ipcRenderer } = require('electron');
const homeBtn = document.getElementById('homeBtn');

let currentCountry = '';

let result = document.createElement('div')
result.className = "resultDiv"


if(homeBtn){
    homeBtn.addEventListener('click', () =>{
        window.location.href = 'index.html';
    });
}


// -------------------- fetch country from read.js when page is loaded --------------------

window.addEventListener('DOMContentLoaded', async () => {//when page is rendered
  try {
    const itinerary = await ipcRenderer.invoke('get-country'); //wait for ipc to send data(country for name and month that already been planned)
    if (itinerary && itinerary.country) {//if data exist
        loadCountry(itinerary.country, itinerary.month);//send data to loadCountry() function
    } else {
        console.warn('No country selected.');
    }
  } catch (err) {console.error('Failed to get country:', err);}
});
// -------------------- Search function either when being click ore searched --------------------

async function loadCountry(country, month = '') {

    try{    
        const url = `https://restcountries.com/v3.1/name/${country}`;//fetch data using itinerary.country
        const response = await fetch(url);
        const data = await response.json();
        if (!Array.isArray(data) || data.length === 0) {
            console.error(`No data for ${country}`);
        }
            
        //Language checking
        let languages = Object.values(data[0].languages)
        if(languages[1]==null){ languages = [languages[0]]}
        
        //currency
        const currencies = Object.values(data[0].currencies)

        //Borders
        let borders =data[0].borders;
        if(borders == null){
            borders = []
        }
        const borderList = borders.map(code => 
        fetch(`https://restcountries.com/v3.1/alpha/${code}`)//api for fetching boarders
            .then(response => response.json())
            .then(borderData => borderData[0].name.common)
        );

        function renderBorders(borders, borderNames) {
        if (borders.length === 0) {
            return `<p>Didn't border with any country</p>`;
        } else {
            const listItems = borderNames.map(name => `<li>${name}</li>`).join('');
            return `
            <div class="border-list">
                <p>Borders with:</p>
                <ul>${listItems}</ul>
            </div>
            `;
        }
        }

        //maps
        const googleMap = data[0].maps.googleMaps

        //clear previous data to prevent duplicates
        result.innerHTML = '';

        //make home button appear 
        homeBtn.style.display = 'flex'

        //append data to resultDiv which is newly created...same as index.js but have saved month
         result.innerHTML = `
            <h1>${data[0].name.common}</h1>
            <img src="${data[0].coatOfArms.png}" alt="Arms of ${data[0].name.common}" class="arm">
            <img src="${data[0].flags.png}" alt="Flag of ${data[0].name.common}" class="flag">
            <p>Area: ${data[0].area} km²</p>
            <p>Capitals City: ${data[0].capital}</p>
            <p>Continent: ${data[0].continents}</p>
            <p>Region: ${data[0].region}</p>
            <p>Sub Region: ${data[0].subregion}</p>
            <p>Currency: ${currencies[0].name}(${currencies[0].symbol})</p>
            <p>Car Lane: ${data[0].car.side} sides</p>
            <p>Spoken languange: ${languages[0]} ${languages[1] ? 'and ' + languages[1]:''}</p>
            <p>Timezone: ${data[0].timezones[0]}</p>
            <p>Start of week: ${data[0].startOfWeek}</p>
            <p>Populations: ${data[0].population} people</p>
            <p><a href="${googleMap}" target="_blank">View on Google Maps</a></p>
            <p><strong>Added to itinerary:</strong> ${data[0].name.common} — ${month}</p>
        `;
        
        //promise for border to fully fetches befor displayed
        Promise.all(borderList).then(borderNames => {
            const funcBorder = renderBorders(borders, borderNames);
            result.innerHTML += funcBorder;
        });
        
        if (!document.body.contains(result)) { 
            document.body.appendChild(result);
        }

            
        currentCountry = data[0].name.common        
    } 
    catch (error) {
        console.error(error);
        alert('Error fetching data. Please try again.');
    }
};

// -------------------- change page to read.html for crud operations --------------------

const readBtn = document.getElementById('readBtn');

if (readBtn) {
  readBtn.addEventListener('click', () => {
    window.location.href = 'read.html';
  });
}











