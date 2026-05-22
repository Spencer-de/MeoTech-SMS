import React, { useState } from 'react';
import { View, TextInput, Text, StyleSheet, TextInputProps, ViewStyle } from 'react-native';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  containerStyle,
  leftIcon,
  rightIcon,
  style,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[
        styles.inputContainer,
        isFocused && styles.focused,
        error && styles.error,
      ]}>
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
        <TextInput
          style={[styles.input, style]}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholderTextColor='#9CA3AF'
          {...props}
        />
        {rightIcon && <View style={styles.rightIcon}>{rightIcon}</View>}
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: hp('2%'),
  },
  label: {
    fontSize: wp('3.5%'),
    lineHeight: wp('5%'),
    color: '#1F2937',
    marginBottom: hp('0.5%'),
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: wp('2%'),
    backgroundColor: '#FFFFFF',
  },
  focused: {
    borderColor: '#2563EB',
  },
  error: {
    borderColor: '#EF4444',
  },
  input: {
    flex: 1,
    paddingHorizontal: wp('4%'),
    paddingVertical: hp('1%'),
    fontSize: wp('4%'),
    lineHeight: wp('6%'),
    color: '#1F2937',
    minHeight: hp('5.5%'),
  },
  leftIcon: {
    paddingLeft: wp('4%'),
  },
  rightIcon: {
    paddingRight: wp('4%'),
  },
  errorText: {
    fontSize: wp('3%'),
    lineHeight: wp('4%'),
    color: '#EF4444',
    marginTop: hp('0.5%'),
  },
});
