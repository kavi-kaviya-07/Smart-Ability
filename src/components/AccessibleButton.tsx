import React from 'react';
import { 
  TouchableOpacity, 
  Text, 
  StyleSheet, 
  ViewStyle, 
  TextStyle, 
  TouchableOpacityProps 
} from 'react-native';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

interface AccessibleButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'accent';
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const AccessibleButton: React.FC<AccessibleButtonProps> = ({
  title,
  variant = 'primary',
  style,
  textStyle,
  ...props
}) => {
  const getBackgroundColor = () => {
    switch (variant) {
      case 'secondary':
        return colors.surface;
      case 'accent':
        return colors.accent;
      case 'primary':
      default:
        return colors.primary;
    }
  };

  const getTextColor = () => {
    if (variant === 'secondary') {
      return colors.primary;
    }
    return colors.textInverse;
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        { backgroundColor: getBackgroundColor() },
        variant === 'secondary' && styles.secondaryBorder,
        style,
      ]}
      activeOpacity={0.8}
      // Accessibility props
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={title}
      {...props}
    >
      <Text style={[
        styles.text, 
        { color: getTextColor() },
        textStyle
      ]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    // Ensure minimum touch target size of 56px for accessibility
    minHeight: spacing.touchTargetMin,
    borderRadius: spacing.borderRadiusSm,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    marginVertical: spacing.sm,
  },
  secondaryBorder: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  text: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
});
