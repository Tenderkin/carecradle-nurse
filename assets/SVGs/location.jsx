import Svg, { Path } from "react-native-svg";

const LocationIcon = ({ size = 24, color = "#C34C58", ...props }) => (
    <Svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        fill="none"
        viewBox="0 0 22 28"
        {...props}
    >
        <Path
            fill={color}
            fillRule="evenodd"
            d="M10.017 27.512S.334 19.357.334 11.333a10.667 10.667 0 1 1 21.333 0c0 8.024-9.682 16.179-9.682 16.179-.539.496-1.426.49-1.968 0ZM11 16a4.667 4.667 0 1 0 0-9.334A4.667 4.667 0 0 0 11 16Z"
            clipRule="evenodd"
        />
    </Svg>
);

export default LocationIcon;