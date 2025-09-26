
// DOM
const startBlock = document.querySelector(".start");
const htmlTemperature = document.querySelector("#temp");
const htmlDate = document.querySelector("#date");
const htmlCity = document.querySelector("#city");
const feelsLike = document.querySelector(".feels-span");
const htmlHumidity = document.querySelector(".humidity");
const htmlWind = document.querySelector(".wind");
const htmlPrecipitation = document.querySelector(".precipitation");
const todayIcon = document.querySelector(".todayIcon");
const hourlySlots = document.querySelectorAll(".hourlyBlock .hour");
const daysSlots = document.querySelectorAll(".days-block .day");
const weatherLoading = document.querySelector(".weather-loading");

const setLoading = (on) => { if (weatherLoading) weatherLoading.style.display = on ? "flex" : "none"; };

function renderSearchBlock(messageHtml = "") {
  startBlock.innerHTML = `
    ${messageHtml}
    <div class="title"><h1> How's the sky looking today?</h1></div>
    <div class="search">
      <div class="input-area">
        <img src="assets/images/icon-search.svg" alt="">
        <input id="mainInput" type="text" placeholder="Search for a place...">
      </div>
      <button class="search-button">Search</button>
    </div>
  `;
  const inputNow = document.querySelector("#mainInput");
  const btnNow = document.querySelector(".search-button");
  btnNow.addEventListener("click", searchCity);
  inputNow.addEventListener("keydown", (e) => { if (e.key === "Enter") searchCity(); });
}


function getNextHours(forecastList, count = hourlySlots.length) {
  const now = Date.now();
  const future = forecastList.filter(e => e.dt * 1000 > now);
  return future.slice(0, count); 
}


function getCustomIcon(id) {
  if (id >= 200 && id < 300) return "assets/images/icon-storm.webp";
  if (id >= 300 && id < 400) return "assets/images/icon-drizzle.webp";
  if (id >= 500 && id < 600) return "assets/images/icon-rain.webp";
  if (id >= 600 && id < 700) return "assets/images/icon-snow.webp";
  if (id === 800) return "assets/images/icon-sunny.webp";
  if (id > 800) return "assets/images/icon-overcast.webp";
  return "assets/images/icon-partly-cloudy.webp";
}

function fillCurrent(data, cityName) {
  const now = new Date();
  htmlDate.textContent = now.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", year: "numeric" });

  const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
  const countryName = data?.sys?.country ? regionNames.of(data.sys.country) : "";

  htmlCity.textContent = `${cityName}, ${countryName}`;
  htmlTemperature.textContent = Math.round(data.main.temp) + "°";
  feelsLike.textContent = Math.round(data.main.feels_like) + "°";
  htmlHumidity.textContent = `${data.main.humidity}`;
  htmlWind.textContent = `${data.wind.speed} km/h`;

  const rain1h = data.rain ? data.rain["1h"] : 0;
  const snow1h = data.snow ? data.snow["1h"] : 0;
  htmlPrecipitation.textContent = (snow1h > 0 ? snow1h : rain1h) ? `${(snow1h || rain1h)} mm` : "0 mm";

  const id = data.weather[0].id;
  todayIcon.innerHTML = `<img src="${getCustomIcon(id)}" alt="">`;
}

function fillHourly(list) {
  hourlySlots.forEach((slot, i) => {
    const iconEl = slot.querySelector(".hour-icon");
    const timeEl = slot.querySelector(".hour-time");
    const tempEl = slot.querySelector(".hour-temp");

    if (list[i]) {
      const e = list[i];
      const d = new Date(e.dt * 1000);
      timeEl.textContent = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
      tempEl.textContent = Math.round(e.main.temp) + "°";
      iconEl.src = getCustomIcon(e.weather[0].id);
      iconEl.alt = "";
    } else {
      timeEl.textContent = "—:—";
      tempEl.textContent = "—";
      iconEl.removeAttribute("src");
      iconEl.alt = "";
    }
  });
}

function fillDaily(forecastList) {
  const daily = {};
  forecastList.forEach(entry => {
    const d = new Date(entry.dt * 1000);
    const key = d.toLocaleDateString("en-CA");
    if (!daily[key]) {
      daily[key] = { min: entry.main.temp, max: entry.main.temp, id: entry.weather[0].id, date: d };
    } else {
      daily[key].min = Math.min(daily[key].min, entry.main.temp);
      daily[key].max = Math.max(daily[key].max, entry.main.temp);
    }
  });
  const days = Object.values(daily).slice(0, daysSlots.length);

  daysSlots.forEach((slot, i) => {
    const nameEl = slot.querySelector(".day-name");
    const iconEl = slot.querySelector(".day-icon");
    const maxEl  = slot.querySelector(".day-max");
    const minEl  = slot.querySelector(".day-min");

    if (days[i]) {
      const day = days[i];
      nameEl.textContent = day.date.toLocaleDateString("en-US", { weekday: "short" });
      iconEl.src = getCustomIcon(day.id);
      iconEl.alt = "";
      maxEl.textContent = Math.round(day.max) + "°";
      minEl.textContent = Math.round(day.min) + "°";
    } else {
      nameEl.textContent = "—";
      iconEl.removeAttribute("src");
      maxEl.textContent = "—";
      minEl.textContent = "—";
    }
  });
}

function searchCity() {
  const city = (document.querySelector("#mainInput")?.value || "").trim();
  if (!city) return;

  const errEl = startBlock.querySelector(".error");
  if (errEl) renderSearchBlock(); 

  setLoading(true);

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric&lang=en`;
  fetch(url)
    .then(r => r.json())
    .then(data => {
      if (data.cod != 200) throw new Error("City not found");
      fillCurrent(data, city);
      const urlF = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric&lang=en`;
      return fetch(urlF).then(r => r.json());
    })
    .then(forecast => {
      const nextHours = getNextHours(forecast.list);
      fillHourly(nextHours);
      fillDaily(forecast.list);
      setLoading(false);
    })
    .catch(err => {
      console.error(err);
      setLoading(false);
      startBlock.insertAdjacentHTML("afterbegin", `
        <div class="error">
          <img src="assets/images/icon-error.svg" alt="">
          <p>City not found. Try again.</p>
        </div>
      `);
    });
}

window.addEventListener("load", () => {
  setLoading(true);

  (function attachInitialHandlers(){
    const inputNow = document.querySelector("#mainInput");
    const btnNow = document.querySelector(".search-button");
    if (btnNow && inputNow) {
      btnNow.addEventListener("click", searchCity);
      inputNow.addEventListener("keydown", (e) => { if (e.key === "Enter") searchCity(); });
    }
  })();

  if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition(
      pos => {
        const { latitude: lat, longitude: lon } = pos.coords;
        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=en`;

        fetch(url)
          .then(r => r.json())
          .then(data => {
            if (data.cod != 200) throw new Error("Geo city not found");

            renderSearchBlock();

            const inputNow = document.querySelector("#mainInput");
            inputNow.value = data.name;

            fillCurrent(data, data.name);

            const urlF = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=en`;
            return fetch(urlF).then(r => r.json());
          })
          .then(forecast => {
            const nextHours = getNextHours(forecast.list);
            fillHourly(nextHours);
            fillDaily(forecast.list);
            setLoading(false);
          })
          .catch(err => {
            console.error("geo fetch error:", err);
            setLoading(false);
            renderSearchBlock();
          });
      },
      err => {
        console.warn("geo denied:", err);
        setLoading(false);

        renderSearchBlock(`
          <div class="error">
            <img src="assets/images/icon-error.svg" alt="">
            <p>You have denied access to geolocation. Please enter your city manually.</p>
          </div>
        `);
      }
    );
  } else {
    console.warn("geolocation not supported");
    setLoading(false);
    renderSearchBlock();
  }
});
