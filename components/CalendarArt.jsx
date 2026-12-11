// The "No visits today" picture: a calendar page with a check badge on a soft circle, in the brand blue.
import { View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { M } from './ui';

export default function CalendarArt({ size = 140 }) {
    const cells = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) cells.push(<Rect key={`${r}${c}`} x={47 + c * 13} y={62 + r * 12} width={8} height={7} rx={2} fill={M.surfaceHigh} />);
    // Decoration only, hidden from screen readers. The hiding sits on a View: an Svg would pass `accessible` to the browser's
    // <svg> tag, which does not know it (console error on web).
    return (
        <View aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Svg width={size} height={size} viewBox="0 0 140 140">
            <Circle cx={72} cy={70} r={50} fill={M.primaryContainer} />
            {/* sparkles */}
            <Path d="M22 44h8M26 40v8" stroke="#A9CBEF" strokeWidth={2} strokeLinecap="round" />
            <Path d="M116 58h8M120 54v8" stroke="#A9CBEF" strokeWidth={2} strokeLinecap="round" />
            <Circle cx={30} cy={98} r={3} fill="#C4DBF3" />
            {/* page shadow, page, header band */}
            <Rect x={44} y={38} width={64} height={66} rx={8} fill="#D4E5F7" />
            <Rect x={38} y={34} width={64} height={66} rx={8} fill={M.surfaceLowest} stroke="#CFE0F2" strokeWidth={1.5} />
            <Path d="M38 42a8 8 0 0 1 8-8h48a8 8 0 0 1 8 8v12H38z" fill="#6FA8E6" />
            <Rect x={52} y={26} width={5} height={14} rx={2.5} fill={M.primary} />
            <Rect x={83} y={26} width={5} height={14} rx={2.5} fill={M.primary} />
            {cells}
            {/* check badge */}
            <Circle cx={100} cy={96} r={16} fill={M.primary} stroke={M.surfaceLowest} strokeWidth={3} />
            <Path d="M93 96l5 5 9-10" stroke="#FFFFFF" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
        </View>
    );
}
