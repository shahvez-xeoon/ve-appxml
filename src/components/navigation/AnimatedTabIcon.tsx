import React, {useEffect} from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import {isLowMemoryTV} from '../../lib/tv/performance';

export type AnimatedTabIconName =
  | 'home'
  | 'feed'
  | 'search'
  | 'watchlist'
  | 'download'
  | 'settings';

type IonName = React.ComponentProps<typeof Ionicons>['name'];

const AERON_TAB_ICONS: Record<
  AnimatedTabIconName,
  {active: IonName; inactive: IonName}
> = {
  home: {active: 'prism', inactive: 'prism-outline'},
  feed: {active: 'flame', inactive: 'flame-outline'},
  search: {active: 'search', inactive: 'search-outline'},
  watchlist: {active: 'albums', inactive: 'albums-outline'},
  download: {active: 'cloud-download', inactive: 'cloud-download-outline'},
  settings: {active: 'options', inactive: 'options-outline'},
};

type AnimatedTabIconProps = {
  name: AnimatedTabIconName;
  active: boolean;
  color: string;
  size?: number;
};

export const AnimatedTabIcon = React.memo(function AnimatedTabIcon({
  name,
  active,
  color,
  size = 24,
}: AnimatedTabIconProps) {
  const scale = useSharedValue(active ? 1.12 : 1);

  useEffect(() => {
    if (isLowMemoryTV) {
      cancelAnimation(scale);
      scale.value = 1;
      return;
    }
    scale.value = withSpring(active ? 1.14 : 1, {
      damping: 14,
      stiffness: 240,
    });
    return () => cancelAnimation(scale);
  }, [active, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{scale: scale.value}],
  }));

  const pair = AERON_TAB_ICONS[name] ?? AERON_TAB_ICONS.home;
  const iconName = active ? pair.active : pair.inactive;

  return (
    <Animated.View style={animatedStyle}>
      <Ionicons name={iconName} size={size} color={color} />
    </Animated.View>
  );
});
