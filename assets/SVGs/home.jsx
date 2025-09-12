import Svg, { Path } from "react-native-svg";

const HomeIcon = ({ size = 24, color = "#888888", ...props }) => (
  <Svg
    width={size}
    height={size}
    viewBox="0 0 16 18" // 👈 keep the original aspect ratio
    fill="none"
    {...props}
  >
    <Path
      fill={color}
      d="m15.87 6.894-1.392 8.333a2.5 2.5 0 0 1-.833 1.492 2.667 2.667 0 0 1-1.667.583H3.97a2.5 2.5 0 0 1-2.442-2.075L.137 6.894a2.5 2.5 0 0 1 1.125-2.492l5.4-3.333a2.5 2.5 0 0 1 2.625 0l5.391 3.333c.423.25.76.623.967 1.067a2.5 2.5 0 0 1 .225 1.425Z"
    />
  </Svg>
);

export default HomeIcon;