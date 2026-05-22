import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  padding?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
  elevation?: boolean;
}

const paddingMap = {
  xs:  hp('0.5%'),
  sm:  hp('1%'),
  md:  hp('2%'),
  lg:  hp('3%'),
  xl:  hp('4%'),
  xxl: hp('6%'),
};

export const Card: React.FC<CardProps> = ({
  children,
  style,
  padding = 'md',
  elevation = true,
}) => {
  return (
    <View style={[
      styles.card,
      { padding: paddingMap[padding] },
      elevation && styles.elevation,
      style
    ]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: wp('3%'),
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  elevation: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
});
