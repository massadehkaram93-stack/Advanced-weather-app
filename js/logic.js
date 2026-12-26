import { render } from './render.js' ;

async function search (input , cityName) {
    const entranslator = new Intl.DisplayNames(['en'], { type: 'region' });
    let theDropDown = document.querySelector(".drop-down");
    let url = `http://api.openweathermap.org/geo/1.0/direct?q=${input.value}&limit=5&appid=3a144845b4bc36b43f4a48ae44eb8d12`;
    try {
        let favoriteCitys = JSON.parse(localStorage.getItem("favoriteCitys") || "[]");
        let locations = await fetch(url) ;
        let Data = await locations.json(); 

        let namesArr = Data.map(city => {
            return `<span class="country Rlocation">${entranslator.of(city.country)}</span>,
                    <span class="city Rlocation">${city.name}</span>
                    ` ;
        });

        theDropDown.innerHTML = `` ;
        
        if (namesArr.length != 0) {
            let favoriteBtnClass = "" ;
            for (let i=0; i<namesArr.length; i++) {
                if (favoriteCitys.includes(Data[i].name)) {
                    favoriteBtnClass = "favorite-btn active";
                }   else {
                    favoriteBtnClass = "favorite-btn";
                }

                theDropDown.insertAdjacentHTML('beforeend', `
                    <div class="result-location">
                        <div class="name">${namesArr[i]}</div>
                        <button class="${favoriteBtnClass}">❤</button>
                    </div>`);            
            }
        }   else {
            theDropDown.appendChild(`<div class="result-location">The City Not Found</div>`);
        }

        return Data ;

    } catch (error) {
        theDropDown.innerHTML = `` ;
        theDropDown.innerHTML = (`<div class="result-location">Erorr Please Try Again</div>`);
    }

    let searchBox = document.querySelector(".search-box");
    let dropDown = document.querySelector(".drop-down");
    calcALocationForDropDown(dropDown , searchBox);
}

async function getData (cityName , countryName , storageKey , lang) {
    let url = `http://api.openweathermap.org/geo/1.0/direct?q=${cityName},${countryName}&limit=1&appid=3a144845b4bc36b43f4a48ae44eb8d12`;
    try {
        if (storageKey === "current") {
            console.log(lang);
        }
        let locations = await fetch(url) ;
        let Data = await locations.json() ;


        getDataWithLines(Data[0].lat , Data[0].lon , storageKey , lang , Data[0].name);

    } catch (error) {
        console.log("The Fetch Faild ");
        return null ;
    }
}

function storeTheData (Data , Key) {
    const storage = {
        "current" : () => sessionStorage.setItem("currentData" , JSON.stringify(Data)) ,
        "favorite" : () => {
            let currentFavoriteCitys =  JSON.parse(localStorage.getItem("favoriteCitys")  || "[]");
            let oldData = JSON.parse(sessionStorage.getItem("favoriteCitysData") || "[]");

            let allData = oldData.filter((city) => city.cityName !== Data.cityName); 

            allData = [...allData , Data] ;

            let cleanData = allData.filter((city) => {
                return currentFavoriteCitys.some((favCity) => {
                    if (favCity.toLowerCase() === city.cityName.toLowerCase()) {
                        return city ;
                    }
                });
            });

            sessionStorage.setItem("favoriteCitysData" , JSON.stringify(cleanData));
        },
    };

    storage[Key] () ;
}

async function getDataWithLines ( latitude , longitude , storageKey, lang , favoriteCityName) {
    const entranslator = new Intl.DisplayNames(['en'], { type: 'region' });
    let namesUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=3a144845b4bc36b43f4a48ae44eb8d12&units=metric`;
    let mainUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,precipitation,pressure_msl,is_day,apparent_temperature,wind_speed_10m,uv_index,weather_code&hourly=visibility,pressure_msl,relative_humidity_2m,temperature_2m,precipitation_probability,wind_speed_10m,weather_code,apparent_temperature,uv_index,is_day&daily=temperature_2m_min,temperature_2m_max,precipitation_probability_max,wind_speed_10m_max,weather_code&forecast_days=16&timezone=auto`;

    let filteredData ;

    try {

        let namesApi = await fetch(namesUrl) ;
        let names = await namesApi.json(); 

        let mainApi = await fetch(mainUrl) ;
        let Data = await mainApi.json();

        let days = [] ;

        for (let i=0; i<16; i++) {
            let theDay = new Date(Data.daily.time[i]) ;

            let day = {
                maxHeat : Data.daily.temperature_2m_max[i] ,
                minHeat :  Data.daily.temperature_2m_min[i] ,
                monthDate : Data.daily.time[i].slice(-5 , -3) ,
                dayDate : Data.daily.time[i].slice(-2) ,
                DayName : theDay.toLocaleDateString('en-US', { weekday: 'long' }) ,
                icon : Data.daily.weather_code[i] ,
            }
            days.push(day) ;
        }

        let hours = [] ;
        let theTimeNow = parseInt(Data.current.time.split('T')[1].split(':')[0]); 
        let tempUvIndex = Data.hourly.uv_index[theTimeNow + 1] ;

        for (let i=theTimeNow; i<24; i++) {
            let hour = {
                heat : Math.round(Data.hourly.temperature_2m[i]),
                windSpeed : Math.round(Data.hourly.wind_speed_10m[i]),
                time : i ,
                icon : Data.hourly.weather_code[i] ,
            }
            hours.push(hour) ;
        }

        let theCityName ;

        if (favoriteCityName) {
            theCityName = favoriteCityName ;
        }   else {
            theCityName =  names.name ;
        }

        filteredData = {
            lat : latitude ,
            lon : longitude ,
            cityName: theCityName,
            country: entranslator.of(names.sys.country) ,
            heat: Math.round(Data.current.temperature_2m),
            feelsLikes: Math.round(Data.current.apparent_temperature),
            maxHeat: Math.round(Data.daily.temperature_2m_max[0]) ,
            minHeat: Math.round(Data.daily.temperature_2m_min[0])  ,
            wind: Math.round(Data.current.wind_speed_10m) ,
            pressure: Math.round(Data.current.pressure_msl) ,
            humidity: Data.current.relative_humidity_2m ,
            visibility: ( Data.hourly.visibility[0] / 1000 ) ,
            precipitation : Data.current.precipitation ,
            uvIndex : tempUvIndex ,
            isDay : Data.current.is_day ,
            currentIcon : Data.current.weather_code  ,
            mainText: names.weather[0].main , 
            weeksData : [
                ...days
            ],
            hoursOfTheDay : [
                ...hours
            ],
            currentTime : theTimeNow ,
        }

        storeTheData(filteredData , storageKey);

        if (storageKey === "current") {
            render.renderHomePage(filteredData , lang);
            let homeLi = document.querySelector(".home-li");
            render.manageAllLi(homeLi);
        }

    } catch (error) {
        console.log("The Fetch Faild ");
        return null ;
    }
    
}

function calcALocationForDropDown (dropDown , searchBox) {
    let rect = searchBox.getBoundingClientRect() ;

    let Bottom = rect.bottom + 15 ;    
    dropDown.style.top = `${Bottom}px`;
}

export const logic = {
    getLocation : (input) => {
        search(input);
    },

    getData : (cityName , countryName , storageKey , lang) => {
        getData(cityName , countryName , storageKey , lang);
    },

    getDataWhithLines : ( latitude , longitude , storageKey , lang , favoriteCityName) => {
        getDataWithLines ( latitude , longitude , storageKey , lang  , favoriteCityName);
    },

    calc : ( dropDown , searchBox ) => {
        calcALocationForDropDown(dropDown , searchBox);
    },
    
    manageAddToFavoritesCitys : (favoriteBtn) => {
        let currentFavoriteCitys = JSON.parse(localStorage.getItem("favoriteCitys")  || "[]");
        let newCity = favoriteBtn.closest(".result-location").querySelector(".name").innerText.split(',')[1].slice(1).replace("`" , "") ;

        if (!favoriteBtn.classList.contains("active")) {
            favoriteBtn.classList.add("active");
            currentFavoriteCitys.push(newCity);
            localStorage.setItem("favoriteCitys" , JSON.stringify(currentFavoriteCitys) ) ;
        }   else {
            favoriteBtn.classList.remove("active");
            currentFavoriteCitys = currentFavoriteCitys.filter((city) => {
                if (city != newCity) {
                    return city ;
                }
            });
            localStorage.setItem("favoriteCitys" , JSON.stringify(currentFavoriteCitys) ) ;
        }
    }
}