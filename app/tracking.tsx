import * as Notifications from "expo-notifications";
import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  Image,
} from "react-native";
import polyline from "@mapbox/polyline";
import {
  Map,
  Camera,
  ViewAnnotation,
  GeoJSONSource,
  Layer,
} from "@maplibre/maplibre-react-native";


type RegionType = {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
};

type BusLocationType = {
  latitude: number;
  longitude: number;
  speed: number;
};
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});
export default function TrackingScreen({
  route,
}: {
  route: any;
}) {
  const { busId } = route.params;

  console.log("Bus ID:", busId);

  const [region, setRegion] = useState<RegionType | null>(null);

  const [busLocation, setBusLocation] =
    useState<BusLocationType | null>(null);

  const [lastUpdated, setLastUpdated] = useState("");

  const [distance, setDistance] = useState("");

  const [eta, setEta] = useState("");

  const [busNearbyNotified, setBusNearbyNotified] = useState(false);

  const [speed, setSpeed] = useState(0);

  const [routeCoordinates, setRouteCoordinates] = useState<[number, number][]>([]);

  const [loading, setLoading] = useState(true);

  const cameraRef = useRef<any>(null);

  // const firstBusLocation = useRef(true);

  // --------------------------------------------------
  // GET PARENT LOCATION
  // --------------------------------------------------

  useEffect(() => {
    getLocation();
    registerForNotifications();
  }, []);

  // --------------------------------------------------
  // GET notification permission and register for notifications
  // --------------------------------------------------

  const registerForNotifications = async () => {
    try {
      const { status } =
        await Notifications.requestPermissionsAsync();

      console.log(
        "🔔 Notification permission:",
        status
      );

      if (status !== "granted") {
        console.log(
          "❌ Notification permission denied"
        );
      }
    } catch (error) {
      console.log(
        "❌ Notification permission error:",
        error
      );
    }
  };
  const sendBusNearbyNotification = async () => {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "🚌 School Bus Nearby",
          body: "The school bus is within 300 meters of your location.",
          sound: "default",
        },
        trigger: null,
      });

      console.log("🔔 Bus nearby notification sent");
    } catch (error) {
      console.log(
        "❌ Notification error:",
        error
      );
    }
  };

  const getLocation = async () => {
    try {
      console.log("Requesting parent location permission...");

      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        alert("Location permission denied");
        return;
      }

      const location =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

      const userRegion = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };

      console.log("Parent Location:", userRegion);

      setRegion(userRegion);
    } catch (error) {
      console.log("Parent Location Error:", error);
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // START LIVE BUS TRACKING
  // --------------------------------------------------

  useEffect(() => {
    if (!region) return;

    console.log("Starting bus location polling...");

    fetchBusLocation();

    const interval = setInterval(() => {
      fetchBusLocation();
    }, 15000);

    return () => {
      console.log("Stopping bus location polling...");
      clearInterval(interval);
    };
  }, [region]);

  // --------------------------------------------------
  // FETCH BUS LOCATION
  // --------------------------------------------------

  const fetchBusLocation = async () => {
    try {
      const res = await fetch(
        `https://schoolbustracker-backend-q5qf.onrender.com/api/tracking/bus/${busId}`
      );

      const data = await res.json();

      console.log("Tracking Response:", data);

      if (
        data.latitude == null ||
        data.longitude == null
      ) {
        console.log("No bus location available");
        return;
      }

      const location = {
        latitude: Number(data.latitude),
        longitude: Number(data.longitude),
        speed: Number(data.speed || 0),
      };

      setSpeed(Number(data.speed || 0));

      console.log("🚌 Bus Location:", location);

      // ----------------------------------------------
      // UPDATE BUS MARKER
      // ----------------------------------------------

      setBusLocation(location);

      // ----------------------------------------------
      // UPDATE LAST UPDATED
      // ----------------------------------------------

      if (data.updated_at) {
        setLastUpdated(
          new Date(data.updated_at).toLocaleTimeString()
        );
      }

      // ----------------------------------------------
      // MOVE CAMERA TO BUS ON FIRST LOAD
      // ----------------------------------------------

      // if (firstBusLocation.current) {
      //   cameraRef.current?.setCamera({
      //     center: [
      //       location.longitude,
      //       location.latitude,
      //     ],
      //     zoom: 15,
      //     animationDuration: 1000,
      //   });

      //   firstBusLocation.current = false;
      // }

      // ----------------------------------------------
      // ROUTE DETAILS
      // ----------------------------------------------

      if (region) {
        fetchRouteDetails(location, region);
      }
    } catch (error) {
      console.log("Tracking Error:", error);
    }
  };

  // --------------------------------------------------
  // ROUTE / ETA
  // --------------------------------------------------

  const fetchRouteDetails = async (
    bus: BusLocationType,
    userRegion: RegionType
  ) => {
    try {
      const res = await fetch(
        `https://schoolbustracker-backend-q5qf.onrender.com/api/route?originLat=${userRegion.latitude}&originLng=${userRegion.longitude}&destLat=${bus.latitude}&destLng=${bus.longitude}`
      );

      const data = await res.json();

      console.log("ROUTE API RESPONSE:", data);

      if (!data.success) {
        console.log("Route API failed");
        return;
      }

      // -----------------------------
      // DISTANCE
      // -----------------------------

      if (data.distanceMeters != null) {
        const distanceMeters =
          Number(data.distanceMeters);

        setDistance(
          (distanceMeters / 1000).toFixed(2) +
          " km"
        );

        console.log(
          "📏 Distance:",
          distanceMeters,
          "meters"
        );

        // Bus reached within 300 meters
        if (
          distanceMeters <= 300 &&
          !busNearbyNotified
        ) {
          await sendBusNearbyNotification();

          setBusNearbyNotified(true);
        }

        // Reset when bus moves away
        if (
          distanceMeters > 300 &&
          busNearbyNotified
        ) {
          setBusNearbyNotified(false);

          console.log(
            "🔄 Bus moved beyond 300m. Notification reset."
          );
        }
      }

      // -----------------------------
      // ETA
      // -----------------------------

      if (data.duration) {
        const seconds = parseInt(
          String(data.duration).replace("s", ""),
          10
        );

        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;

        setEta(`${mins} min ${secs} sec`);
      }

      // -----------------------------
      // DECODE POLYLINE
      // -----------------------------

      if (data.polyline) {
        const decoded = polyline.decode(data.polyline);

        console.log(
          "Decoded route points:",
          decoded.length
        );

        const coordinates: [number, number][] =
          decoded.map(
            ([latitude, longitude]: [
              number,
              number
            ]) => [
                longitude,
                latitude,
              ]
          );

        setRouteCoordinates(coordinates);
      }
    } catch (error) {
      console.log(
        "Route Details Error:",
        error
      );
    }
  };
  // --------------------------------------------------
  // LOADING
  // --------------------------------------------------

  if (loading || !region) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator
          size="large"
          color="#2563EB"
        />

        <Text>
          Loading Map...
        </Text>
      </View>
    );
  }

  // --------------------------------------------------
  // MAP
  // --------------------------------------------------

  return (
    <View style={styles.container}>
      <Map
        style={styles.map}
        mapStyle="https://tiles.openfreemap.org/styles/liberty"
      >

        {/* CAMERA */}

        <Camera
          ref={cameraRef}
          zoom={14}
          center={[
            region.longitude,
            region.latitude,
          ]}
        />
        {/* PARENT CURRENT LOCATION */}
        {region && (
          <ViewAnnotation
            id="parent-location"
            lngLat={[
              region.longitude,
              region.latitude,
            ]}
          >
            <View style={styles.parentMarker}>
              <View style={styles.parentDot} />
            </View>
          </ViewAnnotation>
        )}
        {/* ROUTE*/}
        {routeCoordinates.length > 0 && (
          <GeoJSONSource
            id="bus-route"
            data={{
              type: "Feature",
              properties: {},
              geometry: {
                type: "LineString",
                coordinates: routeCoordinates,
              },
            }}
          >
            <Layer
              id="bus-route-line"
              type="line"
              paint={{
                "line-color": "#2563EB",
                "line-width": 5,
                "line-opacity": 0.85,
              }}
            />
          </GeoJSONSource>
        )}
        {/* BUS MARKER */}

        {busLocation && (
          <ViewAnnotation
            id="school-bus"
            lngLat={[
              busLocation.longitude,
              busLocation.latitude,
            ]}
          >
            <View style={styles.busMarker}>
              <Text style={styles.busEmoji}>🚌</Text>
            </View>
          </ViewAnnotation>
        )}
      </Map>

      {/* INFO CARD */}

      <View style={styles.infoCard}>
        <Text style={styles.title}>
          🚌 School Bus
        </Text>

        <Text>
          Current Status: Live Tracking
        </Text>

        <Text>
          Latitude:{" "}
          {busLocation?.latitude ?? "-"}
        </Text>

        <Text>
          Longitude:{" "}
          {busLocation?.longitude ?? "-"}
        </Text>

        <Text>
          📍 Distance: {distance || "-"}
        </Text>

        <Text>
          ⏱ ETA: {eta || "-"}
        </Text>
        <Text>
          🚗 Speed: {speed.toFixed(2)} m/s
        </Text>

        <Text>
          🚗 Speed: {(speed * 3.6).toFixed(2)} km/h
        </Text>
        <Text>
          Updated: {lastUpdated || "-"}
        </Text>
      </View>
    </View>
  );
}

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  map: {
    flex: 1,
  },

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  parentMarker: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
  },

  parentDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#1976D2",
    borderWidth: 3,
    borderColor: "#ffffff",
  },

  busMarker: {
    width: 55,
    height: 55,
    borderRadius: 28,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },

  busEmoji: {
    fontSize: 32,
  },

  busIcon: {
    width: 42,
    height: 42,
    resizeMode: "contain",
  },

  infoCard: {
    position: "absolute",
    bottom: 60,
    left: 20,
    right: 20,
    backgroundColor: "#ffffff",
    padding: 15,
    borderRadius: 15,
    elevation: 5,
  },

  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 5,
  },
});