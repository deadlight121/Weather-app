# Weather App

A simple weather application that displays the current weather, daily forecast, and hourly forecast using the OpenWeather API.

## Features
- Current weather with temperature, humidity, wind speed, and precipitation.
- 5-day daily forecast.
- Hourly forecast.
- Location detection using browser geolocation.
- Manual city search if geolocation is denied or unavailable.
- Responsive design for desktop and mobile.

## Installation
1. Clone this repository:
   ```bash
   git clone https://github.com/your-username/weather-app.git
   cd weather-app
Install dependencies (if any). This project uses only vanilla HTML, CSS, and JavaScript, so no build step is required.

Create a file named "config.js" in the root of the project with the following content:

You need an OpenWeather API key. You can obtain one for free by registering at:
https://openweathermap.org/api

Kopier kode:

const apiKey = "YOUR_OPENWEATHER_API_KEY";


Open index.html in your browser, or use a simple local server:

npx serve .

Replace "YOUR_OPENWEATHER_API_KEY" in config.js with your own key.