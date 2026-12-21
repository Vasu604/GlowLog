import { StyleSheet, View } from 'react-native';
import Svg, { Ellipse } from 'react-native-svg';

export function FaceOvalOverlay() {
  return (
    <View pointerEvents="none" style={styles.wrap}>
      <Svg width="100%" height="100%" viewBox="0 0 300 400">
        <Ellipse
          cx="150"
          cy="190"
          rx="92"
          ry="128"
          stroke="#D4D4D8"
          strokeWidth="2"
          strokeDasharray="8 8"
          fill="none"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
