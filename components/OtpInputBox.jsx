import { useRef } from "react";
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

    const normalizeFont = (size) => {
        const deviceBased = RFValue(size);
        return deviceBased * 0.9;
    };

    // ✅ Always use fixed-length array for consistent rendering
    const valueArray = Array.from({ length: digits }, (_, i) => value[i] || "");

    const handleChange = (text, index) => {
        const numericText = text.replace(/[^0-9]/g, "");

        // ✅ Handle paste of multiple digits
        if (numericText.length > 1) {
            const chars = numericText.split("").slice(0, digits);
            const joined = chars.join("");
            onChange(joined);

            if (chars.length === digits) {
                Keyboard.dismiss();
                onFilled?.(joined);
            } else if (inputs[chars.length]?.current) {
                inputs[chars.length].current.focus();
            }
            return;
        }

        // ✅ Normal single digit input
        const newValue = [...valueArray];
        newValue[index] = numericText;
        const joined = newValue.join("");
        onChange(joined);

        // Move focus forward
        if (numericText && index < digits - 1) {
            inputs[index + 1].current.focus();
        }

        // ✅ Check completion
        if (joined.length === digits && newValue.every((d) => d)) {
            Keyboard.dismiss();
            onFilled?.(joined);
        }
    };

    const handleKeyPress = (e, index) => {
        if (e.nativeEvent.key === "Backspace") {
            if (valueArray[index]) {
                // Clear current box
                const newValue = [...valueArray];
                newValue[index] = "";
                onChange(newValue.join(""));
            } else if (index > 0) {
                // Move focus back if current is empty
                inputs[index - 1].current.focus();
            }
        }
    };

    return (
        <View className="flex-row justify-center items-center gap-x-3">
            {Array.from({ length: digits }).map((_, index) => (
                <TextInput
                    key={index}
                    ref={inputs[index]}
                    autoFocus={autoFocus && index === 0}
                    value={valueArray[index]}
                    onChangeText={(text) => handleChange(text, index)}
                    onKeyPress={(e) => handleKeyPress(e, index)}
                    maxLength={1}
                    keyboardType="numeric"
                    inputMode="numeric"
                    style={{ width: 46, height: 42, fontSize: normalizeFont(14) }}
                    className={`text-center font-nunito-semibold rounded-lg border ${error
                            ? "border-[#ef4444] text-[#ef4444]"
                            : "border-[#4D6C1F] text-black"
                        }`}
                />
            ))}
        </View>
    );
};

export default OtpInputBox;