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

    const handleChange = (text, index) => {
        let newValue = value.split("");
        newValue[index] = text;
        const joined = newValue.join("");
        onChange(joined);

        if (text && index < digits - 1) {
            // move to next box if a digit is entered
            inputs[index + 1].current.focus();
        }

        if (joined.length === digits) {
            Keyboard.dismiss();
            onFilled?.(joined);
        }
    };

    const handleKeyPress = (e, index) => {
        if (e.nativeEvent.key === "Backspace" && index > 0) {
            // if current box is empty, move focus to previous
            if (!value[index]) {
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
                    value={value[index] || ""}
                    onChangeText={(text) => {
                        const digit = text.replace(/[^0-9]/g, "");
                        handleChange(digit, index);
                        if (!digit && index > 0) {
                            inputs[index - 1].current.focus();
                        }
                    }}
                    onKeyPress={(e) => handleKeyPress(e, index)}
                    maxLength={1}
                    keyboardType="numeric"
                    style={{ width: 46, height: 42, fontSize: normalizeFont(14) }}
                    className={`text-center font-nunito-semibold rounded-lg border border-[#4D6C1F] text-black"`}
                />
            ))}
        </View>
    );
};

export default OtpInputBox;