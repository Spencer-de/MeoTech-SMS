import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  gradient?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  style,
  textStyle,
  gradient = false,
}) => {
  const buttonStyle = [
    styles.base,
    styles[size],
    styles[variant],
    disabled && styles.disabled,
    style,
  ];

  const textStyles = [
    styles.text,
    styles[`${size}Text`],
    styles[`${variant}Text`],
    disabled && styles.disabledText,
    textStyle,
  ];

  const content = (
    <>
      {loading && <ActivityIndicator size="small" color={variant === 'primary' ? '#FFFFFF' : '#2563EB'} style={styles.loader} />}
      <Text style={textStyles}>{title}</Text>
    </>
  );

  if (gradient && variant === 'primary' && !disabled) {
    return (
      <TouchableOpacity onPress={onPress} disabled={disabled || loading} style={[buttonStyle, { backgroundColor: 'transparent' }]}>
        <LinearGradient colors={['#2563EB', '#1D4ED8']} style={[StyleSheet.absoluteFill, { borderRadius: wp('2%') }]} />
        {content}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity onPress={onPress} disabled={disabled || loading} style={buttonStyle}>
      {content}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: wp('2%'),
    borderWidth: 1,
  },

  // Sizes
  small: {
    paddingHorizontal: wp('3%'),
    paddingVertical: hp('1%'),
    minHeight: hp('4%'),
  },
  medium: {
    paddingHorizontal: wp('4%'),
    paddingVertical: hp('1.5%'),
    minHeight: hp('5.5%'),
  },
  large: {
    paddingHorizontal: wp('6%'),
    paddingVertical: hp('2%'),
    minHeight: hp('6.5%'),
  },

  // Variants
  primary: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  secondary: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  outline: {
    backgroundColor: 'transparent',
    borderColor: '#2563EB',
  },
  ghost: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },

  // Text styles
  text: {
    textAlign: 'center',
    fontWeight: '600',
  },
  smallText: {
    fontSize: wp('3.5%'),
  },
  mediumText: {
    fontSize: wp('4%'),
  },
  largeText: {
    fontSize: wp('4.5%'),
  },
  primaryText: {
    color: '#FFFFFF',
  },
  secondaryText: {
    color: '#FFFFFF',
  },
  outlineText: {
    color: '#2563EB',
  },
  ghostText: {
    color: '#2563EB',
  },

  // States
  disabled: {
    opacity: 0.5,
  },
  disabledText: {
    opacity: 0.7,
  },
  loader: {
    marginRight: hp('1%'),
  },
});
