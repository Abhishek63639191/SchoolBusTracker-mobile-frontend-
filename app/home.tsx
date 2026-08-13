import React, { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
  StatusBar,
} from "react-native";

export default function HomeScreen({ navigation }: { navigation: any }) {
  const theme = lightTheme;
  // const [parent, setParent] = useState<any>(null);
  const [student, setStudent] = useState<any>(null);
  const [bus, setBus] = useState<any>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      const storedParent = await AsyncStorage.getItem("parent");

      if (!storedParent) {
        setIsLoggedIn(false);
        return;
      }

      const parentData = JSON.parse(storedParent);

      setIsLoggedIn(true);
      // setParent(parentData);

      // Student Details
      const studentRes = await fetch(
        `https://schoolbustracker-backend-q5qf.onrender.com/api/students/parent/${parentData.id}`
      );

      const studentJson = await studentRes.json();

      if (studentJson.success) {
        setStudent(studentJson.student);

        // Bus Details
        const busRes = await fetch(
          `https://schoolbustracker-backend-q5qf.onrender.com/api/buses/${studentJson.student.bus_id}`
        );

        const busJson = await busRes.json();

        if (busJson.success) {
          setBus(busJson.bus);
        }
      }
    } catch (err) {
      console.log("Home Load Error:", err);
    }
  };
  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem("parent");

      setIsLoggedIn(false);
      setStudent(null);
      setBus(null);

      navigation.navigate("Home");
    } catch (error) {
      console.log("Logout Error:", error);
    }
  };
  return (
    <ImageBackground
      source={require("assets/b1.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <View
        style={[
          styles.overlay,
          {
            backgroundColor: "rgba(255,255,255,0.2)",
          },
        ]}
      >
        <StatusBar barStyle="dark-content" />

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <Text
              style={[
                styles.logo,
                { color: "#ffffff" },
              ]}
            >
              🚌 SchoolBus
            </Text>

            <View style={styles.headerRight}>
              <TouchableOpacity
                style={styles.loginBtn}
                onPress={() => {
                  if (isLoggedIn) {
                    handleLogout();
                  } else {
                    navigation.navigate("Login");
                  }
                }}
              >
                <Text style={styles.loginText}>
                  {isLoggedIn ? "Logout" : "Login"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Hero */}
          <View style={styles.hero}>
            <Text style={styles.heroIcon}>
              🚌
            </Text>

            <Text
              style={[
                styles.heroTitle,
                { color: theme.text },
              ]}
            >
              Safe School Transport
            </Text>

            <Text
              style={[
                styles.heroSubtitle,
                { color: theme.subText },
              ]}
            >
              Track your child's school bus with real-time updates.
            </Text>
          </View>

          {/* Student Card */}
          <View
            style={[
              styles.card,
              { backgroundColor: theme.card },
            ]}
          >
            <Text
              style={[
                styles.cardTitle,
                { color: theme.text },
              ]}
            >
              Student Information
            </Text>

            <Text style={{ color: theme.text }}>
              Student : {student?.student_name || "Loading..."}
            </Text>

            <Text style={{ color: theme.text }}>
              Parent : {student?.parent_name || "-"}
            </Text>

            <Text style={{ color: theme.text }}>
              Phone : {student?.parent_phone || "-"}
            </Text>

            <Text style={{ color: theme.text }}>
              Pickup : {student?.pickup_point || "-"}
            </Text>

            <Text style={{ color: theme.text }}>
              Drop : {student?.drop_point || "-"}
            </Text>
          </View>

          {/* Live Status Card */}
          <View
            style={[
              styles.card,
              { backgroundColor: theme.card },
            ]}
          >
            <Text
              style={[
                styles.cardTitle,
                { color: theme.text },
              ]}
            >
              Live Status
            </Text>

            <Text style={styles.status}>
              🟢 Bus Assigned
            </Text>

            <Text style={{ color: theme.text }}>
              Bus Number : {bus?.bus_number || "-"}
            </Text>

            <Text style={{ color: theme.text }}>
              Vehicle No : {bus?.vehicle_registration_number || "-"}
            </Text>

            <Text style={{ color: theme.text }}>
              Route : {bus?.route_name || "-"}
            </Text>

            <Text style={{ color: theme.text }}>
              Capacity : {bus?.capacity || "-"}
            </Text>

            <TouchableOpacity
              style={styles.trackBtn}
              onPress={() => {
                if (!isLoggedIn) {
                  alert("Please login to track the school bus.");
                  return;
                }

                navigation.navigate("MapScreen", {
                  busId: student?.bus_id,
                });
              }}
            >
              <Text style={styles.trackBtnText}>
                📍 Track Bus Live
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </ImageBackground>
  );
}

const lightTheme = {
  text: "#111827",
  subText: "#374151",
  card: "rgba(255,255,255,0.85)",
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },

  overlay: {
    flex: 1,
  },

  header: {
    marginTop: 50,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  logo: {
    fontSize: 24,
    fontWeight: "bold",
  },

  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },

  loginBtn: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },

  loginText: {
    color: "#fff",
    fontWeight: "bold",
  },

  hero: {
    alignItems: "center",
    marginTop: 40,
    paddingHorizontal: 20,
  },

  heroIcon: {
    fontSize: 70,
  },

  heroTitle: {
    fontSize: 30,
    fontWeight: "bold",
    marginTop: 10,
  },

  heroSubtitle: {
    textAlign: "center",
    marginTop: 10,
    fontSize: 16,
  },

  card: {
    marginHorizontal: 20,
    marginTop: 20,
    padding: 20,
    borderRadius: 20,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },

  status: {
    color: "#22c55e",
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 5,
  },

  trackBtn: {
    marginTop: 15,
    backgroundColor: "#2563EB",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  trackBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
