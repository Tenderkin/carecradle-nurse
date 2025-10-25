import { useEffect, useRef, useState } from "react";
import { Keyboard, TextInput, View } from "react-native";
import { RFValue } from "react-native-responsive-fontsize";

const OtpInputBox = ({
    digits = 4,
    value = "",
    onChange,
    onFilled,
    error = false,
    autoFocus = false,
}) => {
    const inputs = Array.from({ length: digits }, () => useRef(null));

    // INTERNAL STATE: An array to hold the OTP digits. This is the source of truth for the UI.
    const [codes, setCodes] = useState(Array.from({ length: digits }, () => ""));

    // SYNC EFFECT: This keeps the internal state synchronized with the `value` prop.
    // It's designed to only react to external changes to `value`, preventing feedback loops.
    useEffect(() => {
        const propValueAsString = value || "";
        const internalStateAsString = codes.join("");

        if (propValueAsString !== internalStateAsString) {
            const newCodes = Array.from({ length: digits }, (_, i) => propValueAsString[i] || "");
            setCodes(newCodes);
        }
    }, [value, codes, digits]);


    const normalizeFont = (size) => {
        const deviceBased = RFValue(size);
        return deviceBased * 0.9;
    };

    const handleChange = (text, index) => {
        // Sanitize input to allow only numbers
        const numericText = text.replace(/[^0-9]/g, "");

        // --- Paste Logic ---
        if (numericText.length > 1) {
            const pastedText = numericText.slice(0, digits);
            const newCodes = Array.from({ length: digits }, (_, i) => pastedText[i] || "");
            setCodes(newCodes); // Update internal state
            onChange(pastedText); // Notify parent

            if (pastedText.length === digits) {
                Keyboard.dismiss();
                onFilled?.(pastedText);
            } else {
                inputs[pastedText.length]?.current?.focus();
            }
            return;
        }

        // --- Single Digit Logic ---
        const newCodes = [...codes];
        newCodes[index] = numericText;
        setCodes(newCodes); // Update internal state immediately for responsive UI

        const newOtpString = newCodes.join("");
        onChange(newOtpString); // Notify parent with the compact string

        // Move focus forward if a digit was entered.
        if (numericText && index < digits - 1) {
            inputs[index + 1]?.current?.focus();
        }

        // If all digits are filled, dismiss the keyboard.
        if (newOtpString.length === digits && !newCodes.some(d => d === "")) {
            Keyboard.dismiss();
            onFilled?.(newOtpString);
        }
    };

    const handleKeyPress = ({ nativeEvent: { key } }, index) => {
        // If backspace is pressed on an empty input, focus the previous one.
        if (key === "Backspace" && !codes[index] && index > 0) {
            inputs[index - 1]?.current?.focus();
        }
    };

    return (
        <View className="flex-row justify-center items-center gap-x-3">
            {Array.from({ length: digits }).map((_, index) => (
                <TextInput
                    key={index}
                    ref={inputs[index]}
                    // autoFocus={autoFocus && index === 0}
                    value={codes[index]} // Value now comes from internal state
                    onChangeText={(text) => handleChange(text, index)}
                    onKeyPress={(e) => handleKeyPress(e, index)}
                    maxLength={1}
                    keyboardType="numeric"
                    inputMode="numeric"
                    style={{ width: 46, height: 42, fontSize: normalizeFont(14) }}
                    className={`text-center font-nunito-semibold rounded-lg border border-[#4D6C1F]`}
                />
            ))}
        </View>
    );
};

export default OtpInputBox;