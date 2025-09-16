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
            inputs[index + 1].current.focus();
        }

        if (joined.length === digits) {
            Keyboard.dismiss();
            onFilled?.(joined);
        }
    };

    const handleKeyPress = (e, index) => {
        if (e.nativeEvent.key === "Backspace" && !value[index] && index > 0) {
            inputs[index - 1].current.focus();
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
                    onChangeText={(text) => handleChange(text.replace(/[^0-9]/g, ""), index)}
                    onKeyPress={(e) => handleKeyPress(e, index)}
                    maxLength={1}
                    keyboardType="numeric"
                    style={{ width: 42, height: 42, fontSize: normalizeFont(10) }}
                    className={`text-center font-nunito rounded-lg border 
            ${error ? "border-red-500 text-red-500" : "border-[#4D6C1F] text-black"}`}
                />
            ))}
        </View>
    );
};

export default OtpInputBox;