import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { useLoginMutation } from '../../api/authApi';
import { loginSchema, LoginFormData } from '../../features/auth/authValidation';
import { authStorage } from '../../features/auth/authStorage';
import { setUser } from '../../features/auth/authSlice';
import { useAppDispatch } from '../../hooks/reduxHooks';
import { useAppTheme } from '../../hooks/useAppTheme';
import StorybookIllustration from '../../components/StorybookIllustration';
import { RootStackParamList } from '../../navigation/navigationTypes';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { colors, radius, shadows, spacing, typography } = useAppTheme();
  const [login, { isLoading }] = useLoginMutation();
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onLogin = async (data: LoginFormData) => {
    setErrorMessage('');

    try {
      const response = await login(data).unwrap();

      await authStorage.saveTokens(
        response.accessToken,
        response.refreshToken
      );

      dispatch(
        setUser({
          id: response.id,
          username: response.username,
          email: response.email,
          firstName: response.firstName,
          lastName: response.lastName,
          image: response.image,
        })
      );
    } catch {
      setErrorMessage(
        'Login failed. Please check your username and password.'
      );
    }
  };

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
        <View style={[styles.brandContainer, { marginBottom: spacing.lg }]}>
          <StorybookIllustration scale={0.58} animated={false} />
          <Text
            style={[
              typography.brandTitle,
              { color: colors.heading, marginTop: -6 },
            ]}
          >
            BOOKIE
          </Text>
          <View
            style={[
              styles.goldRule,
              { backgroundColor: colors.accent, marginVertical: spacing.xs },
            ]}
          />
          <Text
            style={[
              typography.tagline,
              { fontSize: 13.5, color: colors.secondaryText },
            ]}
          >
            Every book opens a new world.
          </Text>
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
            style={[typography.h1, { fontSize: 25, color: colors.heading }]}
          >
            Welcome Back
          </Text>
          <Text
            style={[
              typography.bodySmall,
              { color: colors.secondaryText, marginTop: spacing.xxs },
            ]}
          >
            Sign in to continue your reading journey.
          </Text>

          <Text
            style={[
              typography.label,
              {
                color: colors.text,
                marginTop: spacing.md + 2,
                marginBottom: spacing.xs,
              },
            ]}
          >
            Username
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
            <Feather name="user" size={18} color={colors.forestGreen} />
            <Controller
              control={control}
              name="username"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="Enter your username"
                  placeholderTextColor={colors.secondaryText}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  autoCapitalize="none"
                />
              )}
            />
          </View>
          {errors.username && (
            <Text style={[styles.errorText, { color: colors.danger }]}>
              {errors.username.message}
            </Text>
          )}

          <Text
            style={[
              typography.label,
              {
                color: colors.text,
                marginTop: spacing.md + 2,
                marginBottom: spacing.xs,
              },
            ]}
          >
            Password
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
            <Feather name="lock" size={18} color={colors.forestGreen} />
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="Enter your password"
                  placeholderTextColor={colors.secondaryText}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
              )}
            />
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
          </View>
          {errors.password && (
            <Text style={[styles.errorText, { color: colors.danger }]}>
              {errors.password.message}
            </Text>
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
              <Text style={[styles.errorMessage, { color: colors.danger }]}>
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
              void handleSubmit(onLogin)();
            }}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={colors.onPrimary} />
            ) : (
              <Text style={[typography.button, { color: colors.onPrimary }]}>
                Sign In
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={[styles.signupRow, { marginTop: spacing.lg }]}>
          <Text style={[typography.bodySmall, { color: colors.secondaryText }]}>
            Don&apos;t have an account?
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={[styles.signupLink, { color: colors.forestGreen }]}>
              {' '}
              Sign Up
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
    top: -110,
    right: -60,
    width: 260,
    height: 260,
    borderRadius: 130,
    opacity: 0.65,
  },
  brandContainer: {
    alignItems: 'center',
  },
  goldRule: {
    width: 44,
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
    minHeight: 52,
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
  errorMessage: {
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
  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupLink: {
    fontWeight: '700',
    fontSize: 14,
  },
});
