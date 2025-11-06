const { ipcRenderer } = require('electron');
const searchBtn = document.getElementById('searchBtn');
const itineraryBtn = document.getElementById('itineraryBtn');//save button
const navCreate = document.getElementById('nav-create');//box for save button
const homeBtn = document.getElementById('homeBtn');//to go to index.js
const imageContainer = document.getElementById('img-container');//this is for the random image i choose hehe


let currentCountry = '';

let result = document.createElement('div')//to append data under this div
result.className = "resultDiv"//for styling

let popular = document.createElement('div');//for the popula countries
popular.className = "popular";
document.body.appendChild(popular);//add div to html body

if(homeBtn){
    homeBtn.addEventListener('click', () =>{
        window.location.href = 'index.html';
    });
}

// ---------------------------------------- Show default country function ----------------------------------------
async function showDefaultCountries() {
    const defaultCountries = ["Malaysia", "Japan", "Macau", "Brazil", "Australia"];
    const defaultImages = [//images for aesthatic home page
        "https://iqiglobal.com/blog/wp-content/uploads/2019/09/shutterstock_745400287_1000x667.jpg", // Malaysia
        "https://th.bing.com/th/id/OIP.cRTUo9uXcFe0PAZVaKdBswHaE8?w=286&h=191&c=7&r=0&o=7&pid=1.7&rm=3", // Japan
        "https://th.bing.com/th/id/OIP.xoDFU71BE5oZJ4hFZk00eAHaDt?w=310&h=175&c=7&r=0&o=7&pid=1.7&rm=3", // China
        "https://th.bing.com/th/id/OIP.lAOya6sXN6PIKwjM76XQGAHaDt?w=297&h=180&c=7&r=0&o=7&pid=1.7&rm=3", // Brazil
        "https://lp-cms-production.imgix.net/2021-06/500pxRF_113358197.jpg?auto=format&fit=crop&sharp=10&vib=20&ixlib=react-8.6.4&w=850&q=20&dpr=5" // Australia
    ];


    for (let i = 0; i < defaultCountries.length; i++) {//to fetch country name and image from the array
        const country = defaultCountries[i];
        const customImg = defaultImages[i];

        try {
        const url = `https://restcountries.com/v3.1/name/${country}`;
        const response = await fetch(url);
        const data = await response.json();//wait until fetch complete

        popular.innerHTML += `
            <div class="country-item" data-country="${data[0].name.common}" style="cursor:pointer; text-align:center;">
            <img class="imgCountry" src="${customImg}" alt="Scenic view of ${data[0].name.common}" width="150">
            <p class="country-name">${data[0].name.common}</p>
            </div>
        `;
        } 
        catch (error) {
            console.error(`Error loading ${country}:`, error);
        }
    }


    const countryItems = popular.querySelectorAll('.country-item');//when user click any popular countries 
    countryItems.forEach(item => {
        item.addEventListener('click', () => {
            const selectedCountry = item.getAttribute('data-country');
            loadCountry(selectedCountry);//send country data to loadCountry() for display
        });
    });
}

// -------------------- auto show default country when page is loaded --------------------

window.addEventListener('DOMContentLoaded', () => {
    showDefaultCountries();
});

// -------------------- Search function either when being click ore searched --------------------

async function loadCountry(country) {

    try{    
        if (!country) {//to handles error when there is no country
            alert('Please enter a country name.');
            document.getElementById('country').focus();
            return;
        }
        
        const url = `https://restcountries.com/v3.1/name/${country.trim()}`;
        const response = await fetch(url);//fetch if user search instead of select populor country
        const data = await response.json();
 
        if (!Array.isArray(data) || data.length === 0 || !data[0]) {//if no data or data[0] is null
            alert(`No data found for "${country}". Please try another country.`);
            return;
        }
            

        //Language checking
        let languages = Object.values(data[0].languages)
        if(languages[1]==null){ languages = [languages[0]]}//if the country only have one language
        
        //currency
        const currencies = Object.values(data[0].currencies)

        //Borders
        let borders =data[0].borders;
        if(borders == null){//if the cuntry doesnt have border ....maybe surrounded by sea 
            borders = []
        }
        const borderList = borders.map(code => 
        fetch(`https://restcountries.com/v3.1/alpha/${code}`)//api for fetching boarders
            .then(response => response.json())
            .then(borderData => borderData[0].name.common)//instead of code(us,cn) it will display the name
        );

        function renderBorders(borders, borderNames) {
        if (borders.length === 0) {
            return `<p>Didn't border with any country</p>`;
        } else {
            const items = borderNames.map(name => `<li>${name}</li>`).join('');
            return `
            <div class="border-list">
                <p>Borders with:</p>
                <ul>${items}</ul>
            </div>
            `;
        }
        }

        //google maps url
        const googleMap = data[0].maps.googleMaps

        //clear previous data to prevent duplicates
        result.innerHTML = '';
        //make the populor countries dissapear
        popular.style.display = 'none';
        //make img-container dissapear after load country
        imageContainer.style.display ='none'
        //make create button and home button appear after search
        navCreate.style.display = 'flex'
        homeBtn.style.display = 'flex'

        //append data to resultDiv which is newly created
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
            `;
        
        //promise for border to fully fetches befor displayed
        Promise.all(borderList).then(borderNames => {
            const funcBorder = renderBorders(borders, borderNames);
            result.innerHTML += funcBorder;
        });
        
        if (!document.body.contains(result)) { 
            document.body.appendChild(result);
        }

            
        currentCountry = data[0].name.common //current country = country name       
    } 
    catch (error) {
        console.error(error);
        alert('Error fetching data. Please try again.');
    }
};


// -------------------- for function loadCountry() --------------------

searchBtn.addEventListener('click', async () => {
    const country = document.getElementById('country').value.trim();//search input value
    if (!country) {
        alert('Please enter a country name.');
        document.getElementById('country').focus();
        return;
    }
    await loadCountry(country);//wait for load country finish its thread (ayat chatGpt bagi hehe)
});


// -------------------- Save moth popup --------------------

const popup = document.getElementById('popup');
const monthSelect = document.getElementById('monthSelect');
const confirmMonth = document.getElementById('confirmMonth');//confirm butten
const cancelMonth = document.getElementById('cancelMonth');//cancel

itineraryBtn.addEventListener('click', () => {
  if (currentCountry === '') {
    alert('Please search for or click a country first!');
    return;
  }

  popup.style.display = 'flex'; // open popup bcs in css popup dislay style is none
});

confirmMonth.addEventListener('click', () => {
    const month = monthSelect.value;//january - december
    const flagUrl = document.querySelector('.resultDiv img[alt*="Flag"]')?.src || '';

    if (!month) {
    alert('Please select a month!');
    return;
    }

    popup.style.display = 'none'; // close popup again
    ipcRenderer.send('save-itinerary', { country: currentCountry, month, flagUrl });//send data to main.js   

    alert(`${currentCountry} added to itinerary.`)
});

    //Back / Cancel button
cancelMonth.addEventListener('click', () => {
    popup.style.display = 'none';//close popup
});
// -------------------- change page to read.html for crud operations --------------------

const readBtn = document.getElementById('readBtn');

if (readBtn) {
  readBtn.addEventListener('click', () => {
    window.location.href = 'read.html';
  });
}






