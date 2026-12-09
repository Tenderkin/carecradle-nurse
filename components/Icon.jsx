// Icons drawn as shapes (Lucide, SVG) instead of icon-font characters. Android's "High contrast text" setting recolours
// text, and icon fonts are text, so font icons turned black; SVG icons keep their colour.
// Same use as @expo/vector-icons: <Feather name="clock" size={16} color="#5E49FE" />. One name table for every set the
// app used, so the old names keep working. className / style (e.g. a round coloured background) go on a wrapping View.
import {
    ArrowRight, Bell, Calendar, CalendarCheck, CalendarDays, CalendarMinus, Camera, ChevronLeft, ChevronRight, ChevronUp,
    Circle, CircleCheck, CirclePlus, ClipboardCheck, Clock, ClockAlert, Dot, FileText, Headphones, House, Lock, LogIn, LogOut,
    Mail, MapPin, Phone, Plus, Shield, Sun, Trash2, Upload, User, X,
} from 'lucide-react-native';
import { View } from 'react-native';

const SHAPES = {
    // Feather
    calendar: Calendar, 'chevron-left': ChevronLeft, 'chevron-right': ChevronRight, 'chevron-up': ChevronUp, clock: Clock,
    'log-in': LogIn, 'log-out': LogOut, 'map-pin': MapPin, phone: Phone, plus: Plus, shield: Shield, 'check-circle': CircleCheck,
    sun: Sun, headphones: Headphones, user: User, 'file-text': FileText, lock: Lock,
    // MaterialCommunityIcons
    'calendar-check-outline': CalendarCheck, 'clock-outline': Clock, 'clock-alert-outline': ClockAlert, 'calendar-minus': CalendarMinus,
    upload: Upload, 'home-outline': House, 'calendar-month-outline': CalendarDays, 'clipboard-check-outline': ClipboardCheck,
    'account-outline': User,
    // AntDesign, Entypo, FontAwesome5, Ionicons, MaterialIcons
    arrowright: ArrowRight, clockcircle: Clock, pluscircle: CirclePlus, cross: X, 'dot-single': Dot, 'user-alt': User,
    document: FileText, mail: Mail, notifications: Bell, 'camera-alt': Camera, delete: Trash2,
};

export function Icon({ name, size = 24, color = '#25283D', strokeWidth = 2, className, style }) {
    const Shape = SHAPES[name] ?? Circle;
    if (!SHAPES[name]) console.warn(`Icon "${name}" has no shape in components/Icon.jsx`);
    const shape = <Shape size={size} color={color} strokeWidth={strokeWidth} />;
    return className || style ? <View className={className} style={style}>{shape}</View> : shape;
}

// Drop-in names for the former @expo/vector-icons sets.
export const Feather = Icon;
export const MaterialCommunityIcons = Icon;
export const MaterialIcons = Icon;
export const Ionicons = Icon;
export const AntDesign = Icon;
export const Entypo = Icon;
export const FontAwesome5 = Icon;
