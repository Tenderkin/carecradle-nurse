import { useEffect, useRef, useState } from "react";
import {
  AppState,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function Timer({
  seconds,
  setSeconds,
  duration = 30,
  handleResendOTP,
}) {
  const [isActive, setIsActive] = useState(true);
  const appState = useRef(AppState.currentState);
  const endTimeRef = useRef(Date.now() + seconds * 1000);

  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(() => {
      const remaining = Math.max(
        0,
        Math.floor((endTimeRef.current - Date.now()) / 1000)
      );
      setSeconds(remaining);

      if (remaining <= 0) {
        clearInterval(interval);
        setIsActive(false);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isActive]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === "active"
      ) {
        const remaining = Math.max(
          0,
          Math.floor((endTimeRef.current - Date.now()) / 1000)
        );
        setSeconds(remaining);
      }
      appState.current = nextAppState;
    });

    return () => subscription.remove();
  }, []);

  const handleResend = async () => {
    setSeconds(duration);
    endTimeRef.current = Date.now() + duration * 1000;
    setIsActive(true);
    console.log("Resend triggered");
    await handleResendOTP();
  };

  return (
    <View style={styles.container}>
      {seconds === 0 ? (
        <Pressable
          onPress={handleResend}
          style={({ pressed }) => [
            { opacity: pressed ? 0.6 : 1 },
            Platform.OS === "web" && { cursor: "pointer" },
          ]}
        >
          <Text style={styles.otptxt}>Resend</Text>
        </Pressable>
      ) : (
        <Text style={styles.otptxt}>
          {seconds < 10 ? `0${seconds}` : seconds} sec
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 10,
    alignItems: "center",
  },
  otptxt: {
    fontSize: 16,
    fontWeight: "500",
    color: "#5F47FF",
    fontFamily: "nunitoBold",
  },
});
