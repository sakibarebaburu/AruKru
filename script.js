let selectedPurpose = "";
let selectedTime = "";

let map;
let marker;
let directionsService;
let directionsRenderer;

let placeResults = [];
let lastPlaceIndex = -1;

const homePage = document.getElementById("homePage");
const selectPage = document.getElementById("selectPage");
const mapPage = document.getElementById("mapPage");

// STARTボタン
document.getElementById("startBtn").addEventListener("click", function () {

    homePage.style.display = "none";
    selectPage.style.display = "block";

});

// =====================
// やりたいこと
// =====================

const purposeButtons = document.querySelectorAll(".purpose-btn");

purposeButtons.forEach(button => {

    button.addEventListener("click", function () {

        purposeButtons.forEach(btn => {
            btn.classList.remove("selected");
        });

        this.classList.add("selected");

        selectedPurpose = this.dataset.purpose;

    });

});

// =====================
// 移動時間
// =====================

const timeButtons = document.querySelectorAll(".time-btn");

timeButtons.forEach(button => {

    button.addEventListener("click", function () {

        timeButtons.forEach(btn => {
            btn.classList.remove("selected");
        });

        this.classList.add("selected");

        selectedTime = this.dataset.time;

    });

});

// =====================
// ルート検索
// =====================

document.getElementById("searchBtn").addEventListener("click", function () {

    if (selectedPurpose === "") {
        alert("やりたいことを選択してください。");
        return;
    }

    if (selectedTime === "") {
        alert("移動にかかる時間を選択してください。");
        return;
    }

    selectPage.style.display = "none";
    mapPage.style.display = "block";

    getLocation();

});

// =====================
// 条件変更
// =====================

document.getElementById("backBtn").addEventListener("click", function () {

    mapPage.style.display = "none";
    selectPage.style.display = "block";

});

// =====================
// Google Map初期化
// =====================

function initMap() {

    map = new google.maps.Map(document.getElementById("map"), {
        center: {
            lat: 35.681236,
            lng: 139.767125
        },
        zoom: 15
    });

    directionsService = new google.maps.DirectionsService();

    directionsRenderer = new google.maps.DirectionsRenderer({
        map: map
    });

}

// =====================
// 現在地取得
// =====================

function getLocation() {

    if (!navigator.geolocation) {
        alert("位置情報が取得できません。");
        return;
    }

    navigator.geolocation.getCurrentPosition(

        function(position){

            const current = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
            };

            map.setCenter(current);

            if(marker){
                marker.setMap(null);
            }

            marker = new google.maps.Marker({
                position: current,
                map: map,
                title: "現在地"
            });

            searchPlace(current);

        },

        function(error){

            alert("現在地を取得できませんでした。");

        }

    );

}

// =====================
// 周辺スポット検索
// =====================

function searchPlace(position){

    let keyword = "";

    switch(selectedPurpose){

        case "nature":
            keyword = "公園";
            break;

        case "cafe":
            keyword = "カフェ";
            break;

        case "gourmet":
            keyword = "レストラン";
            break;

        case "view":
            keyword = "展望台";
            break;

        case "tour":
            keyword = "観光";
            break;

        case "shopping":
            keyword = "ショッピングモール";
            break;

    }

    const service = new google.maps.places.PlacesService(map);

    service.nearbySearch({

        location: position,
        radius: Number(selectedTime) * 80,
        keyword: keyword

    }, callback);

}

// =====================
// 検索結果
// =====================

function callback(results, status) {

    if (status !== google.maps.places.PlacesServiceStatus.OK || results.length === 0) {
        alert("目的地が見つかりませんでした。");
        return;
    }

    placeResults = results;

    let randomIndex;

    if (results.length === 1) {

        randomIndex = 0;

    } else {

        do {

            randomIndex = Math.floor(Math.random() * results.length);

        } while (randomIndex === lastPlaceIndex);

    }

    lastPlaceIndex = randomIndex;

    const place = results[randomIndex];

    document.getElementById("placeName").textContent =
        "目的地：" + place.name;

    directionsService.route({

        origin: marker.getPosition(),

        destination: place.geometry.location,

        travelMode: google.maps.TravelMode.WALKING

    }, function(result, status){

        if(status === google.maps.DirectionsStatus.OK){

            directionsRenderer.setDirections(result);

            const leg = result.routes[0].legs[0];

            document.getElementById("distance").textContent =
                "距離：" + leg.distance.text;

            document.getElementById("duration").textContent =
                "徒歩時間：" + leg.duration.text;

        }else{

            alert("ルートを作成できませんでした。");

        }

    });

}

// =====================
// 別のルート
// =====================

document.getElementById("retryBtn").addEventListener("click", function(){

    if(placeResults.length > 0){

        callback(placeResults, google.maps.places.PlacesServiceStatus.OK);

    }else{

        getLocation();

    }

});