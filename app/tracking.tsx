import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View, Image } from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";

type RegionType = {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
};

export default function TrackingScreen({
  route,
}: {
  route: any;
}) {
  const { busId } = route.params;

  console.log("Bus ID:", busId);
  const [region, setRegion] = useState<RegionType | null>(null);
  const [busLocation, setBusLocation] = useState<any>(null);
  const [lastUpdated, setLastUpdated] = useState("");
  const mapRef = useRef<MapView>(null);
  const firstLoad = useRef(true);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    getLocation();

    fetchBusLocation();

    const interval = setInterval(fetchBusLocation, 2000);

    return () => clearInterval(interval);
  }, []);
  const getLocation = async () => {
    const { status } =
      await Location.requestForegroundPermissionsAsync();

    if (status !== "granted") {
      alert("Location permission denied");
      return;
    }

    const location =
      await Location.getCurrentPositionAsync({});

    setRegion({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  };
  const fetchBusLocation = async () => {
    try {
      const res = await fetch(
        `https://schoolbustracker-backend-parent.onrender.com/api/tracking/bus/${busId}`
      );

      const data = await res.json();

      console.log("Tracking Response:", data);

      if (data.latitude && data.longitude) {
        const location = {
          latitude: Number(data.latitude),
          longitude: Number(data.longitude),
        };

        setBusLocation((prev: any) => {
          if (
            prev &&
            prev.latitude === location.latitude &&
            prev.longitude === location.longitude
          ) {
            return prev;
          }

          return location;
        });

        if (mapReady && firstLoad.current) {
          mapRef.current?.animateToRegion(
            {
              ...location,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            },
            1000
          );

          firstLoad.current = false;
        }
        console.log("Bus Location State:", {
          latitude: Number(data.latitude),
          longitude: Number(data.longitude),
        });

        setLastUpdated(
          new Date(data.updated_at).toLocaleTimeString()
        );
      }
    } catch (err) {
      console.log("Tracking Error:", err);
    }
  };

  if (!region) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text>Loading Map...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          latitude: region.latitude,
          longitude: region.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        onMapReady={() => setMapReady(true)}
        showsUserLocation={true}
        showsMyLocationButton={true}
      >
        {/* Bus Marker */}
        {busLocation && (
          <Marker
            coordinate={busLocation}
            title="School Bus"
            description="Live Location"
          >
            <Image
              source={require("../assets/bus-icon.png")}
              style={{
                width: 45,
                height: 45,
                resizeMode: "contain",
              }}
            />
          </Marker>
        )}
      </MapView>

      <View style={styles.infoCard}>
        <Text style={styles.title}>🚌 School Bus</Text>
        <Text>Current Status: Live Tracking</Text>

        <Text>
          Latitude: {busLocation?.latitude || "-"}
        </Text>

        <Text>
          Longitude: {busLocation?.longitude || "-"}
        </Text>

        <Text>
          Updated: {lastUpdated || "-"}
        </Text>
      </View>
    </View>
  );
}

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

  infoCard: {
    position: "absolute",
    bottom: 60,
    left: 20,
    right: 20,
    backgroundColor: "#fff",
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