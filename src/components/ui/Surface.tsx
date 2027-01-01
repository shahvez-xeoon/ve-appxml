import React from 'react';
import {StyleSheet, View, ViewProps} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useM3Colors} from '../../theme/M3PaletteContext';
import {isLightHex} from '../../theme/seeds';
import {isTV} from '../../lib/tv';

type SurfaceLevel = 'lowest' | 'low' | 'default' | 'high' | 'highest';

interface SurfaceProps extends ViewProps {
  level?: SurfaceLevel;
  outlined?: boolean;
}

const Surface = ({
  level = 'default',
  outlined = false,
  style,
  children,
  ...props
}: SurfaceProps) => {
  const colors = useM3Colors();
  const isLight = isLightHex(colors.background);
  const darkGlass: Record<SurfaceLevel, string> = {
    lowest: 'rgba(13, 11, 25, 0.72)',
    low: 'rgba(18, 16, 34, 0.74)',
    default: 'rgba(22, 19, 42, 0.76)',
    high: 'rgba(28, 24, 52, 0.80)',
    highest: 'rgba(35, 30, 64, 0.84)',
  };
  const lightGlass: Record<SurfaceLevel, string> = {
    lowest: 'rgba(255, 255, 255, 0.78)',
    low: 'rgba(248, 248, 255, 0.82)',
    default: 'rgba(242, 243, 255, 0.84)',
    high: 'rgba(235, 237, 255, 0.88)',
    highest: 'rgba(228, 231, 255, 0.92)',
  };
  const backgrounds = isLight ? lightGlass : darkGlass;

  return (
    <View
      {...props}
      style={[
        {
          backgroundColor: backgrounds[level],
          borderRadius: isTV ? 20 : 22,
          borderWidth: 1,
          borderColor: isLight
            ? 'rgba(99, 102, 241, 0.14)'
            : outlined
              ? 'rgba(165, 180, 252, 0.30)'
              : 'rgba(165, 180, 252, 0.13)',
          overflow: 'hidden',
        },
        style,
      ]}>
      <LinearGradient
        pointerEvents="none"
        colors={
          isLight
            ? ['rgba(255, 255, 255, 0.65)', 'rgba(255, 255, 255, 0.0)']
            : ['rgba(255, 255, 255, 0.08)', 'rgba(108, 140, 255, 0.02)', 'rgba(0, 0, 0, 0.14)']
        }
        locations={isLight ? [0, 0.45] : [0, 0.38, 1]}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
};

export default Surface;
