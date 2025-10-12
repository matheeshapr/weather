// Wait for the DOM to be fully loaded before running the script
document.addEventListener('DOMContentLoaded', () => {

    // --- 1. DOM ELEMENT SELECTION ---
    // Select all the elements we'll need to interact with
    const searchInput = document.querySelector('.search-container input');
    const searchButton = document.querySelector('.search-container button');

    // Main display elements
    const cityNameEl = document.querySelector('.city-name');
    const dateTimeEl = document.querySelector('.date-time');
    const weatherIconEl = document.querySelector('.weather-icon img');
    const temperatureEl = document.querySelector('.temperature');
    const weatherConditionEl = document.querySelector('.weather-condition');
    const feelsLikeEl = document.querySelector('.feels-like');

    // Sunrise & Sunset
    const sunriseTimeEl = document.querySelector('.sunrise-sunset .sun-card:nth-child(1) p');
    const sunsetTimeEl = document.querySelector('.sunrise-sunset .sun-card:nth-child(2) p');

    // Weather Details Panel
    const windSpeedEl = document.querySelector('.detail-card:nth-child(1) h4');
    const humidityEl = document.querySelector('.detail-card:nth-child(2) h4');
    const windDirectionEl = document.querySelector('.detail-card:nth-child(3) h4');
    const visibilityEl = document.querySelector('.detail-card:nth-child(4) h4');
    const uvIndexEl = document.querySelector('.detail-card:nth-child(5) h4');
    const pressureEl = document.querySelector('.detail-card:nth-child(6) h4');

    // Forecast sections
    const hourlyForecastContainer = document.querySelector('.hourly-cards');
    const dailyForecastContainer = document.querySelector('.daily-cards');

    // --- 2. API CONFIGURATION ---
    // IMPORTANT: Replace "YOUR_API_KEY" with your actual OpenWeatherMap API key
    const API_KEY = 'YOUR_API_KEY';

    // --- 3. EVENT LISTENERS ---
    // Handle search when the search button is clicked
    searchButton.addEventListener('click', handleSearch);

    // Handle search when the "Enter" key is pressed in the input field
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });

    /**
     * Handles the search logic by getting the city from the input
     * and calling the main weather fetching function.
     */
    function handleSearch() {
        const city = searchInput.value.trim();
        if (city) {
            getWeatherData(city);
            searchInput.value = ''; // Clear the input field after search
        } else {
            alert('Please enter a city name.');
        }
    }

    // --- 4. CORE DATA FETCHING FUNCTION ---
    /**
     * Fetches current weather and forecast data for a given city.
     * @param {string} city - The name of the city to fetch weather for.
     */
    async function getWeatherData(city) {
        // Construct API URLs
        const currentWeatherURL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;
        const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`;

        try {
            // Fetch both current weather and forecast data in parallel
            const [currentWeatherResponse, forecastResponse] = await Promise.all([
                fetch(currentWeatherURL),
                fetch(forecastURL)
            ]);

            // Check if both requests were successful
            if (!currentWeatherResponse.ok) {
                throw new Error(`City not found: ${currentWeatherResponse.statusText}`);
            }
            if (!forecastResponse.ok) {
                throw new Error(`Forecast not found: ${forecastResponse.statusText}`);
            }

            const currentWeatherData = await currentWeatherResponse.json();
            const forecastData = await forecastResponse.json();
            
            // Once data is fetched, update the entire UI
            updateUI(currentWeatherData, forecastData);

        } catch (error) {
            console.error("Error fetching weather data:", error);
            alert("Could not fetch weather data. Please check the city name and try again.");
        }
    }
    
    // --- 5. UI UPDATE FUNCTIONS ---
    /**
     * Main function to update all parts of the UI with new data.
     * @param {object} currentData - The current weather data object.
     * @param {object} forecastData - The forecast data object.
     */
    function updateUI(currentData, forecastData) {
        updateCurrentWeather(currentData);
        updateWeatherDetails(currentData);
        updateHourlyForecast(forecastData);
        updateDailyForecast(forecastData);
    }
    
    /**
     * Updates the main weather display section.
     */
    function updateCurrentWeather(data) {
        cityNameEl.textContent = data.name;
        dateTimeEl.textContent = formatDateTime(data.dt, data.timezone);
        temperatureEl.textContent = `${Math.round(data.main.temp)}°`;
        weatherConditionEl.textContent = data.weather[0].main;
        feelsLikeEl.textContent = `Feels Like ${Math.round(data.main.feels_like)}°`;
        weatherIconEl.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;
        weatherIconEl.alt = data.weather[0].description;
    }

    /**
     * Updates the "Weather Details" panel.
     */
    function updateWeatherDetails(data) {
        windSpeedEl.textContent = `${data.wind.speed} km/h`;
        humidityEl.textContent = `${data.main.humidity}%`;
        windDirectionEl.textContent = getWindDirection(data.wind.deg);
        visibilityEl.textContent = `${data.visibility / 1000} km`;
        // UV Index is not available in the free forecast API, so we'll leave it static or hide it
        uvIndexEl.textContent = 'N/A'; // Or you can hide this detail card
        pressureEl.textContent = `${data.main.pressure} hPa`;
        
        sunriseTimeEl.textContent = formatTime(data.sys.sunrise, data.timezone);
        sunsetTimeEl.textContent = formatTime(data.sys.sunset, data.timezone);
    }

    /**
     * Updates the hourly forecast section.
     */
    function updateHourlyForecast(forecast) {
        hourlyForecastContainer.innerHTML = ''; // Clear previous forecast
        const first8Hours = forecast.list.slice(0, 4); // Get the next 4 forecasts (12 hours)

        first8Hours.forEach(item => {
            const hour = formatTime(item.dt, forecast.city.timezone);
            const temp = Math.round(item.main.temp);
            const icon = item.weather[0].icon;

            const hourlyCardHTML = `
                <div class="hourly-card">
                    <p>${hour}</p>
                    <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="icon">
                    <h4>${temp}°</h4>
                </div>
            `;
            hourlyForecastContainer.innerHTML += hourlyCardHTML;
        });
    }

    /**
     * Processes and updates the 5-day forecast section.
     */
    function updateDailyForecast(forecast) {
        dailyForecastContainer.innerHTML = ''; // Clear previous forecast
        const dailyData = {};

        // Group forecast data by day
        forecast.list.forEach(item => {
            const date = new Date(item.dt * 1000).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
            if (!dailyData[date]) {
                dailyData[date] = { temps: [], icons: [] };
            }
            dailyData[date].temps.push(item.main.temp);
            dailyData[date].icons.push(item.weather[0].icon);
        });
        
        // Create cards for the next 5 days
        Object.keys(dailyData).slice(0, 5).forEach(day => {
            const dayInfo = dailyData[day];
            const maxTemp = Math.round(Math.max(...dayInfo.temps));
            const minTemp = Math.round(Math.min(...dayInfo.temps));
            
            // Find the most frequent icon for the day (simple mode calculation)
            const mostFrequentIcon = dayInfo.icons.sort((a,b) =>
                  dayInfo.icons.filter(v => v===a).length
                - dayInfo.icons.filter(v => v===b).length
            ).pop();
            
            const dailyCardHTML = `
                <div class="daily-card">
                    <img src="https://openweathermap.org/img/wn/${mostFrequentIcon}@2x.png" alt="icon">
                    <p class="day-name">${day}</p>
                    <p class="day-temp">${maxTemp}°/${minTemp}°</p>
                </div>
            `;
            dailyForecastContainer.innerHTML += dailyCardHTML;
        });
    }

    // --- 6. UTILITY/HELPER FUNCTIONS ---
    /**
     * Formats a UNIX timestamp into a readable time string (e.g., "7:00 PM").
     */
    function formatTime(unixTimestamp, timezoneOffset) {
        const date = new Date((unixTimestamp + timezoneOffset) * 1000);
        return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
    }

    /**
     * Formats a UNIX timestamp into a full date and time string.
     */
    function formatDateTime(unixTimestamp, timezoneOffset) {
        const date = new Date((unixTimestamp + timezoneOffset) * 1000);
        return date.toLocaleDateString('en-US', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
            hour: 'numeric', minute: '2-digit',
            timeZone: 'UTC'
        });
    }
    
    /**
     * Converts wind degree to a compass direction.
     */
    function getWindDirection(degree) {
        const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
        const index = Math.round(degree / 45) % 8;
        return directions[index];
    }
    
    // --- 7. INITIAL LOAD ---
    // Fetch weather for a default city when the page loads
    getWeatherData('Colombo');
});