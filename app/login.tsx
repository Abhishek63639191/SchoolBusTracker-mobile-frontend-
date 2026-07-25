import React, { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  StatusBar,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";

export default function LoginScreen({ navigation }: { navigation: any }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [secure, setSecure] = useState(true);

  const theme = lightTheme;
  const handleLogin = async () => {
    try {
      const res = await fetch(
        "https://schoolbustracker-backend-parent.onrender.com/api/auth/parent-login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await res.json();

      console.log("Login Response:", data);

      if (!data.success) {
        alert(data.message || "Login Failed");
        return;
      }

      if (data.user.role !== "parent") {
        alert("Please login with a parent account");
        return;
      }

      await AsyncStorage.setItem(
        "parent",
        JSON.stringify(data.user)
      );

      navigation.navigate("Home");
    } catch (err) {
      console.log(err);
      alert("Server Error");
    }
  };
  return (
    <ImageBackground
      source={require("assets/b1.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.overlay}>
              <StatusBar barStyle="dark-content" />

              {/* Logo */}
              <View style={styles.logoContainer}>
                <Text style={styles.logo}>🚌</Text>

                <Text
                  style={[
                    styles.title,
                    { color: theme.text },
                  ]}
                >
                  School Bus Tracker
                </Text>

                <Text
                  style={[
                    styles.subtitle,
                    { color: theme.subText },
                  ]}
                >
                  Login to continue
                </Text>
              </View>

              {/* Login Card */}
              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: theme.card,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.label,
                    { color: theme.text },
                  ]}
                >
                  Email
                </Text>

                <TextInput
                  placeholder="Enter Email"
                  placeholderTextColor="#9CA3AF"
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                />

                <Text
                  style={[
                    styles.label,
                    {
                      color: theme.text,
                      marginTop: 15,
                    },
                  ]}
                >
                  Password
                </Text>

                <View style={styles.passwordContainer}>
                  <TextInput
                    placeholder="Enter Password"
                    placeholderTextColor="#9CA3AF"
                    style={styles.passwordInput}
                    secureTextEntry={secure}
                    value={password}
                    onChangeText={setPassword}
                  />

                  <TouchableOpacity
                    onPress={() => setSecure(!secure)}
                  >
                    <Text style={{ fontSize: 20 }}>
                      {secure ? "👁️" : "🙈"}
                    </Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity>
                  <Text style={styles.forgot}>
                    Forgot Password?
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.loginButton}
                  onPress={handleLogin}
                >
                  <Text style={styles.loginText}>
                    Login
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity>
                  <Text
                    style={[
                      styles.register,
                      { color: theme.text },
                    ]}
                  >
                    Don't have an account?
                    <Text
                      style={{
                        color: "#2563EB",
                        fontWeight: "bold",
                      }}
                    >
                      {" "}
                      Register
                    </Text>
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const lightTheme = {
  text: "#111827",
  subText: "#374151",
  card: "rgba(255,255,255,0.5)",
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },

  overlay: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 25,
  },

  logoContainer: {
    alignItems: "center",
    marginBottom: 30,
  },

  logo: {
    fontSize: 70,
  },

  title: {
    fontSize: 30,
    fontWeight: "bold",
    marginTop: 10,
  },

  subtitle: {
    fontSize: 16,
    marginTop: 5,
  },

  card: {
    borderRadius: 25,
    padding: 25,
  },

  label: {
    fontWeight: "600",
    marginBottom: 8,
    fontSize: 15,
  },

  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 50,
  },

  passwordContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
  },

  passwordInput: {
    flex: 1,
    height: 50,
  },

  forgot: {
    color: "#2563EB",
    alignSelf: "flex-end",
    marginTop: 10,
    marginBottom: 25,
    fontWeight: "600",
  },

  loginButton: {
    backgroundColor: "#2563EB",
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
  },

  loginText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 17,
  },

  register: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 15,
  },
});