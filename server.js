const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory history storage
let history = [];

// API Key for WeatherAPI.com
const API_KEY = 'df723471771f426d83352601263003';

// GET /api/weather
app.get('/api/weather', async (req, res) => {
  const city = req.query.city;
  if (!city) {
    return res.status(400).json({ error: 'City is required' });
  }

  if (!API_KEY || API_KEY === 'YOUR_OPENWEATHER_API_KEY') {
    return res.status(500).json({ error: 'API key not configured. Please set a valid WeatherAPI.com API key.' });
  }

  try {
    const url = `http://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${encodeURIComponent(city)}`;
    const response = await axios.get(url);
    const temp = Math.round(response.data.current.temp_c);
    const condition = response.data.current.condition.text;

    let weather;
    if (temp > 35) {
      weather = 'hot';
    } else if (condition.toLowerCase().includes('rain')) {
      weather = 'rainy';
    } else {
      weather = 'normal';
    }

    res.json({ weather, temp, condition });
  } catch (error) {
    console.error('Weather API error:', error.message);
    const status = error.response ? error.response.status : 500;

    if (status === 401) {
      return res.status(401).json({ error: 'Invalid API key. Please check your WeatherAPI.com API key.' });
    }
    if (status === 400 || status === 404) {
      return res.status(404).json({ error: 'City not found. Please check the city name.' });
    }

    return res.status(500).json({ error: 'Failed to fetch weather' });
  }
});

// POST /api/crops
app.post('/api/crops', (req, res) => {
  const { soil, season, water } = req.body;

  if (!soil || !season || !water) {
    return res.status(400).json({ error: 'Soil, season, and water availability are required' });
  }

  let crops;
  let tip = 'Use proper irrigation and fertilizers';

  if (soil === 'red' && season === 'summer') {
    crops = ['Groundnut', 'Cotton'];
  } else if (soil === 'black' && season === 'winter') {
    crops = ['Wheat', 'Sunflower'];
  } else if (soil === 'loamy' && water === 'high') {
    crops = ['Rice', 'Sugarcane'];
  } else {
    crops = ['Maize', 'Millets'];
  }

  // Save to history
  history.push({ type: 'crop', soil, season, water, crops: crops.join(', ') });

  res.json({ crops, tip });
});

// POST /api/irrigation
app.post('/api/irrigation', (req, res) => {
  const { soil, weather, crop } = req.body;

  if (!soil || !weather || !crop) {
    return res.status(400).json({ error: 'Soil, weather, and crop are required' });
  }

  let decision;
  let tip;

  if (soil === 'dry' && weather === 'hot') {
    decision = '💧 Water Immediately';
    tip = 'Irrigate twice a day during hot weather';
  } else if (soil === 'wet') {
    decision = '💧 No need to water';
    tip = 'Soil is already sufficiently moist';
  } else if (weather === 'rainy') {
    decision = '💧 Avoid irrigation';
    tip = 'Natural rainfall provides adequate water';
  } else {
    decision = '💧 Moderate watering';
    tip = 'Irrigate once a day in the morning';
  }

  // Save to history
  history.push({ type: 'irrigation', soil, weather, crop, decision });

  res.json({ decision, tip });
});

// GET /api/history
app.get('/api/history', (req, res) => {
  res.json(history);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});