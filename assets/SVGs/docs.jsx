import Svg, { Path } from "react-native-svg"
const DocsIcon = (props) => (
  <Svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width={14}
    height={14}
    fill="none"
  >
    <Path
      fill="#5E49FE"
      fillRule="evenodd"
      d="M.781 1.115C0 1.895 0 3.153 0 5.667v2.666c0 2.514 0 3.772.781 4.552.782.78 2.038.782 4.552.782h1.334c2.514 0 3.771 0 4.552-.782.78-.781.781-2.038.781-4.552V5.667c0-2.514 0-3.772-.781-4.552C10.437.334 9.18.333 6.667.333H5.333c-2.514 0-3.771 0-4.552.782Zm2.552 4.052a.5.5 0 1 0 0 1h5.334a.5.5 0 0 0 0-1H3.333Zm0 2.666a.5.5 0 0 0 0 1h3.334a.5.5 0 0 0 0-1H3.333Z"
      clipRule="evenodd"
    />
  </Svg>
)
export default DocsIcon