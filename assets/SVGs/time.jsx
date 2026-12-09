import Svg, { Path } from "react-native-svg";

const TimeIcon = ({ size = 24, color = "#5E49FE", ...props }) => (
  <Svg
    width={size}
    height={size}
    viewBox="0 0 18 18" // 👈 matches the original design
    fill="none"
    {...props}
  >
    <Path
      fill={color}
      d="M9 .667a8.333 8.333 0 1 1 0 16.666A8.333 8.333 0 0 1 9 .667ZM9 4a.833.833 0 0 0-.833.833V9c0 .22.088.433.244.589l2.5 2.5a.833.833 0 0 0 1.178-1.178L9.834 8.655V4.833A.833.833 0 0 0 9 4Z"
    />
  </Svg>
);

export default TimeIcon;