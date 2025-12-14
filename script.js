// API Configuration
const API_KEY = 'f1b9223981708eacb0a20fffeb94cae2';
const API_URL = 'https://api.openweathermap.org/data/2.5/weather';
const FORECAST_API_URL = 'https://api.openweathermap.org/data/2.5/forecast';

// DOM Elements
const homeScreen = document.getElementById('homeScreen');
const detailsScreen = document.getElementById('detailsScreen');
const calendarScreen = document.getElementById('calendarScreen');
const loadingSpinner = document.getElementById('loadingSpinner');
const errorMessage = document.getElementById('errorMessage');

// Home Screen Elements
const currentTemp = document.getElementById('currentTemp');
const currentDay = document.getElementById('currentDay');
const currentWeatherIcon = document.getElementById('currentWeatherIcon');
const currentCity = document.getElementById('currentCity');
const cityForecastList = document.getElementById('cityForecastList');
const weekForecastList = document.getElementById('weekForecastList');

// Details Screen Elements
const citySearchInput = document.getElementById('citySearchInput');
const precipitation = document.getElementById('precipitation');
const windDetail = document.getElementById('windDetail');
const humidityDetail = document.getElementById('humidityDetail');
const pressureDetail = document.getElementById('pressureDetail');
const weatherGraph = document.getElementById('weatherGraph');

// Home Screen Search Elements
const homeSearchInput = document.getElementById('homeSearchInput');
const homeSearchBtn = document.getElementById('homeSearchBtn');

// Calendar Screen Elements
const calendarBackBtn = document.getElementById('calendarBackBtn');
const calendarGrid = document.getElementById('calendarGrid');
const calendarMonthYear = document.getElementById('calendarMonthYear');
const calendarLocation = document.getElementById('calendarLocation');

// Navigation Buttons
const backBtn = document.getElementById('backBtn');
const cityForecastBtn = document.getElementById('cityForecastBtn');
const weekForecastBtn = document.getElementById('weekForecastBtn');
const navItems = document.querySelectorAll('.nav-item');

// Popular cities for city forecast
const popularCities = ['Boston', 'Los Angeles', 'Chicago', 'Houston'];

// Current weather data
let currentWeatherData = null;

// Initialize
window.addEventListener('load', () => {
    // Get user's location on page load
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                getWeatherByCoords(position.coords.latitude, position.coords.longitude);
            },
            (error) => {
                console.log('Geolocation error:', error);
                getWeatherData('New York');
            }
        );
    } else {
        getWeatherData('New York');
    }

    // Load popular cities forecast
    loadCityForecast();
});

// Navigation
backBtn.addEventListener('click', () => {
    showScreen('home');
});

calendarBackBtn.addEventListener('click', () => {
    showScreen('home');
});

cityForecastBtn.addEventListener('click', () => {
    showScreen('details');
});

weekForecastBtn.addEventListener('click', () => {
    showScreen('details');
});

navItems.forEach(item => {
    item.addEventListener('click', () => {
        const screen = item.getAttribute('data-screen');
        
        // Update active nav item
        navItems.forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        
        if (screen === 'home') {
            showScreen('home');
        } else if (screen === 'search') {
            showScreen('details');
        } else if (screen === 'calendar') {
            showScreen('calendar');
        }
    });
});

// Home search functionality
homeSearchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleHomeSearch();
    }
});

homeSearchBtn.addEventListener('click', () => {
    handleHomeSearch();
});

function handleHomeSearch() {
    const city = homeSearchInput.value.trim();
    if (city) {
        getWeatherData(city);
        homeSearchInput.value = '';
    } else {
        showError('Please enter a city name');
    }
}

// Details screen search functionality
citySearchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = citySearchInput.value.trim();
        if (city) {
            getWeatherData(city);
            citySearchInput.value = '';
            showScreen('home');
        }
    }
});

function showScreen(screen) {
    // Hide all screens
    homeScreen.classList.remove('active');
    detailsScreen.classList.remove('active');
    calendarScreen.classList.remove('active');
    
    // Show selected screen
    if (screen === 'home') {
        homeScreen.classList.add('active');
    } else if (screen === 'details') {
        detailsScreen.classList.add('active');
        if (currentWeatherData) {
            updateDetailsScreen(currentWeatherData);
            loadWeekForecast(currentWeatherData.name);
        }
    } else if (screen === 'calendar') {
        calendarScreen.classList.add('active');
        if (currentWeatherData) {
            loadCalendarForecast(currentWeatherData.name);
        } else {
            loadCalendarForecast('New York');
        }
    }
}

// Fetch weather data by city name
async function getWeatherData(city) {
    showLoading();
    hideError();

    try {
        const response = await fetch(`${API_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);
        
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('City not found. Please check the city name and try again.');
            } else if (response.status === 401) {
                throw new Error('Invalid API key. Please check your API configuration.');
            } else {
                throw new Error('Failed to fetch weather data. Please try again later.');
            }
        }

        const data = await response.json();
        currentWeatherData = data;
        displayCurrentWeather(data);
        loadWeekForecast(city);
        // Update calendar if it's currently visible
        if (calendarScreen.classList.contains('active')) {
            loadCalendarForecast(city);
        }
        hideLoading();
    } catch (error) {
        showError(error.message);
        hideLoading();
    }
}

// Fetch weather data by coordinates
async function getWeatherByCoords(lat, lon) {
    showLoading();
    hideError();

    try {
        const response = await fetch(`${API_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch weather data.');
        }

        const data = await response.json();
        currentWeatherData = data;
        displayCurrentWeather(data);
        loadWeekForecast(data.name);
        // Update calendar if it's currently visible
        if (calendarScreen.classList.contains('active')) {
            loadCalendarForecast(data.name);
        }
        hideLoading();
    } catch (error) {
        showError('Failed to get your location weather. Loading default city.');
        getWeatherData('New York');
    }
}

// Display current weather on home screen
function displayCurrentWeather(data) {
    // Update temperature
    currentTemp.textContent = `${Math.round(data.main.temp)}°`;

    // Update day
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const today = new Date();
    currentDay.textContent = days[today.getDay()];

    // Update weather icon
    const iconCode = data.weather[0].icon;
    currentWeatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    currentWeatherIcon.alt = data.weather[0].description;

    // Update location
    currentCity.textContent = `${data.name}, ${data.sys.country}`;
}

// Load city forecast for popular cities
async function loadCityForecast() {
    cityForecastList.innerHTML = '';
    
    for (const city of popularCities) {
        try {
            const response = await fetch(`${API_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);
            if (response.ok) {
                const data = await response.json();
                const cityItem = document.createElement('div');
                cityItem.className = 'city-forecast-item';
                cityItem.innerHTML = `
                    <div class="city-name">${data.name}</div>
                    <div class="city-temp">${Math.round(data.main.temp)}°</div>
                `;
                cityItem.addEventListener('click', () => {
                    getWeatherData(city);
                    showScreen('home');
                });
                cityForecastList.appendChild(cityItem);
            }
        } catch (error) {
            console.error(`Error loading ${city}:`, error);
        }
    }
}

// Load week forecast
async function loadWeekForecast(city) {
    try {
        const response = await fetch(`${FORECAST_API_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);
        if (!response.ok) {
            throw new Error('Failed to fetch forecast data.');
        }

        const data = await response.json();
        displayWeekForecast(data);
        drawWeatherGraph(data);
    } catch (error) {
        console.error('Error loading forecast:', error);
    }
}

// Display week forecast
function displayWeekForecast(data) {
    weekForecastList.innerHTML = '';
    
    const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const today = new Date();
    
    // Get unique days from forecast (one per day)
    const dailyForecasts = {};
    data.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const dayKey = date.toDateString();
        if (!dailyForecasts[dayKey] || date.getHours() === 12) {
            dailyForecasts[dayKey] = item;
        }
    });

    // Get next 7 days
    const forecastDays = Object.values(dailyForecasts).slice(0, 7);
    
    forecastDays.forEach((item, index) => {
        const date = new Date(item.dt * 1000);
        const dayIndex = (today.getDay() + index + 1) % 7;
        const dayName = days[dayIndex];
        
        const weekItem = document.createElement('div');
        weekItem.className = 'week-forecast-item';
        weekItem.innerHTML = `
            <div class="week-day">${dayName}</div>
            <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png" alt="${item.weather[0].description}" class="week-icon">
            <div class="week-temp">${Math.round(item.main.temp)}°</div>
        `;
        weekForecastList.appendChild(weekItem);
    });
}

// Update details screen
function updateDetailsScreen(data) {
    // Calculate precipitation (using cloudiness as proxy)
    const precip = Math.round(data.clouds.all * 0.34);
    precipitation.textContent = `${precip}%`;
    
    windDetail.textContent = `${(data.wind.speed * 3.6).toFixed(1)} km/h`;
    humidityDetail.textContent = `${data.main.humidity}%`;
    pressureDetail.textContent = `${data.main.pressure}hPa`;
}

// Draw weather statistics graph
function drawWeatherGraph(forecastData) {
    if (!weatherGraph) return;
    
    const ctx = weatherGraph.getContext('2d');
    const canvas = weatherGraph;
    
    // Set canvas size based on container
    const container = canvas.parentElement;
    const rect = container.getBoundingClientRect();
    canvas.width = rect.width - 40; // Account for padding
    canvas.height = 200;
    
    const width = canvas.width;
    const height = canvas.height;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Get temperatures from forecast (next 9 data points)
    const temps = forecastData.list.slice(0, 9).map(item => Math.round(item.main.temp));
    const minTemp = Math.min(...temps);
    const maxTemp = Math.max(...temps);
    const tempRange = maxTemp - minTemp || 1;
    
    // Graph settings
    const padding = 40;
    const graphWidth = width - padding * 2;
    const graphHeight = height - padding * 2;
    const pointSpacing = graphWidth / (temps.length - 1);
    
    // Draw grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
        const y = padding + (graphHeight / 4) * i;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(width - padding, y);
        ctx.stroke();
    }
    
    // Draw temperature line
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    
    temps.forEach((temp, index) => {
        const x = padding + index * pointSpacing;
        const normalizedTemp = (temp - minTemp) / tempRange;
        const y = padding + graphHeight - (normalizedTemp * graphHeight);
        
        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    
    ctx.stroke();
    
    // Draw points with glow effect
    ctx.fillStyle = '#ffffff';
    temps.forEach((temp, index) => {
        const x = padding + index * pointSpacing;
        const normalizedTemp = (temp - minTemp) / tempRange;
        const y = padding + graphHeight - (normalizedTemp * graphHeight);
        
        // Draw glow effect for highest point
        if (temp === maxTemp) {
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#ffffff';
        } else {
            ctx.shadowBlur = 0;
        }
        
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        
        // Draw temperature labels
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.font = '12px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(`${temp}°`, x, y - 10);
        ctx.fillStyle = '#ffffff';
    });
    
    // Draw x-axis labels (time)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.font = '10px Inter';
    ctx.textAlign = 'center';
    temps.forEach((temp, index) => {
        const x = padding + index * pointSpacing;
        const date = new Date(forecastData.list[index].dt * 1000);
        const hours = date.getHours();
        const label = `${hours}:00`;
        ctx.fillText(label, x, height - 10);
    });
}

// UI Helper Functions
function showLoading() {
    loadingSpinner.classList.remove('hidden');
}

function hideLoading() {
    loadingSpinner.classList.add('hidden');
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
    setTimeout(() => {
        errorMessage.classList.add('hidden');
    }, 5000);
}

function hideError() {
    errorMessage.classList.add('hidden');
}

// Load calendar forecast (10 days)
async function loadCalendarForecast(city) {
    try {
        const response = await fetch(`${FORECAST_API_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);
        if (!response.ok) {
            throw new Error('Failed to fetch forecast data.');
        }

        const data = await response.json();
        displayCalendarForecast(data, city);
    } catch (error) {
        console.error('Error loading calendar forecast:', error);
        showError('Failed to load calendar forecast.');
    }
}

// Display calendar forecast
function displayCalendarForecast(forecastData, city) {
    calendarGrid.innerHTML = '';
    
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                    'July', 'August', 'September', 'October', 'November', 'December'];
    
    const today = new Date();
    const currentMonth = months[today.getMonth()];
    const currentYear = today.getFullYear();
    
    // Update header
    calendarMonthYear.textContent = `${currentMonth} ${currentYear}`;
    calendarLocation.textContent = city;
    
    // Group forecast by day
    const dailyForecasts = {};
    forecastData.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const dayKey = date.toDateString();
        if (!dailyForecasts[dayKey]) {
            dailyForecasts[dayKey] = [];
        }
        dailyForecasts[dayKey].push(item);
    });
    
    // Get next 10 days
    const forecastDays = [];
    for (let i = 0; i < 10; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        const dayKey = date.toDateString();
        
        if (dailyForecasts[dayKey]) {
            // Get the forecast for noon or closest to it
            const dayForecast = dailyForecasts[dayKey].reduce((closest, current) => {
                const currentHour = new Date(current.dt * 1000).getHours();
                const closestHour = new Date(closest.dt * 1000).getHours();
                const currentDiff = Math.abs(currentHour - 12);
                const closestDiff = Math.abs(closestHour - 12);
                return currentDiff < closestDiff ? current : closest;
            });
            
            forecastDays.push({
                date: date,
                forecast: dayForecast,
                allForecasts: dailyForecasts[dayKey]
            });
        } else {
            // If no forecast for this day, use the last available forecast
            const lastForecast = forecastData.list[forecastData.list.length - 1];
            forecastDays.push({
                date: date,
                forecast: lastForecast,
                allForecasts: [lastForecast]
            });
        }
    }
    
    // Display each day
    forecastDays.forEach((dayData, index) => {
        const date = dayData.date;
        const forecast = dayData.forecast;
        const allForecasts = dayData.allForecasts;
        
        const dayName = days[date.getDay()];
        const dateNumber = date.getDate();
        const monthName = months[date.getMonth()].substring(0, 3);
        
        const isToday = index === 0;
        
        // Calculate min and max temps for the day
        const temps = allForecasts.map(f => f.main.temp);
        const minTemp = Math.round(Math.min(...temps));
        const maxTemp = Math.round(Math.max(...temps));
        const currentTemp = Math.round(forecast.main.temp);
        
        // Get weather description
        const description = forecast.weather[0].description;
        const iconCode = forecast.weather[0].icon;
        
        // Get additional stats
        const humidity = forecast.main.humidity;
        const windSpeed = (forecast.wind.speed * 3.6).toFixed(1);
        
        const dayCard = document.createElement('div');
        dayCard.className = `calendar-day-card ${isToday ? 'today' : ''}`;
        dayCard.innerHTML = `
            <div class="calendar-day-info">
                <div class="calendar-date">
                    <div class="calendar-day-name">${dayName}</div>
                    <div class="calendar-date-number">${monthName} ${dateNumber}</div>
                </div>
                <img src="https://openweathermap.org/img/wn/${iconCode}@2x.png" alt="${description}" class="calendar-weather-icon">
                <div class="calendar-weather-details">
                    <div class="calendar-weather-desc">${description}</div>
                    <div class="calendar-weather-stats">
                        <span>💧 ${humidity}%</span>
                        <span>💨 ${windSpeed} km/h</span>
                    </div>
                </div>
            </div>
            <div class="calendar-temp">
                <div class="calendar-temp-main">${currentTemp}°</div>
                <div class="calendar-temp-range">${minTemp}° / ${maxTemp}°</div>
            </div>
        `;
        
        calendarGrid.appendChild(dayCard);
    });
}
