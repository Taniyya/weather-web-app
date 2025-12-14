# Weather Web Application

A beautiful, modern weather web application built with HTML, CSS, and JavaScript.

## Features

- 🌍 Search weather by city name
- 📍 Automatic location detection (with fallback)
- 🌡️ Real-time temperature and weather conditions
- 💧 Humidity, wind speed, feels-like temperature, and pressure
- 📱 Responsive design for mobile and desktop
- 🎨 Modern UI with smooth animations

## Setup Instructions

### 1. Get an API Key

1. Go to [OpenWeatherMap](https://openweathermap.org/api)
2. Sign up for a free account
3. Navigate to the API keys section
4. Copy your API key

### 2. Configure the API Key

1. Open `script.js`
2. Find the line: `const API_KEY = 'YOUR_API_KEY_HERE';`
3. Replace `'YOUR_API_KEY_HERE'` with your actual API key

```javascript
const API_KEY = 'your-actual-api-key-here';
```

### 3. Run the Application

Simply open `index.html` in your web browser. No build process or server required!

## Usage

1. Enter a city name in the search box
2. Click the search button or press Enter
3. View the weather information for that city

The app will also try to automatically detect your location when you first open it.

## Technologies Used

- HTML5
- CSS3 (with animations and gradients)
- Vanilla JavaScript (ES6+)
- OpenWeatherMap API

## Browser Support

Works on all modern browsers that support:
- Fetch API
- CSS Grid
- Flexbox
- ES6+ JavaScript features

## License

Free to use and modify.

