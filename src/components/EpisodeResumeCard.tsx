import React from 'react';
import {ScrollView, StyleSheet, View} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import {useM3Colors} from '../theme/M3PaletteContext';
import {useTVFocusBorderColor} from '../lib/tv/useTVFocusBorderColor';
import {EpisodeRange} from '../lib/utils/episodeRanges';
import {TVFocusable} from './tv';
import Text from './ui/Text';

export interface ResumeTarget {
  mode: 'resume' | 'next' | 'start';
  title: string;
  seasonTitle?: string;
  progress?: number;
  remainingSeconds?: number;
}

const HEADINGS: Record<ResumeTarget['mode'], string> = {
  resume: 'Resume Watching',
  next: 'Play Next',
  start: 'Play Now',
};

const formatRemaining = (seconds: number) => {
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) return `${minutes}m left`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m left` : `${hours}h left`;
};

export const EpisodeResumeCard = React.forwardRef<
  View,
  {target: ResumeTarget; onPress: () => void}
>(({target, onPress}, ref) => {
  const focusBorderColor = useTVFocusBorderColor();
  const details = [
    target.seasonTitle,
    target.title,
    target.mode === 'resume' && target.remainingSeconds
      ? formatRemaining(target.remainingSeconds)
      : undefined,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <TVFocusable
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={`${HEADINGS[target.mode]} ${details}`}
      borderRadius={20}
      focusScale={1.02}
      focusBorderColor={focusBorderColor}
      onPress={onPress}
      style={{
        backgroundColor: '#1E1A3A',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(196, 214, 255, 0.36)',
        marginBottom: 16,
        overflow: 'hidden',
      }}>
      <LinearGradient
        pointerEvents="none"
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        colors={['#2563EB', '#7C3AED', '#DB2777']}
        style={StyleSheet.absoluteFill}
      />
      <View
        style={{
          alignItems: 'center',
          flexDirection: 'row',
          gap: 14,
          paddingHorizontal: 18,
          paddingVertical: 15,
        }}>
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: 'rgba(255, 255, 255, 0.22)',
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.35)',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Ionicons
            name={target.mode === 'next' ? 'play-skip-forward' : 'play'}
            size={20}
            color="#FFFFFF"
            style={{marginLeft: target.mode === 'next' ? 0 : 2}}
          />
        </View>
        <View style={{flex: 1}}>
          <Text
            role="titleMedium"
            style={{color: '#FFFFFF', fontWeight: '700'}}>
            {HEADINGS[target.mode]}
          </Text>
          <Text
            role="bodySmall"
            numberOfLines={1}
            style={{color: 'rgba(255,255,255,0.88)', marginTop: 1}}>
            {details}
          </Text>
        </View>
      </View>
      {target.mode === 'resume' && target.progress !== undefined && (
        <View style={{backgroundColor: 'rgba(0,0,0,0.28)', height: 4}}>
          <View
            style={{
              backgroundColor: '#FFFFFF',
              height: 4,
              width: `${Math.min(100, Math.max(2, target.progress * 100))}%`,
            }}
          />
        </View>
      )}
    </TVFocusable>
  );
});

export const EpisodeRangeChips: React.FC<{
  ranges: EpisodeRange[];
  selectedStart: number;
  onSelect: (range: EpisodeRange) => void;
}> = ({ranges, selectedStart, onSelect}) => {
  const colors = useM3Colors();
  const focusBorderColor = useTVFocusBorderColor();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{gap: 8, paddingVertical: 4}}
      style={{marginTop: 8}}>
      {ranges.map(range => {
        const selected = range.start === selectedStart;
        const label = `${range.start + 1}–${range.end}`;
        return (
          <TVFocusable
            key={range.start}
            accessibilityRole="button"
            accessibilityLabel={`Episodes ${label}`}
            accessibilityState={{selected}}
            borderRadius={999}
            focusScale={1}
            focusBorderColor={focusBorderColor}
            onPress={() => onSelect(range)}
            style={{
              backgroundColor: selected
                ? 'rgba(108, 140, 255, 0.28)'
                : 'rgba(22, 19, 42, 0.72)',
              borderColor: selected
                ? 'rgba(165, 180, 252, 0.55)'
                : 'rgba(165, 180, 252, 0.14)',
              borderRadius: 999,
              borderWidth: 1,
              paddingHorizontal: 16,
              paddingVertical: 8,
            }}>
            <Text
              role="labelLarge"
              style={{
                color: selected ? '#FFFFFF' : colors.onSurfaceVariant,
                fontWeight: selected ? '700' : '500',
              }}>
              {label}
            </Text>
          </TVFocusable>
        );
      })}
    </ScrollView>
  );
};
