import Svg, { Path } from "react-native-svg"

const SlotIcon = ({ size = 10, color = "#FFFFFF", ...props }) => (
  <Svg
    {...props}
    width={size}
    height={size}
    viewBox="0 0 18 18" // keep original ratio
    fill="none"
  >
    <Path
      fill={color}
      d="M.667 14.833c0 1.417 1.083 2.5 2.5 2.5h11.667c1.416 0 2.5-1.083 2.5-2.5V8.166H.667v6.667Zm14.167-12.5h-1.667V1.5c0-.5-.333-.833-.833-.833-.5 0-.834.333-.834.833v.833h-5V1.5c0-.5-.333-.833-.833-.833-.5 0-.833.333-.833.833v.833H3.167c-1.417 0-2.5 1.083-2.5 2.5V6.5h16.667V4.833c0-1.417-1.084-2.5-2.5-2.5Z"
    />
  </Svg>
)

export default SlotIcon
