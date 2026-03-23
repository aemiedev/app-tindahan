import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, SafeAreaView,
  TextInput, ActivityIndicator, Alert, KeyboardAvoidingView,
  Platform, ScrollView, Image
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';
import { COLORS } from '../theme';
import { s, f, GRADIENT } from './styles/Login';

// ── Input field ────────────────────────────────────────────────────────────────
function InputField({ label, value, onChangeText, placeholder, secureTextEntry, keyboardType, autoCapitalize }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={f.wrap}>
      <Text style={f.label}>{label}</Text>
      <TextInput
        style={[f.input, focused && f.inputFocused]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#C4A090"
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType || 'default'}
        autoCapitalize={autoCapitalize || 'none'}
        autoCorrect={false}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
    </View>
  );
}

// ── Gradient Button ────────────────────────────────────────────────────────────
function GradientButton({ label, onPress, loading, disabled }) {
  return (
    <TouchableOpacity
      style={[s.primaryBtn, disabled && s.disabledBtn]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}>
      <LinearGradient
        colors={GRADIENT.button}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={s.primaryBtnGradient}
      />
      {loading
        ? <ActivityIndicator color="#FFFFFF" size="small" />
        : <Text style={s.primaryBtnText}>{label}</Text>}
    </TouchableOpacity>
  );
}

// ── Login form ─────────────────────────────────────────────────────────────────
function LoginForm({ onSwitch }) {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);

  const handleLogin = async () => {
    if (!email.trim())    { Alert.alert('Required', 'Please enter your email.'); return; }
    if (!password.trim()) { Alert.alert('Required', 'Please enter your password.'); return; }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }

    try {
      setLoading(true);
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      setLoading(false);
      switch (error.code) {
        case 'auth/user-not-found':
          Alert.alert('Not Found', 'No account found with this email. Please register first.'); break;
        case 'auth/wrong-password':
          Alert.alert('Wrong Password', 'Incorrect password. Please try again.'); break;
        case 'auth/invalid-email':
          Alert.alert('Invalid Email', 'Please enter a valid email address.'); break;
        case 'auth/too-many-requests':
          Alert.alert('Too Many Attempts', 'Account temporarily locked. Try again later.'); break;
        case 'auth/invalid-credential':
          Alert.alert('Invalid Credentials', 'Email or password is incorrect.'); break;
        default:
          Alert.alert('Login Failed', error.message);
      }
    }
  };

  return (
    <View style={s.form}>
      <Text style={s.formTitle}>Welcome back! 👋</Text>
      <Text style={s.formSub}>Sign in to manage your tindahan</Text>

      <InputField label="Email Address" value={email} onChangeText={setEmail}
        placeholder="you@gmail.com" keyboardType="email-address" />
      <InputField label="Password" value={password} onChangeText={setPassword}
        placeholder="Enter your password" secureTextEntry />

      <GradientButton label="Sign In" onPress={handleLogin} loading={loading} disabled={loading} />

      <View style={s.switchRow}>
        <Text style={s.switchText}>Don't have an account? </Text>
        <TouchableOpacity onPress={onSwitch}>
          <Text style={s.switchLink}>Register here</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ── Register form ──────────────────────────────────────────────────────────────
function RegisterForm({ onSwitch }) {
  const [name, setName]           = useState('');
  const [storeName, setStoreName] = useState('');
  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [confirm, setConfirm]     = useState('');
  const [loading, setLoading]     = useState(false);

  const handleRegister = async () => {
    if (!name.trim())      { Alert.alert('Required', 'Please enter your full name.'); return; }
    if (!storeName.trim()) { Alert.alert('Required', 'Please enter your store name.'); return; }
    if (!email.trim())     { Alert.alert('Required', 'Please enter your email address.'); return; }
    if (!password.trim())  { Alert.alert('Required', 'Please enter a password.'); return; }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.'); return;
    }
    if (password.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters.'); return;
    }
    if (password !== confirm) {
      Alert.alert('Password Mismatch', 'Passwords do not match. Please try again.'); return;
    }

    try {
      setLoading(true);
      const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const firebaseUser = result.user;

      await updateProfile(firebaseUser, { displayName: name.trim() });

      await setDoc(doc(db, 'users', firebaseUser.uid), {
        uid:       firebaseUser.uid,
        name:      name.trim(),
        email:     email.trim(),
        storeName: storeName.trim(),
        createdAt: new Date().toISOString(),
        plan:      'free',
      });
    } catch (error) {
      setLoading(false);
      switch (error.code) {
        case 'auth/email-already-in-use':
          Alert.alert('Email Taken', 'An account with this email already exists. Please log in instead.'); break;
        case 'auth/invalid-email':
          Alert.alert('Invalid Email', 'Please enter a valid email address.'); break;
        case 'auth/weak-password':
          Alert.alert('Weak Password', 'Please choose a stronger password (min. 6 characters).'); break;
        default:
          Alert.alert('Registration Failed', error.message);
      }
    }
  };

  return (
    <View style={s.form}>
      <Text style={s.formTitle}>Create your account.</Text>
      <Text style={s.formSub}>Set up your sari-sari store</Text>

      <InputField label="Full Name"        value={name}      onChangeText={setName}      placeholder="e.g. Maria Santos"            autoCapitalize="words" />
      <InputField label="Store Name"       value={storeName} onChangeText={setStoreName} placeholder="e.g. Maria's Sari-Sari Store" autoCapitalize="words" />
      <InputField label="Email Address"    value={email}     onChangeText={setEmail}     placeholder="you@gmail.com"                keyboardType="email-address" />
      <InputField label="Password"         value={password}  onChangeText={setPassword}  placeholder="Minimum 6 characters"         secureTextEntry />
      <InputField label="Confirm Password" value={confirm}   onChangeText={setConfirm}   placeholder="Re-enter your password"       secureTextEntry />

      <GradientButton label="Create Account" onPress={handleRegister} loading={loading} disabled={loading} />

      <View style={s.switchRow}>
        <Text style={s.switchText}>Already have an account? </Text>
        <TouchableOpacity onPress={onSwitch}>
          <Text style={s.switchLink}>Sign in here</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ── Main Auth Screen ───────────────────────────────────────────────────────────
export default function LoginScreen() {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <SafeAreaView style={s.root}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={s.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">

          {/* Hero gradient background */}
          <LinearGradient
            colors={GRADIENT.hero}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={s.heroBg}
          />

          {/* Decorative circles over gradient */}
          <View style={s.topDecor}>
            <View style={s.circle1} />
            <View style={s.circle2} />
            <View style={s.circle3} />
          </View>

          {/* Logo */}
          <View style={s.logoArea}>
            <View style={s.logoBox}>
                 <Image
             source={require('./assets/adaptive-icon.png')}
             style={{ width: 90, height: 90 }}
           />
            </View>
            <Text style={s.appName}>TindaHero</Text>
            {/* <Text style={s.tagline}>Your sari-sari store, simplified.</Text> */}
          </View>

          {/* Tab switcher */}
          <View style={s.tabs}>
            <TouchableOpacity style={[s.tab, isLogin && s.tabActive]} onPress={() => setIsLogin(true)}>
              <Text style={[s.tabText, isLogin && s.tabTextActive]}>Sign In</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.tab, !isLogin && s.tabActive]} onPress={() => setIsLogin(false)}>
              <Text style={[s.tabText, !isLogin && s.tabTextActive]}>Register</Text>
            </TouchableOpacity>
          </View>

          {/* Form card */}
          <View style={s.card}>
            {isLogin
              ? <LoginForm onSwitch={() => setIsLogin(false)} />
              : <RegisterForm onSwitch={() => setIsLogin(true)} />}
          </View>

          {/* Footer */}
          <Text style={s.footer}>
            🔒 Your data is private and secured by Firebase.{'\n'}
            Each store owner has their own private account.
          </Text>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}