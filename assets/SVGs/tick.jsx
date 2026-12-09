import Svg, { Path } from "react-native-svg"

const TickIcon = ({ size = 10, color = "#23864D", ...props }) => (
    <Svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 10 10"   // keeps proportions correct
        fill="none"
        {...props}
    >
        <Path
            fill={color}
            fillRule="evenodd"
            d="M0 5a5 5 0 1 1 10 0A5 5 0 0 1 0 5Zm4.715 2.14 2.878-3.599-.52-.416L4.62 6.193 2.88 4.744l-.427.512L4.715 7.14Z"
            clipRule="evenodd"
        />
    </Svg>
)

export default TickIcon