import Svg, { Path } from "react-native-svg"

const WrongIcon = ({ size = 10, color = "#C34C58", ...props }) => {

    return (
        <Svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            viewBox="0 0 6 8"
            fill="none"
        >
            <Path
                fill={color}
                d="M5.609 6.91a.72.72 0 0 1-1.018 0L3 5.09 1.41 6.91A.72.72 0 1 1 .39 5.89L2.046 4 .391 2.11A.72.72 0 1 1 1.409 1.09L3 2.91 4.59 1.09A.72.72 0 1 1 5.61 2.109L3.954 4 5.61 5.89a.72.72 0 0 1 0 1.02Z"
            />
        </Svg>
    )
}

export default WrongIcon