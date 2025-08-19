import Svg, { Path } from "react-native-svg"
const TimeIcon = ({ ...props }) => (
    <Svg
        {...props}
        xmlns="http://www.w3.org/2000/svg"
        width={18}
        height={18}
        fill="none"
    >
        <Path
            fill={props.color}
            d="M9 .667a8.333 8.333 0 1 1 0 16.666A8.333 8.333 0 0 1 9 .667ZM9 4a.833.833 0 0 0-.833.833V9c0 .22.088.433.244.589l2.5 2.5a.833.833 0 0 0 1.178-1.178L9.834 8.655V4.833A.833.833 0 0 0 9 4Z"
        />
    </Svg>
)
export default TimeIcon