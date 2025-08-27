console.log("js loaded");

function callApi(){
    fetch(" http://api.weatherapi.com/v1/current.json?key=aef6d3422f3c4f20b3065438251308&q=Badulla&aqi=no")
    .then((response) => response.json())
    .then((data) => {
        console.log(data);
        setDetails(data); 
    });

       

    // let response = await fetch("http://api.weatherapi.com/v1/current.json?key=aef6d3422f3c4f20b3065438251308&q=Badulla&aqi=no")
    // let data = await response.json();
    // console.log(data); 



    
}

function setDetails(countryDetails){
    let cityName = document.getElementById("city_name");
    let mainImage = document.getElementById("weather-icon");
    let countryName = document.getElementById("country_name");

    cityName.innerText = countryDetails.location.name;
    mainImage.src = countryDetails.current.condition.icon;
    countryName.innerText = countryDetails.location.country;

    

}

callApi();


let date = new Date();
formData = {
    "weekday": 'long',
    "month": 'long',
    "year": 'numeric',
    "day": 'numeric'
}

let currenDate = date.toLocaleDateString("en-US",formData);

document.getElementById("date").innerText = currenDate;

let 
