import { leaflet } from './leaflet.js';
import { logic } from './logic.js' ;

const weatherIcons = {
    0: { day: "#sunny-icon-svg", night: "#clearnight-icon-svg" },                     // صافي
    1: { day: "#partlycloudy-icon-svg", night: "#cloudynight-icon-svg" },             // صافي غالباً
    2: { day: "#partlycloudy-icon-svg", night: "#cloudynight-icon-svg" },             // غائم جزئياً
    3: { day: "#cloudy-icon-svg", night: "#cloudy-icon-svg" },                         // غائم كلياً
    45: { day: "#fog-icon-svg", night: "#fog-icon-svg" },                             // ضباب
    48: { day: "#fog-icon-svg", night: "#fog-icon-svg" },                             // ضباب جليدي
    51: { day: "#drizzle-icon-svg", night: "#drizzle-icon-svg" },                     // رذاذ خفيف
    53: { day: "#drizzle-icon-svg", night: "#drizzle-icon-svg" },                     // رذاذ متوسط
    55: { day: "#drizzle-icon-svg", night: "#drizzle-icon-svg" },                     // رذاذ كثيف
    56: { day: "#freezing-drizzle-light-svg", night: "#freezing-drizzle-light-svg" }, // الرذاذ المتجمد الخفيف 
    57: { day: "#freezing-drizzle-dense-svg", night: "#freezing-drizzle-dense-svg" }, // الرذاذ المتجمد الكثيف
    61: { day: "#rain-icon-svg", night: "#rain-icon-svg" },                           // مطر خفيف
    63: { day: "#rain-icon-svg", night: "#rain-icon-svg" },                           // مطر متوسط
    65: { day: "#rain-icon-svg", night: "#rain-icon-svg" },                           // مطر غزير
    66: { day: "#rain-icon-svg", night: "#rain-icon-svg" },                           // مطر متجمد خفيف
    67: { day: "#rain-icon-svg", night: "#rain-icon-svg" },                           // مطر متجمد غزير
    71: { day: "#snow-icon-svg", night: "#snow-icon-svg" },                           // ثلج خفيف
    73: { day: "#snow-icon-svg", night: "#snow-icon-svg" },                           // ثلج متوسط
    75: { day: "#snow-icon-svg", night: "#snow-icon-svg" },                           // ثلج كثيف
    77: { day: "#snow-icon-svg", night: "#snow-icon-svg" },                           // حبيبات ثلجية
    80: { day: "#drizzle-icon-svg", night: "#drizzle-icon-svg" },                     // زخات مطر خفيفة
    81: { day: "#rain-icon-svg", night: "#rain-icon-svg" },                           // زخات مطر متوسطة
    82: { day: "#rain-icon-svg", night: "#rain-icon-svg" },                           // زخات مطر عنيفة
    85: { day: "#snow-icon-svg", night: "#snow-icon-svg" },                           // زخات ثلج خفيفة
    86: { day: "#snow-icon-svg", night: "#snow-icon-svg" },                           // زخات ثلج غزيرة
    95: { day: "#thunderstorm-icon-svg", night: "#thunderstorm-icon-svg" },           // عاصفة رعدية
    96: { day: "#thunderstorm-icon-svg", night: "#thunderstorm-icon-svg" },           // عاصفة رعدية مع برد خفيف
    99: { day: "#thunderstorm-icon-svg", night: "#thunderstorm-icon-svg" }            // عاصفة رعدية مع برد كثيف
};

const Days = {
    "Sunday" : "الاحد",
    "Monday" : "الأثنين",
    "Tuesday" : "الثلاثاء",
    "Wednesday" : "الأربعاء",
    "Thursday" : "الخميس",
    "Friday" : "الجمعة",
    "Saturday" : "السبت",
}

function TranslatingTheDays (Day , lang) {
    if (lang == "ar") {
        return Days[Day];
    }  
    return Day
}

const lang = {
    en : {
        lis : {
            Home : "Home",
            Days : "Days",
            Hours : "Hourly",
            Favorites : "Favorites",
            Map : "Map",
            Settings : "Settings"
        },

        homePage : {
            searchInputPlaceHolder : "Search..",
            feelLike :"Feels Like",
            iconsName : [
                "wind", "pressure" , "humidity" ,
                "visibility" , "precipitation" , "uv"
            ],
        }
    },

    ar : {
        lis : {
            Home : "القائمة الرئيسة",
            Days : "الأيام",
            Hours : "الساعات",
            Favorites : "المفضلة",
            Map : "الخريطة",
            Settings : "الإعدادات"
        },

        homePage : {
            searchInputPlaceHolder : "أبحث..",
            feelLike :"المحسوسة",
            iconsName : [
                "الرياح", "الضغط الجوي" , "الرطوبة" ,
                "الرؤية" , "الأمطار و الثلوج" , "الأشعة فوق البنفسجية"
            ],
        }
    },
}

let mainSection = document.querySelector(".main-section");

export const render = {
    renderLis: (Llang) => {
        let language = lang[Llang];

        document.querySelector("li.home-li span").innerHTML = language.lis.Home;
        document.querySelector("li.Days-li span").innerHTML = language.lis.Days;
        document.querySelector("li.hourly-li span").innerHTML = language.lis.Hours;
        document.querySelector("li.favorites-li span").innerHTML = language.lis.Favorites;
        document.querySelector("li.map-li span").innerHTML = language.lis.Map;
        document.querySelector("li.settings-li span").innerHTML = language.lis.Settings;

    },

    manageAllLi : (li) => { 
        let allLis = Array.from(li.closest("ul").children) ;

        allLis.forEach(li => {
            li.classList.remove("active");
        });

        li.classList.add("active");
    },

    changeLanguage : (btn , language) => {
        let allbtns = Array.from(btn.closest(".btn-box").children) ;

        allbtns.forEach(btn => {
            btn.classList.remove("active");
        });

        btn.classList.add("active");

        let lang ;

        if (language == "en") {
            lang = "ar";
            document.body.classList.add("ar");
        }   else {
            lang = "en";
            document.body.classList.remove("ar");
        }

        localStorage.setItem("lang" , lang);

        render.renderSettingsPage(lang);
        render.renderLis(lang);
    },

    renderHomePage : (weatherData , currentlang) => {
        let language = lang[currentlang];
        mainSection.classList.add("home");
        mainSection.classList.remove("days");
        mainSection.classList.remove("hourly");
        mainSection.classList.remove("favorite");
        mainSection.classList.remove("map");
        mainSection.classList.remove("settings");

        let icon ;

        if (weatherData.isDay === 1) {
            icon = weatherIcons[weatherData.currentIcon].day ;
        }   else {
            icon = weatherIcons[weatherData.currentIcon].night ;
        }


        mainSection.innerHTML = `
                <div class="search-box">
                    <svg width="24" height="24" class="move-svg">
                        <use href="#search-svg" class="move-svg"></use>
                    </svg>
                    <input type="text" class="search-input" placeHolder="${language.homePage.searchInputPlaceHolder}">
                </div>

                <div class="drop-down">
                    
                </div>
                    
                <div class="location">
                    <span class="country">${weatherData.country}</span>,
                    <span class="city">${weatherData.cityName}</span>
                </div>

                <div class="heat-box">
                    <span class="condition">${weatherData.mainText}</span>
                    <span class="heat">${weatherData.heat}&deg;C</span>
                    <span class="icon">
                        <svg width="60" height="50">
                            <use href="${icon}"></use>
                        </svg>
                    </span>
                </div>

                <div class="max-min-heat">
                    <svg width="30" height="30">
                        <use href="#arrowup-svg"></use>
                    </svg>
                    <span class="height-heat">${weatherData.maxHeat}&deg;C</span> 
                    <span class="the-border"> / </span> 
                    <span class="lower-heat">${weatherData.minHeat}&deg;C</span>
                    <svg width="30" height="30">
                        <use href="#arrowdown-svg"></use>
                    </svg>
                </div>

                <div class="feel-like"><span>${language.homePage.feelLike}</span>${weatherData.feelsLikes}&deg;C</div>
                
                <div class="informaition-box">
                    <div class="card">
                        <div class="icon">
                            <svg width="50" height="35">
                                <use href="#wind-svg"></use>
                            </svg>
                        </div>
                        <div class="information"><span>${weatherData.wind}</span> km/h</div>
                        <div class="icon-name">${language.homePage.iconsName[0]}</div>
                    </div>

                    <div class="card">
                        <div class="icon">
                            <svg width="50" height="35">
                                <use href="#pressure-svg"></use>
                            </svg>
                        </div>
                        <div class="information"><span>${weatherData.pressure}</span> hPa</div>
                        <div class="icon-name">${language.homePage.iconsName[1]}</div>
                    </div>

                    <div class="card">
                        <div class="icon">
                            <svg width="50" height="35">
                                <use href="#humidity-svg"></use>
                            </svg>
                        </div>
                        <div class="information"><span>${weatherData.humidity}</span> %</div>
                        <div class="icon-name">${language.homePage.iconsName[2]}</div>
                    </div>

                    <div class="card">
                        <div class="icon">
                            <svg width="50" height="35">
                                <use href="#visibility-svg"></use>
                            </svg>
                        </div>
                        <div class="information"><span>${weatherData.visibility}</span> KM</div>
                        <div class="icon-name">${language.homePage.iconsName[3]}</div>
                    </div>

                    <div class="card">
                        <div class="icon">
                            <svg width="50" height="35">
                                <use href="#precipitation-svg"></use>
                            </svg>
                        </div>
                        <div class="information"><span>${weatherData.precipitation}</span> %</div>
                        <div class="icon-name">${language.homePage.iconsName[4]}</div>
                    </div>

                    <div class="card">
                        <div class="icon">
                            <svg width="50" height="35">
                                <use href="#uv-svg"></use>
                            </svg>
                        </div>
                        <div class="information"><span>${weatherData.uvIndex}</span></div>
                        <div class="icon-name">${language.homePage.iconsName[5]}</div>
                    </div>
                </div>
                `;

    let searchBox = document.querySelector(".search-box");
    let dropDown = document.querySelector(".drop-down");
    logic.calc(dropDown , searchBox);
    },

    render16DayPage : (weatherData , currentlang) => {
        let language = lang[currentlang];
        mainSection.classList.remove("home");
        mainSection.classList.add("days");
        mainSection.classList.remove("hourly");
        mainSection.classList.remove("favorite");
        mainSection.classList.remove("map");
        mainSection.classList.remove("settings");

        let daysCards ;

        daysCards = weatherData.weeksData.map((day) => {
            let icon = (weatherIcons[day.icon] && weatherIcons[day.icon].day) ? weatherIcons[day.icon].day : "#sunny-icon-svg";


            return `<div class="day-card">
        <span class="name">${TranslatingTheDays( day.DayName , currentlang)}</span>
        
                        <div class="date">
                            <span class="day">${day.dayDate}</span>
                            <span class="border">/</span>
                            <span class="month">${day.monthDate}</span>
                        </div>
        
                        <div class="max-min-heat-day-card">
                            <svg width="24" height="24">
                                <use href="#arrowup-svg"></use>
                            </svg>
                            <span class="height-heat">${day.maxHeat}&deg;C</span> 
                            <span class="the-border"> / </span> 
                            <span class="lower-heat">${day.minHeat}&deg;C</span>
                            <svg width="24" height="24">
                                <use href="#arrowdown-svg"></use>
                            </svg>
                        </div>

                        <svg width="30" height="30">
                            <use href="${icon}"></use>
                        </svg>

                    </div>`
        }).join("");

        mainSection.classList.remove("favorite");

        mainSection.innerHTML = `
                <div class="search-box">
                    <svg width="24" height="24" class="move-svg">
                        <use href="#search-svg" class="move-svg"></use>
                    </svg>
                    <input type="text" class="search-input" placeHolder="${language.homePage.searchInputPlaceHolder}">
                </div>

                <div class="drop-down">
                    
                </div>

                <div class="location">
                    <span class="country">${weatherData.country}</span>,
                    <span class="city">${weatherData.cityName}</span>
                </div>

                <div class="card-space"> ${daysCards} </div>

                `;

        let searchBox = document.querySelector(".search-box");
        let dropDown = document.querySelector(".drop-down");
        logic.calc(dropDown , searchBox);
    },

    renderHourlyPage : (weatherData , currentlang) => {
        let language = lang[currentlang];
        mainSection.classList.remove("home");
        mainSection.classList.remove("days");
        mainSection.classList.add("hourly");
        mainSection.classList.remove("favorite");
        mainSection.classList.remove("map");
        mainSection.classList.remove("settings");

        

            weatherData.hoursOfTheDay.forEach((hour, index) => {
                const i = (weatherData.currentTime + index) % 24;
                const isAr = currentlang === "ar";
                const h = i % 12 === 0 ? 12 : i % 12;
                const period = i >= 12 ? (isAr ? "مساءً" : "PM") : (isAr ? "صباحاً" : "AM");

                hour.time = `${h} ${period}`;
            });
            
        let hours = weatherData.hoursOfTheDay.slice(0, 4).map((hour , index) => {
            let isLast = "" ;
            index === 3 ? isLast = "end" : "" ;

            let icon ;

            if (weatherData.isDay === 1) {
                icon = weatherIcons[hour.icon].day ;
            }   else {
                icon = weatherIcons[hour.icon].night ;
            }

            return ` <div class="hour ${isLast}">
                    <div class="card">
                        <div class="heat">${hour.heat}&deg;C</div>
                            <svg width="50" height="50">
                                <use href="${icon}"></use>
                            </svg>
                        </div>

                        <div class="time">${hour.time}</div>
                    </div>`;
        }).join("");

        let cards = weatherData.hoursOfTheDay.map((hour) => {
            let icon ;

            if (weatherData.isDay === 1) {
                icon = weatherIcons[hour.icon].day ;
            }   else {
                icon = weatherIcons[hour.icon].night ;
            }
            
            return `   <div class="day-card">
                        <span class="name">${hour.time}</span>

                        <div class="heat-box">
                            <span class="card-heat">${hour.heat}&deg;C</span>
                            <svg width="30" height="30">
                                <use href="${icon}"></use>
                            </svg>
                        </div>

                        <div class="wind-speed">
                            <svg width="25" height="25">
                                <use href="#wind-svg"></use>
                            </svg>
                            <span>${hour.windSpeed}KM</span>
                        </div>

                    </div> `;
        }).join("");

        mainSection.innerHTML = `<div class="search-box">
                    <svg width="24" height="24" class="move-svg">
                        <use href="#search-svg" class="move-svg"></use>
                    </svg>
                    <input type="text" class="search-input" placeHolder="${language.homePage.searchInputPlaceHolder}">
                </div>

                <div class="drop-down">
                    
                </div>
                                <div class="location">
                                    <span class="country">${weatherData.country}</span>,
                                    <span class="city">${weatherData.cityName}</span>
                                </div>
                                
                                <div class="time-line">
                                    ${hours}
                                </div>

                                <div class="card-space">
                                    ${cards}
                                </div>

                                `;
        let searchBox = document.querySelector(".search-box");
        let dropDown = document.querySelector(".drop-down");
        logic.calc(dropDown , searchBox);
    },

    renderFavoritesPage : (weatherData , currentlang) => {
        let language = lang[currentlang];

        mainSection.classList.remove("home");
        mainSection.classList.remove("days");
        mainSection.classList.remove("hourly");
        mainSection.classList.add("favorite");
        mainSection.classList.remove("map");
        mainSection.classList.remove("settings");


        let currentFavoriteCitysData = JSON.parse(sessionStorage.getItem("favoriteCitysData")  || "[]");
        let cards = currentFavoriteCitysData.map((cityData) => {
            let icon ;

            if (cityData.isDay === 1) {
                icon = weatherIcons[cityData.currentIcon].day ;
            }   else {
                icon = weatherIcons[cityData.currentIcon].night ;
            }

            return `<div class="day-card favorite">
                        <span class="location favorite">
                        <span class="country favorite">${cityData.country}</span>,
                        <span class="city favorite">${cityData.cityName}</span>
                        </span>
            
                        <div class="heat-box favorite">
                            <span class="card-heat favorite">${cityData.heat}&deg;C</span>
                            <svg width="30" height="30" class="favorite">
                                <use href="${icon}" class="favorite"></use>
                            </svg>
                        </div>

                        <div class="max-min-heat-day-card favorite">
                            <svg width="24" height="24" class="favorite">
                                <use href="#arrowup-svg" class="favorite"></use>
                            </svg>
                            <span class="height-heat favorite">${cityData.maxHeat}&deg;C</span> 
                            <span class="the-border favorite"> / </span> 
                            <span class="lower-heat favorite">${cityData.minHeat}&deg;C</span>
                            <svg width="24" height="24" class="favorite">
                                <use href="#arrowdown-svg" class="favorite"></use>
                            </svg>
                        </div>

                    </div>`;
        }).join("");

        mainSection.innerHTML = `<div class="search-box">
                                    <svg width="24" height="24" class="move-svg">
                                        <use href="#search-svg" class="move-svg"></use>
                                    </svg>
                                    <input type="text" class="search-input" placeHolder="${language.homePage.searchInputPlaceHolder}">
                                </div>

                                <div class="drop-down">
                                    
                                </div>

                                <div class="location">
                                    <span class="country">${weatherData.country}</span>,
                                    <span class="city">${weatherData.cityName}</span>
                                </div>
                                
                                <div class="card-space">
                                    ${cards}
                                </div>
                                `;
        let searchBox = document.querySelector(".search-box");
        let dropDown = document.querySelector(".drop-down");
        logic.calc(dropDown , searchBox);
        mainSection.classList.add("favorite");
    },

    renderMapPage : (weatherData) => {
        mainSection.classList.remove("home");
        mainSection.classList.remove("days");
        mainSection.classList.remove("hourly");
        mainSection.classList.remove("favorite");
        mainSection.classList.add("map");
        mainSection.classList.remove("settings");

        mainSection.innerHTML =  `<div id="map"></div>`;

        leaflet.activeMap(weatherData.lat , weatherData.lon);
    },

    renderSettingsPage : (lang , mode) => {
        mainSection.classList.remove("home");
        mainSection.classList.remove("days");
        mainSection.classList.remove("hourly");
        mainSection.classList.remove("favorite");
        mainSection.classList.remove("map");
        mainSection.classList.add("settings");

        let btns ;
        let firstTitle ;
        let scondTitle ;

        if (lang == "ar") {
            firstTitle = "اللغة";
            scondTitle = "الشكل";
            btns = `
                    <button class=" en en-lang-btn">أنجليزي</button>
                    <button class=" ar ar-lang-btn active">عربي</button>
                    `;
        }   else {
            firstTitle = "Language";
            scondTitle = "Mode";
            btns = `
                    <button class=" en en-lang-btn active">English</button>
                    <button class=" ar ar-lang-btn">Arabic</button>
                    `;
        }

        let isItChecked ;
        if (mode) {
            isItChecked = "checked";
        }   else {
            isItChecked = "";
        }

        mainSection.innerHTML =  `
            <section class="card first">
                <h2 class="title">${firstTitle}</h2>
                <div class="btn-box">
                    ${btns}
                </div>
            </section>

            <section class="card">
                <h2 class="title">${scondTitle}</h2>
                <label class="mode">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="moon lucide lucide-moon preview-icon"><path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/></svg>
                    <input type="checkbox" class="mode-input" ${isItChecked}>
                    <div class="slider"></div>
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="sun lucide lucide-sun preview-icon"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
                </label>
            </section>
        `;



    },

}