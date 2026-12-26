import { logic } from './logic.js' ;
import { render } from './render.js' ;

let lang = localStorage.getItem("lang") || "en";
let darkMode = localStorage.getItem("mode") || false ;
let uiOverlay = document.querySelector(".ui-overlay");


if (lang === "ar") {
    document.body.classList.add("ar");
}

if (darkMode) {
    document.body.classList.add("dark");
}

let latitude  ;
let longitude ;

navigator.geolocation.getCurrentPosition (
    (position) => {
        latitude = position.coords.latitude ;
        longitude = position.coords.longitude ;
        logic.getDataWhithLines( latitude , longitude , "current" , lang);
    }
);

function getFavoriteCitysData () {
    let currentFavoriteCitys =  JSON.parse(localStorage.getItem("favoriteCitys")  || "[]");
    let currentFavoriteCitysData = JSON.parse(sessionStorage.getItem("favoriteCitysData")  || "[]");

    for (let i=0; i<currentFavoriteCitys.length; i++) {
        logic.getData(currentFavoriteCitys[i] , "" , "favorite" , lang , currentFavoriteCitys[i]);
    };
}

getFavoriteCitysData();

function renderLis (lang) {
    render.renderLis(lang);
}

renderLis(lang);

const moveLi = {
    "home-li" : () => {
        let lang = localStorage.getItem("lang") || "en";
        let currentData = JSON.parse(sessionStorage.getItem("currentData")) ;
        render.renderHomePage(currentData , lang);
    } ,

    "16-Day-li" : () => {
        let lang = localStorage.getItem("lang") || "en";
        let currentData = JSON.parse(sessionStorage.getItem("currentData")) ;
        render.render16DayPage(currentData , lang);
    } ,

    "hourly-li" : () => {
        let lang = localStorage.getItem("lang") || "en";
        let currentData = JSON.parse(sessionStorage.getItem("currentData")) ;
        render.renderHourlyPage(currentData , lang);
    } ,

    "favorites-li" : () => {
        getFavoriteCitysData();  
        let lang = localStorage.getItem("lang") || "en";  
        let currentData = JSON.parse(sessionStorage.getItem("currentData")) ;
        render.renderFavoritesPage(currentData , lang);
    } ,

    "map-li" : () => {
        let currentData = JSON.parse(sessionStorage.getItem("currentData")) ;
        render.renderMapPage(currentData );
    },

    "settings-li" : () => {
        let lang = localStorage.getItem("lang") || "en";
        render.renderSettingsPage(lang , darkMode);
    }
}

function manageMoveLi (li) {
    render.manageAllLi(li) ;
    
    for (let className of li.classList ) {
        if (moveLi[className]) {
            moveLi[className] () ;
            break ;
        }
    }
}

function manageMode () {
    let darkMode ;
    let checkBox = document.querySelector(".mode-input");
    if (checkBox.checked) {
        document.body.classList.remove("dark")
        darkMode = false ;
    }  else {
        document.body.classList.add("dark")
        darkMode =  true ;
    }
    localStorage.setItem("mode" , darkMode);
}

function changeLanguage (btn) {
    let lang = localStorage.getItem("lang") || "en";
    if (btn.classList.contains("ar") && lang=="en") {
        console.log(btn.classList); 
        console.log(lang); 
        render.changeLanguage(btn , lang);
    }   else if (btn.classList.contains("en") && lang=="ar") {
        console.log(btn.classList); 
        console.log(lang); 
        render.changeLanguage(btn , lang);
    }
}

function manageActiveHumbargerMenu () {
    let humbargerMenu = document.querySelector(".humbarger-menu");
    let uiOverlay = document.querySelector(".ui-overlay");
    let humbargerMenuBtn = document.querySelector(".humbarger-menu-btn");
    let humbargerMenuBtnDivs = document.querySelectorAll(".humbarger-menu-btn div");

    if (humbargerMenu.classList.contains("open")) {
            uiOverlay.classList.remove("active");
            humbargerMenu.classList.remove("open")
            humbargerMenuBtnDivs.forEach((div) => {
                div.classList.remove("open");
            });
            humbargerMenuBtn.classList.remove("open");
        }   else {
            uiOverlay.classList.add("active");
            humbargerMenu.classList.add("open")
            humbargerMenuBtnDivs.forEach((div) => {
                div.classList.add("open");
            });
            humbargerMenuBtn.classList.add("open");
        }
}

const clicks = {
    "move-li" : (li) => manageMoveLi(li) ,
    "move-svg" : (svg) => manageMoveLi(svg.closest("li")) ,

    "result-location" : (result) => {
        let cityName = result.querySelector(".city").innerText;
        let countryName = result.querySelector(".country").innerText;
        logic.getData(cityName , countryName , "current" , lang) ;
        let homeLi = document.querySelector("home-li");
        manageMoveLi(homeLi);
    } ,
    "Rlocation" : (result) => {
        let main = result.closest(".result-location");
        let cityName = main.querySelector(".city").innerText;
        let countryName = main.querySelector(".country").innerText;
        logic.getData(cityName , countryName , "current" , lang) ;
    },

    "favorite-btn" : (btn) => {
        logic.manageAddToFavoritesCitys(btn);
        getFavoriteCitysData();
    },
    "favorite" : (card) => {
        let language = localStorage.getItem("lang") || "en" ;
        if (!card.classList.contains("day-card")) {
            card = card.closest(".day-card") ;
        }

        let countryName =  card.querySelector(".country").innerText;
        let cityName = card.querySelector(".city").innerText;
        console.log(language);
        logic.getData(cityName , countryName , "current" , "en") ;
    },

    "en-lang-btn" : (btn) => changeLanguage(btn),
    "ar-lang-btn" : (btn) => changeLanguage(btn),
        
    "mode" : () => manageMode() ,
    "moon" :  () => manageMode() ,
    "sun" :  () => manageMode() ,
    "slider" : () => manageMode() ,  
    
    "humbarger-menu-btn" : manageActiveHumbargerMenu ,
    "first" : manageActiveHumbargerMenu ,
    "middle" : manageActiveHumbargerMenu ,
    "last" : manageActiveHumbargerMenu ,
};

window.addEventListener("click" , (e) => {    
    for (let className of e.target.classList) {
        if (clicks[className]) {
            clicks[className] (e.target) ;
            break ;
        }
    }

    if (!document.querySelector(".main-section").classList.contains("map") && !document.querySelector(".main-section").classList.contains("settings")) {
        if (e.target.classList.contains("drop-down")) {
        document.querySelector(".drop-down").classList.add("show");
        }   else if (!e.target.classList.contains("search-input")) {
            document.querySelector(".drop-down").classList.remove("show");
        }
    }

    if (e.target.classList.contains("search-input")) {
        if (e.target.value.length >= 2) {
            document.querySelector(".drop-down").classList.add("show");
        }  else {
            document.querySelector(".drop-down").classList.remove("show");
        }
    }
});

window.addEventListener("input" , (e) => {
    let searchInput = document.querySelector(".search-box .search-input");
    let theDropDown = document.querySelector(".drop-down");

    if (!document.querySelector(".main-section").classList.contains("map") && !document.querySelector(".main-section").classList.contains("settings")) {
        if (e.target.classList.contains("search-input")) {
            if (searchInput.value.length != 0) { 
                if (searchInput.value.length >= 2) {
                    theDropDown.classList.add("show");
                }
                setTimeout(()=> {
                    logic.getLocation(searchInput , searchInput.value);
                }, 200);
            }   else {
                theDropDown.classList.remove("show");
            }
        }   else {
            theDropDown.classList.remove("show");
        }
    }
});

uiOverlay.addEventListener("click" , (e) => {    
    manageActiveHumbargerMenu();
});