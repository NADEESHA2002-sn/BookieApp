import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Feather } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { useRegisterMutation } from '../../api/authApi';
import {
  registerSchema,
  RegisterFormData,
} from '../../features/auth/authValidation';
import { RootStackParamList } from '../../navigation/navigationTypes';
import {
  COLORS,
  RADIUS,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props) {
  const [registerUser, { isLoading }] = useRegisterMutation();
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      username: '',
      password: '',
    },
  });

  const onRegister = async (data: RegisterFormData) => {
    setErrorMessage('');

    try {
      await registerUser(data).unwrap();

      Alert.alert(
        'Registration successful',
        'Your registration request was submitted. Please use a supported demo account to log in because this API does not permanently create accounts.',
        [
          {
            text: 'Continue to Login',
            onPress: () => navigation.navigate('Login'),
          },
        ]
      );
    } catch {
      setErrorMessage('Registration failed. Please try again.');
    }
  };

  const renderField = (
    name: keyof RegisterFormData,
    label: string,
    placeholder: string,
    icon: keyof typeof Feather.glyphMap,
    secure = false
  ) => (
    <>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputContainer}>
        <Feather name={icon} size={17} color={COLORS.forestGreen} />
        <Controller
          control={control}
          name={name}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={styles.input}
              placeholder={placeholder}
              placeholderTextColor={COLORS.secondaryText}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              secureTextEntry={secure && !showPassword}
              autoCapitalize={
                name === 'email' || name === 'username' ? 'none' : 'words'
              }
              keyboardType={name === 'email' ? 'email-address' : 'default'}
            />
          )}
        />

        {secure && (
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            hitSlop={8}
          >
            <Feather
              name={showPassword ? 'eye-off' : 'eye'}
              size={18}
              color={COLORS.secondaryText}
            />
          </TouchableOpacity>
        )}
      </View>

      {errors[name] && (
        <Text style={styles.errorText}>{errors[name].message}</Text>
      )}
    </>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.ambientTopGlow} pointerEvents="none" />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brandHeader}>
          <Text style={styles.logo}>BOOKIE</Text>
          <View style={styles.goldRule} />
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Create Account</Text>
          <Text style={styles.subtitle}>
            Start your personal reading journey.
          </Text>

          {renderField('firstName', 'First Name', 'Enter your first name', 'user')}
          {renderField('lastName', 'Last Name', 'Enter your last name', 'user')}
          {renderField('email', 'Email', 'Enter your email', 'mail')}
          {renderField('username', 'Username', 'Choose a username', 'at-sign')}
          {renderField('password', 'Password', 'Create a password', 'lock', true)}

          {!!errorMessage && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{errorMessage}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            activeOpacity={0.85}
            onPress={() => {
              void handleSubmit(onRegister)();
            }}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.buttonText}>Create Account</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.loginRow}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginLink}> Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.creamBackground,
  },
  ambientTopGlow: {
    position: 'absolute',
    top: -100,
    left: -50,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: COLORS.lightSage,
    opacity: 0.65,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xl,
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  logo: {
    ...TYPOGRAPHY.brandTitle,
    fontSize: 28,
  },
  goldRule: {
    width: 40,
    height: 2,
    borderRadius: 1,
    backgroundColor: COLORS.softGold,
    marginTop: SPACING.xs,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.md,
  },
  heading: {
    ...TYPOGRAPHY.h1,
    fontSize: 24,
  },
  subtitle: {
    ...TYPOGRAPHY.bodySmall,
    marginTop: SPACING.xxs,
  },
  label: {
    ...TYPOGRAPHY.label,
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.creamBackground,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.sm + 2,
    minHeight: 50,
  },
  input: {
    flex: 1,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    color: COLORS.mainText,
    fontSize: 15,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    marginTop: 5,
  },
  errorBanner: {
    backgroundColor: COLORS.dangerLight,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
    marginTop: SPACING.md,
  },
  errorBannerText: {
    color: COLORS.danger,
    fontSize: 13,
    textAlign: 'center',
  },
  button: {
    backgroundColor: COLORS.forestGreen,
    minHeight: 54,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.lg,
    ...SHADOWS.sm,
  },
  buttonDisabled: {
    opacity: 0.75,
  },
  buttonText: {
    ...TYPOGRAPHY.button,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  footerText: {
    ...TYPOGRAPHY.bodySmall,
  },
  loginLink: {
    color: COLORS.forestGreen,
    fontWeight: '700',
    fontSize: 14,
  },
});
