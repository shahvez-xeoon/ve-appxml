import React from 'react';
import {View} from 'react-native';
import AnimatedHourglass from '../../../AnimatedHourglass';
import {styles} from './styles';

interface LoaderProps {
  color?: string;
}

export const Loader = ({color}: LoaderProps) => (
  <View style={styles.container}>
    <AnimatedHourglass sandColor={color} size={62} />
  </View>
);
