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
import { useAppTheme } from '../../hooks/useAppTheme';
import { RootStackParamList } from '../../navigation/navigationTypes';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props) {
  const { colors, radius, shadows, spacing, typography } = useAppTheme();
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
      <Text
        style={[
          typography.label,
          { color: colors.text, marginTop: spacing.md, marginBottom: spacing.xs },
        ]}
      >
        {label}
      </Text>
      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: colors.inputBg,
            borderColor: colors.border,
            borderRadius: radius.md,
            paddingHorizontal: spacing.sm + 2,
          },
        ]}
      >
        <Feather name={icon} size={17} color={colors.forestGreen} />
        <Controller
          control={control}
          name={name}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder={placeholder}
              placeholderTextColor={colors.secondaryText}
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
              color={colors.secondaryText}
            />
          </TouchableOpacity>
        )}
      </View>

      {errors[name] && (
        <Text style={[styles.errorText, { color: colors.danger }]}>
          {errors[name].message}
        </Text>
      )}
    </>
  );

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View
        style={[
          styles.ambientTopGlow,
          { backgroundColor: colors.surfaceElevated },
        ]}
        pointerEvents="none"
      />

      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.xl,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.brandHeader, { marginBottom: spacing.md }]}>
          <Text
            style={[
              typography.brandTitle,
              { fontSize: 28, color: colors.heading },
            ]}
          >
            BOOKIE
          </Text>
          <View
            style={[
              styles.goldRule,
              { backgroundColor: colors.accent, marginTop: spacing.xs },
            ]}
          />
        </View>

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderRadius: radius.xl,
              padding: spacing.lg,
              borderColor: colors.border,
              ...shadows.md,
            },
          ]}
        >
          <Text
            style={[typography.h1, { fontSize: 24, color: colors.heading }]}
          >
            Create Account
          </Text>
          <Text
            style={[
              typography.bodySmall,
              { color: colors.secondaryText, marginTop: spacing.xxs },
            ]}
          >
            Start your personal reading journey.
          </Text>

          {renderField(
            'firstName',
            'First Name',
            'Enter your first name',
            'user'
          )}
          {renderField('lastName', 'Last Name', 'Enter your last name', 'user')}
          {renderField('email', 'Email', 'Enter your email', 'mail')}
          {renderField('username', 'Username', 'Choose a username', 'at-sign')}
          {renderField(
            'password',
            'Password',
            'Create a password',
            'lock',
            true
          )}

          {!!errorMessage && (
            <View
              style={[
                styles.errorBanner,
                {
                  backgroundColor: colors.dangerLight,
                  borderRadius: radius.sm,
                  padding: spacing.sm,
                  marginTop: spacing.md,
                },
              ]}
            >
              <Text style={[styles.errorBannerText, { color: colors.danger }]}>
                {errorMessage}
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.button,
              {
                backgroundColor: colors.forestGreen,
                borderRadius: radius.md,
                marginTop: spacing.lg,
                ...shadows.sm,
              },
              isLoading && styles.buttonDisabled,
            ]}
            activeOpacity={0.85}
            onPress={() => {
              void handleSubmit(onRegister)();
            }}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={colors.onPrimary} />
            ) : (
              <Text style={[typography.button, { color: colors.onPrimary }]}>
                Create Account
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.loginRow,
            { marginTop: spacing.lg, marginBottom: spacing.md },
          ]}
        >
          <Text style={[typography.bodySmall, { color: colors.secondaryText }]}>
            Already have an account?
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={[styles.loginLink, { color: colors.forestGreen }]}>
              {' '}
              Sign In
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  ambientTopGlow: {
    position: 'absolute',
    top: -100,
    left: -50,
    width: 240,
    height: 240,
    borderRadius: 120,
    opacity: 0.65,
  },
  brandHeader: {
    alignItems: 'center',
  },
  goldRule: {
    width: 40,
    height: 2,
    borderRadius: 1,
  },
  card: {
    borderWidth: 1,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    minHeight: 50,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
    fontSize: 15,
  },
  errorText: {
    fontSize: 12,
    marginTop: 5,
  },
  errorBanner: {
    width: '100%',
  },
  errorBannerText: {
    fontSize: 13,
    textAlign: 'center',
  },
  button: {
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.75,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginLink: {
    fontWeight: '700',
    fontSize: 14,
  },
});
