const citiesByCountry = {
  YE: {
    label: "اليمن 🇾🇪",
    cities: [
      { label: "تعز", value: "Taiz" },
      { label: "صنعاء", value: "Sanaa" },
      { label: "عدن", value: "Aden" },
      { label: "الحديدة", value: "Hodeidah" },
      { label: "مأرب", value: "Marib" },
      { label: "المكلا", value: "Mukalla" },
    ],
  },
  SA: {
    label: "السعودية 🇸🇦",
    cities: [
      { label: "الرياض", value: "Riyadh" },
      { label: "جدة", value: "Jeddah" },
      { label: "مكة المكرمة", value: "Mecca" },
      { label: "المدينة المنورة", value: "Medina" },
      { label: "الدمام", value: "Dammam" },
    ],
  },
  AE: {
    label: "الإمارات 🇦🇪",
    cities: [
      { label: "دبي", value: "Dubai" },
      { label: "أبوظبي", value: "Abu Dhabi" },
      { label: "الشارقة", value: "Sharjah" },
    ],
  },
  JO: {
    label: "الأردن 🇯🇴",
    cities: [
      { label: "عمّان", value: "Amman" },
      { label: "الزرقاء", value: "Zarqa" },
      { label: "إربد", value: "Irbid" },
    ],
  },
  LB: {
    label: "لبنان 🇱🇧",
    cities: [
      { label: "بيروت", value: "Beirut" },
      { label: "طرابلس", value: "Tripoli" },
      { label: "صيدا", value: "Sidon" },
    ],
  },
  EG: {
    label: "مصر 🇪🇬",
    cities: [
      { label: "القاهرة", value: "Cairo" },
      { label: "الإسكندرية", value: "Alexandria" },
      { label: "الجيزة", value: "Giza" },
    ],
  },
  KW: {
    label: "الكويت 🇰🇼",
    cities: [
      { label: "الكويت", value: "Kuwait City" },
      { label: "حولي", value: "Hawalli" },
      { label: "الأحمدي", value: "Al Ahmadi" },
    ],
  },
  GB: {
    label: "المملكة المتحدة 🇬🇧",
    cities: [
      { label: "لندن", value: "London" },
      { label: "مانشستر", value: "Manchester" },
      { label: "برمنغهام", value: "Birmingham" },
    ],
  },
};

const countrySelect = document.getElementById("country");
const citySelect = document.getElementById("city");
let countdownInterval;



function formatTimeDiff(diff) {
  let hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  let minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  let seconds = Math.floor((diff % (1000 * 60)) / 1000);
  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}


function populateCountries() {
  countrySelect.innerHTML = "";
  for (let countryCode in citiesByCountry) {
    let option = document.createElement("option");
    option.value = countryCode;
    option.innerHTML = citiesByCountry[countryCode].label;
    countrySelect.appendChild(option);
  }
}
// change time format from 24 to 12.
function formatTo12Hour(timestring) {
  let [hours, minutes] =
    timestring.split(':');
  hours = parseInt(hours);
  let ampm = hours >= 12 ? 'م' : 'ص';
  hours = hours % 12;
  let hours12 = hours ? hours : 12;
  return hours12 + ":" + minutes + " <span style='font-size: 0.5em;'>" + ampm + "</span>";
}

function populateCities(countryCode) {
  citySelect.innerHTML = "";
  let citiesArray = citiesByCountry[countryCode].cities;
  for (let city of citiesArray) {
    let option = document.createElement("option");
    option.value = city.value;
    option.innerHTML = city.label;
    citySelect.appendChild(option);
  }
}


function getPrayerTimes(country, city) {
  document.getElementById("statusMsg").innerHTML =
    "<div class='loading'>جاري التحميل ....</div>";

  axios
    .get("https://api.aladhan.com/v1/timingsByCity", {
      params: {
        country: country,
        city: city,
      },
    })
    .then(function (response) {
      document.getElementById("statusMsg").innerHTML = "";

      const timings = response.data.data.timings;
      const dateObj = response.data.data.date;

      document.getElementById("fajr").innerHTML = formatTo12Hour(timings.Fajr);
      document.getElementById("shurooq").innerHTML = formatTo12Hour(timings.Sunrise);
      document.getElementById("dhuhr").innerHTML = formatTo12Hour(timings.Dhuhr);
      document.getElementById("asr").innerHTML = formatTo12Hour(timings.Asr);
      document.getElementById("maghrib").innerHTML = formatTo12Hour(timings.Maghrib);
      document.getElementById("isha").innerHTML = formatTo12Hour(timings.Isha);

      const hijri = dateObj.hijri;
      document.getElementById("hijri").innerHTML =
        `${hijri.weekday.ar} ${hijri.day} ${hijri.month.ar} ${hijri.year}`;

      const cityNameAr = citySelect.options[citySelect.selectedIndex].text;
      document.getElementById("currentCity").innerHTML = cityNameAr;

      startCountdown(timings);
    })
    .catch(function (error) {
      console.log(error);
      document.getElementById("statusMsg").innerHTML =
        "<div class='errordata'>حدث خطاء تأكد من اتصالك ب الانترنت ❌</div>";
    });
}


function startCountdown(timings) {
  if (countdownInterval) clearInterval(countdownInterval);

  const prayers = [
    { name: "الفجر", time: timings.Fajr, id: "Fajr" },
    { name: "الشروق", time: timings.Sunrise, id: "Shurooq" },
    { name: "الظهر", time: timings.Dhuhr, id: "Dhuhr" },
    { name: "العصر", time: timings.Asr, id: "Asr" },
    { name: "المغرب", time: timings.Maghrib, id: "Maghrib" },
    { name: "العشاء", time: timings.Isha, id: "Isha" },
  ];


  const prayersData = prayers.map((p) => {
    let [hours, minutes] = p.time.split(" ")[0].split(":");
    return { ...p, hours: parseInt(hours, 10), minutes: parseInt(minutes, 10) };
  });

  changeBackground(prayersData, new Date());


  const dhuhrTitle = document.querySelector("#card-dhuhr h3");
  const nextPrayerNameEl = document.getElementById("nextPrayerName");
  const timeEl = document.getElementById("time");
  const remainingEls = {
    Fajr: document.getElementById("remainingFajr"),
    Shurooq: document.getElementById("remainingShurooq"),
    Dhuhr: document.getElementById("remainingDhuhr"),
    Asr: document.getElementById("remainingAsr"),
    Maghrib: document.getElementById("remainingMaghrib"),
    Isha: document.getElementById("remainingIsha")
  };

  countdownInterval = setInterval(() => {
    let now = new Date();


    let isFriday = now.getDay() === 5;
    let dhuhrName = isFriday ? "الجمعة" : "الظهر";
    prayersData[2].name = dhuhrName;

    if (dhuhrTitle && dhuhrTitle.innerHTML !== dhuhrName) {
      dhuhrTitle.innerHTML = dhuhrName;
    }

    let nextPrayer = null;

    prayersData.forEach((prayer) => {
      let prayerDate = new Date();
      prayerDate.setHours(prayer.hours, prayer.minutes, 0, 0);


      if (prayerDate < now) {
        prayerDate.setDate(prayerDate.getDate() + 1);
      }

      if (!nextPrayer || prayerDate < nextPrayer.date) {

        nextPrayer = { ...prayer, date: prayerDate };
      }

      let diff = prayerDate - now;

      remainingEls[prayer.id].innerHTML = formatTimeDiff(diff);
    });


    if (!nextPrayer) {
      let fajrDate = new Date();
      fajrDate.setHours(prayersData[0].hours, prayersData[0].minutes, 0, 0);
      fajrDate.setDate(fajrDate.getDate() + 1);
      nextPrayer = { ...prayersData[0], date: fajrDate };
    }

    let diffNext = nextPrayer.date - now;
    nextPrayerNameEl.innerHTML = nextPrayer.name;
    timeEl.innerHTML = formatTimeDiff(diffNext);


    changeBackground(prayersData, now);
  }, 1000);
}


populateCountries();


populateCities(countrySelect.value);


function fetchLocationByIP() {
  axios
    .get("https://get.geojs.io/v1/ip/geo.json")
    .then(function (response) {
      const data = response.data;
      const countryCode = data.country_code;
      const cityName = data.city;

      if (citiesByCountry[countryCode]) {
        countrySelect.value = countryCode;
        populateCities(countryCode);

        const citiesArray = citiesByCountry[countryCode].cities;
        const matchedCity = citiesArray.find(
          (c) =>
            c.value
              .toLowerCase()
              .includes(cityName.toLowerCase().replace(/[^a-z]/g, "")) ||
            cityName
              .toLowerCase()
              .includes(c.value.toLowerCase().replace(/[^a-z]/g, "")),
        );

        if (matchedCity) {
          citySelect.value = matchedCity.value;
        }
      }

      getPrayerTimes(countrySelect.value, citySelect.value);
    })
    .catch(function (error) {
      console.log("____", error);
      getPrayerTimes(countrySelect.value, citySelect.value);
    });
}

fetchLocationByIP();

countrySelect.addEventListener("change", function () {
  populateCities(this.value);
  getPrayerTimes(this.value, citySelect.value);
});

citySelect.addEventListener("change", function () {
  getPrayerTimes(countrySelect.value, this.value);
});


function updateOnlineStatus() {
  if (navigator.onLine) {
    document.getElementById("statusMsg").innerHTML = "";

    getPrayerTimes(countrySelect.value, citySelect.value);
  }
}



window.addEventListener("online", updateOnlineStatus);
window.addEventListener("offline", updateOnlineStatus);


if (!navigator.onLine) {
  updateOnlineStatus();
}

let currentPeriod = "";


function changeBackground(prayersData, now = new Date()) {

  let fajrDate = new Date(); fajrDate.setHours(prayersData[0].hours, prayersData[0].minutes, 0, 0);
  let shurooqDate = new Date(); shurooqDate.setHours(prayersData[1].hours, prayersData[1].minutes, 0, 0);
  let asrDate = new Date(); asrDate.setHours(prayersData[3].hours, prayersData[3].minutes, 0, 0);
  let maghribDate = new Date(); maghribDate.setHours(prayersData[4].hours, prayersData[4].minutes, 0, 0);

  let paje = document.getElementById("paje") || document.body;

  let newPeriod = "";

  if (now >= maghribDate || now < fajrDate) {
    newPeriod = "night";
  } else if (now >= fajrDate && now < shurooqDate) {
    newPeriod = "morning";
  } else if (now >= shurooqDate && now < asrDate) {
    newPeriod = "day";
  } else if (now >= asrDate && now < maghribDate) {
    newPeriod = "evening";
  }

  if (currentPeriod !== newPeriod) {
    currentPeriod = newPeriod;


    paje.classList.remove("bg-moon", "bg-sun", "bg-sunrise", "bg-sunset");
    document.body.classList.remove(
      "period-night",
      "period-morning",
      "period-day",
      "period-evening",
      "loading-state"
    );

    if (newPeriod === "night") {
      paje.classList.add("bg-moon");
      document.body.classList.add("period-night");
    } else if (newPeriod === "morning") {
      paje.classList.add("bg-sunrise");
      document.body.classList.add("period-morning");
    } else if (newPeriod === "day") {
      paje.classList.add("bg-sun");
      document.body.classList.add("period-day");
    } else if (newPeriod === "evening") {
      paje.classList.add("bg-sunset");
      document.body.classList.add("period-evening");
    }
  }
}
