let map;

function initMap() {
    map = new google.maps.Map(
        document.getElementById("map"),
        {
            center: {
                lat: 35.681236,
                lng: 139.767125
            },
            zoom: 15
        }
    );
}

function getLocation() {

    navigator.geolocation.getCurrentPosition(
        function(position) {

            const pos = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
            };

            map.setCenter(pos);

            new google.maps.Marker({
                position: pos,
                map: map,
                title: "現在地"
            });
        },
        function() {
            alert("位置情報を取得できません。");
        }
    );
}