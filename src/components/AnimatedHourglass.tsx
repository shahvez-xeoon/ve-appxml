import React, {useEffect} from 'react';
import {StyleSheet, View} from 'react-native';
import Svg, {Circle, Defs, LinearGradient as SvgGradient, Stop} from 'react-native-svg';
import Animated, {cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming} from 'react-native-reanimated';

type AnimatedHourglassProps = {
  sandColor?: string;
  size?: number;
  frameColor?: string;
};

export default function AnimatedHourglass({size = 64}: AnimatedHourglassProps) {
  const rotation = useSharedValue(0);
  const pulse = useSharedValue(0.85);

  useEffect(() => {
    rotation.value = withRepeat(withTiming(360, {duration: 1100, easing: Easing.linear}), -1, false);
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.12, {duration: 650, easing: Easing.inOut(Easing.ease)}),
        withTiming(0.82, {duration: 650, easing: Easing.inOut(Easing.ease)}),
      ),
      -1,
      false,
    );
    return () => { cancelAnimation(rotation); cancelAnimation(pulse); };
  }, [pulse, rotation]);

  const spinStyle = useAnimatedStyle(() => ({transform: [{rotate: `${rotation.value}deg`}]}));
  const coreStyle = useAnimatedStyle(() => ({transform: [{scale: pulse.value}], opacity: 0.72 + (pulse.value - 0.82) * 0.8}));
  const stroke = Math.max(4, size * 0.085);
  const r = (size - stroke * 2) / 2;
  const c = 2 * Math.PI * r;

  return (
    <View style={{width: size, height: size, alignItems: 'center', justifyContent: 'center'}} pointerEvents="none">
      <Animated.View style={[StyleSheet.absoluteFill, spinStyle]}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Defs>
            <SvgGradient id="aeronRing" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#38BDF8" />
              <Stop offset="55%" stopColor="#8B5CF6" />
              <Stop offset="100%" stopColor="#EC4899" />
            </SvgGradient>
          </Defs>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.12)" strokeWidth={stroke} fill="none" />
          <Circle cx={size / 2} cy={size / 2} r={r} stroke="url(#aeronRing)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${c * 0.62} ${c * 0.38}`} fill="none" />
        </Svg>
      </Animated.View>
      <Animated.View
        style={[
          {
            width: size * 0.24,
            height: size * 0.24,
            borderRadius: size * 0.12,
            backgroundColor: '#38BDF8',
            shadowColor: '#38BDF8',
            shadowOffset: {width: 0, height: 0},
            shadowOpacity: 0.85,
            shadowRadius: 10,
          },
          coreStyle,
        ]}
      />
    </View>
  );
}
