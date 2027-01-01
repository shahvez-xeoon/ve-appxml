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
    lowest: 'rgba(6, 20, 34, 0.56)',
    low: 'rgba(10, 30, 48, 0.58)',
    default: 'rgba(14, 42, 66, 0.60)',
    high: 'rgba(18, 54, 82, 0.64)',
    highest: 'rgba(24, 68, 102, 0.68)',
  };
  const lightGlass: Record<SurfaceLevel, string> = {
    lowest: 'rgba(255, 255, 255, 0.72)',
    low: 'rgba(242, 251, 255, 0.76)',
    default: 'rgba(232, 247, 255, 0.78)',
    high: 'rgba(220, 242, 255, 0.82)',
    highest: 'rgba(208, 238, 255, 0.86)',
  };
  const backgrounds = isLight ? lightGlass : darkGlass;

  return (
    <View
      {...props}
      style={[
        {
          backgroundColor: backgrounds[level],
          borderRadius: isTV ? 22 : 24,
          borderWidth: outlined ? 1.2 : 1,
          borderColor: isLight
            ? 'rgba(14, 116, 144, 0.18)'
            : outlined
              ? 'rgba(186, 240, 255, 0.36)'
              : 'rgba(165, 232, 255, 0.20)',
          overflow: 'hidden',
        },
        style,
      ]}>
      <LinearGradient
        pointerEvents="none"
        colors={
          isLight
            ? [
                'rgba(255, 255, 255, 0.55)',
                'rgba(56, 189, 248, 0.04)',
                'rgba(255, 255, 255, 0.10)',
              ]
            : [
                'rgba(186, 240, 255, 0.14)',
                'rgba(56, 189, 248, 0.03)',
                'rgba(4, 18, 30, 0.12)',
              ]
        }
        locations={[0, 0.42, 1]}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
};

export default Surface;
