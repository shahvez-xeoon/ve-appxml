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

const CLEAN_TAB_ICONS: Record<
  AnimatedTabIconName,
  {active: IonName; inactive: IonName}
> = {
  home: {active: 'home', inactive: 'home-outline'},
  feed: {active: 'compass', inactive: 'compass-outline'},
  search: {active: 'search', inactive: 'search-outline'},
  watchlist: {active: 'bookmark', inactive: 'bookmark-outline'},
  download: {active: 'download', inactive: 'download-outline'},
  settings: {active: 'settings', inactive: 'settings-outline'},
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
  size = 22,
}: AnimatedTabIconProps) {
  const scale = useSharedValue(active ? 1.08 : 1);
  const lift = useSharedValue(active ? -1 : 0);

  useEffect(() => {
    if (isLowMemoryTV) {
      cancelAnimation(scale);
      cancelAnimation(lift);
      scale.value = 1;
      lift.value = 0;
      return;
    }
    scale.value = withSpring(active ? 1.1 : 1, {damping: 15, stiffness: 260});
    lift.value = withSpring(active ? -1.5 : 0, {damping: 15, stiffness: 260});
    return () => {
      cancelAnimation(scale);
      cancelAnimation(lift);
    };
  }, [active, lift, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{translateY: lift.value}, {scale: scale.value}],
  }));

  const pair = CLEAN_TAB_ICONS[name] ?? CLEAN_TAB_ICONS.home;
  return (
    <Animated.View style={animatedStyle}>
      <Ionicons name={active ? pair.active : pair.inactive} size={size} color={color} />
    </Animated.View>
  );
});
