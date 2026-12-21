import { useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

interface BeforeAfterSliderProps {
  beforeUri: string;
  afterUri: string;
}

export function BeforeAfterSlider({ beforeUri, afterUri }: BeforeAfterSliderProps) {
  const [width, setWidth] = useState(1);
  const split = useSharedValue(0.5);

  const onLayout = (event: LayoutChangeEvent) => {
    setWidth(event.nativeEvent.layout.width);
  };

  const pan = Gesture.Pan().onChange((event) => {
    const next = Math.max(0.05, Math.min(0.95, split.value + event.changeX / width));
    split.value = next;
  });

  const clipStyle = useAnimatedStyle(() => ({
    width: `${split.value * 100}%`,
  }));

  return (
    <GestureDetector gesture={pan}>
      <View style={styles.wrap} onLayout={onLayout} accessibilityLabel="Before and after comparison">
        <Image source={{ uri: afterUri }} style={styles.image} contentFit="cover" />
        <Animated.View style={[styles.clip, clipStyle]}>
          <Image source={{ uri: beforeUri }} style={[styles.image, { width }]} contentFit="cover" />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 280, borderRadius: 16, overflow: 'hidden' },
  image: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  clip: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
});
