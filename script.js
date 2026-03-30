// Global variables
let currentWeather = null;

// DOM elements
const cityInput = document.getElementById('city');
const soilTypeSelect = document.getElementById('soilType');
const seasonSelect = document.getElementById('season');
const waterAvailabilitySelect = document.getElementById('waterAvailability');
const soilMoistureSelect = document.getElementById('soilMoisture');
const cropSelect = document.getElementById('crop');
const getWeatherBtn = document.getElementById('getWeatherBtn');
const getCropRecommendationBtn = document.getElementById('getCropRecommendationBtn');
const checkIrrigationBtn = document.getElementById('checkIrrigationBtn');
const loadHistoryBtn = document.getElementById('loadHistoryBtn');
const weatherInfo = document.getElementById('weatherInfo');
const cropInfo = document.getElementById('cropInfo');
const irrigationInfo = document.getElementById('irrigationInfo');
const tipInfo = document.getElementById('tipInfo');
const historyList = document.getElementById('historyList');

// Event listeners
getWeatherBtn.addEventListener('click', getWeather);
getCropRecommendationBtn.addEventListener('click', getCropRecommendation);
checkIrrigationBtn.addEventListener('click', checkIrrigation);
loadHistoryBtn.addEventListener('click', loadHistory);

// Get weather function
async function getWeather() {
  const city = cityInput.value.trim();
  if (!city) {
    alert('Please enter a city name');
    return;
  }

  try {
    const response = await fetch(`http://localhost:3001/api/weather?city=${encodeURIComponent(city)}`);
    const data = await response.json();

    if (data.error) {
      currentWeather = 'normal';
      weatherInfo.textContent = `Error: ${data.error}`;
      return;
    }

    if (response.ok) {
      currentWeather = data.weather;
      weatherInfo.innerHTML = `🌦️ Weather: ${data.weather.charAt(0).toUpperCase() + data.weather.slice(1)}<br>🌡️ Temperature: ${data.temp}°C<br>🌤️ Condition: ${data.condition}`;
    } else {
      currentWeather = 'normal'; // Default weather for other features
      weatherInfo.textContent = `Error: ${data.error || 'Failed to fetch weather'}`;
    }
  } catch (error) {
    console.error('Error fetching weather:', error);
    currentWeather = 'normal'; // Default weather for other features
    weatherInfo.textContent = 'Failed to fetch weather data. Using default weather (normal) for recommendations.';
  }
}

// Get crop recommendation function
async function getCropRecommendation() {
  const soil = soilTypeSelect.value;
  const season = seasonSelect.value;
  const water = waterAvailabilitySelect.value;

  if (!soil || !season || !water) {
    alert('Please select soil type, season, and water availability');
    return;
  }

  try {
    const response = await fetch('http://localhost:3001/api/crops', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        soil,
        season,
        water
      })
    });

    const data = await response.json();

    if (response.ok) {
      cropInfo.textContent = `Recommended Crops: ${data.crops.join(', ')}`;
      tipInfo.textContent = data.tip;
    } else {
      cropInfo.textContent = `Error: ${data.error}`;
      tipInfo.textContent = '';
    }
  } catch (error) {
    console.error('Error getting crop recommendation:', error);
    cropInfo.textContent = 'Failed to get crop recommendation. Make sure the backend server is running.';
    tipInfo.textContent = '';
  }
}

// Check irrigation function
async function checkIrrigation() {
  const soil = soilMoistureSelect.value;
  const crop = cropSelect.value;

  if (!soil || !crop) {
    alert('Please select soil moisture and crop type');
    return;
  }

  // Use currentWeather if available, otherwise default to 'normal'
  const weather = currentWeather || 'normal';

  try {
    const response = await fetch('http://localhost:3001/api/irrigation', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        soil,
        weather,
        crop
      })
    });

    const data = await response.json();

    if (response.ok) {
      irrigationInfo.textContent = data.decision;
      tipInfo.textContent = data.tip;
    } else {
      irrigationInfo.textContent = `Error: ${data.error}`;
      tipInfo.textContent = '';
    }
  } catch (error) {
    console.error('Error checking irrigation:', error);
    irrigationInfo.textContent = 'Failed to check irrigation. Make sure the backend server is running.';
    tipInfo.textContent = '';
  }
}

// Load history function
async function loadHistory() {
  try {
    const response = await fetch('http://localhost:3001/api/history');
    const history = await response.json();

    if (response.ok) {
      historyList.innerHTML = '';
      if (history.length === 0) {
        historyList.innerHTML = '<li>No history available</li>';
      } else {
        history.forEach(item => {
          const li = document.createElement('li');
          if (item.type === 'crop') {
            li.innerHTML = `
              <strong>Type:</strong> Crop Recommendation | 
              <strong>Soil:</strong> ${item.soil} | 
              <strong>Season:</strong> ${item.season} | 
              <strong>Water:</strong> ${item.water} | 
              <strong>Crops:</strong> ${item.crops}
            `;
          } else if (item.type === 'irrigation') {
            li.innerHTML = `
              <strong>Type:</strong> Irrigation | 
              <strong>Soil:</strong> ${item.soil} | 
              <strong>Weather:</strong> ${item.weather} | 
              <strong>Crop:</strong> ${item.crop} | 
              <strong>Decision:</strong> ${item.decision}
            `;
          }
          historyList.appendChild(li);
        });
      }
    } else {
      historyList.innerHTML = '<li>Error loading history</li>';
    }
  } catch (error) {
    console.error('Error loading history:', error);
    historyList.innerHTML = '<li>Failed to load history. Make sure the backend server is running.</li>';
  }
}