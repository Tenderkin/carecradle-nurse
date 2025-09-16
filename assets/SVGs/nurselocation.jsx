import Svg, { Path } from "react-native-svg";

const NurseLocationIcon = ({ size = 24, color = "#5F47FF", ...props }) => (
    <Svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"   // ✅ ensures scaling + proper anchor
        fill="none"
        {...props}
    >
        <Path
            fill={color}
            fillRule="evenodd"
            d="M15.788.343H8.142A2.571 2.571 0 0 0 5.605 2.11L4.348 5.221a47.829 47.829 0 0 1 15.276-.006l-1.3-3.113A2.571 2.571 0 0 0 15.785.343h.002Zm7.342 7.783a.846.846 0 0 1 .59 1.085l-3.028 9.266a1.715 1.715 0 0 1-1.628 1.181H4.934a1.715 1.715 0 0 1-1.628-1.183L.28 9.211a.84.84 0 0 1 .59-1.083 45.6 45.6 0 0 1 22.261-.002ZM9.428 12.131a1.072 1.072 0 0 0 0 2.143h1.5v1.5a1.071 1.071 0 1 0 2.143 0v-1.5h1.5a1.072 1.072 0 0 0 0-2.143h-1.5v-1.5a1.071 1.071 0 1 0-2.143 0v1.5h-1.5Z"
            clipRule="evenodd"
        />
    </Svg>
);

export default NurseLocationIcon;