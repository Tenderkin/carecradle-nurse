import * as React from "react"
import Svg, { Path } from "react-native-svg"

const WifiOffIcon = ({ size = 64, color = '#E31E25', ...props }) => (
    <Svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"  // keep this for proper scaling
        fill="none"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        {...props}
    >
        <Path d="M12 20h.01" />
        <Path d="M8.5 16.429a5 5 0 0 1 7 0" />
        <Path d="M5 12.859a10 10 0 0 1 5.17-2.69" />
        <Path d="M18.83 12.859a10 10 0 0 0-2.007-1.523" />
        <Path d="M2 8.82a15 15 0 0 1 4.177-2.643" />
        <Path d="M22 8.82a15 15 0 0 0-11.288-3.764" />
        <Path d="M2 2l20 20" />
    </Svg>
)

export default WifiOffIcon
