import { View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';

export type DonutSlice = { key: string; percent: number; color: string };

type Props = {
  slices: DonutSlice[];
  /** Outer diameter, defaults to 62% of screen width */
  size?: number;
  /** Ring thickness as a fraction of the diameter */
  thickness?: number;
};

export function DonutChart({ slices, size, thickness = 0.26 }: Props) {
  const diameter = size ?? wp('62%');
  const stroke = diameter * thickness;
  const radius = (diameter - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  const visible = slices.filter(s => s.percent > 0);
  const sum = visible.reduce((t, s) => t + s.percent, 0) || 1;

  let offset = 0;
  const arcs = visible.map(s => {
    const fraction = s.percent / sum;
    const arc = {
      key: s.key,
      color: s.color,
      length: fraction * circumference,
      offset: offset * circumference,
    };
    offset += fraction;
    return arc;
  });

  return (
    <View style={{ alignItems: 'center', paddingVertical: hp('1.5%') }}>
      <Svg width={diameter} height={diameter}>
        <G rotation={-90} originX={diameter / 2} originY={diameter / 2}>
          {arcs.map(a => (
            <Circle
              key={a.key}
              cx={diameter / 2}
              cy={diameter / 2}
              r={radius}
              stroke={a.color}
              strokeWidth={stroke}
              fill="none"
              strokeDasharray={`${a.length} ${circumference - a.length}`}
              strokeDashoffset={-a.offset}
            />
          ))}
        </G>
      </Svg>
    </View>
  );
}
