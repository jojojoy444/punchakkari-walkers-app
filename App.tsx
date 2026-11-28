import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  getDocs,
  collection,
  query,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import BirdsModule from './BirdsModule';
import HealthDashboard from './HealthDashboard';

type ScreenState = 'loading' | 'auth' | 'pending' | 'rejected' | 'approved';
type Member = { name?: string; role?: string; status?: string };
type RegistrationRequest = { uid: string; name?: string; email?: string; phone?: string; status?: string; createdAt?: any };

const friendlyError = (code?: string) => {
  const messages: Record<string, string> = {
    'auth/email-already-in-use': 'This email is already registered. Please sign in.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/weak-password': 'Choose a password with at least 6 characters.',
    'auth/invalid-credential': 'Email or password is incorrect.',
    'auth/network-request-failed': 'Network error. Check your internet connection.',
    'permission-denied': 'Firebase blocked this request. Please contact the administrator.',
    'firestore/permission-denied': 'Firebase blocked this request. Please contact the administrator.',
    'auth/too-many-requests': 'Too many attempts. Please wait a while and try again.',
    'auth/user-disabled': 'This account has been disabled. Please contact the administrator.',
    'auth/network-request-failed': 'Network error. Check your internet connection.',
  };
  return messages[code || ''] || 'Something went wrong. Please try again.';
};

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('loading');
  const [busy, setBusy] = useState(false);
  const [registerMode, setRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [member, setMember] = useState<Member | null>(null);
  const [signedInUser, setSignedInUser] = useState<User | null>(null);
  const [birdsOpen, setBirdsOpen] = useState(false);
  const [healthOpen, setHealthOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [registrationRequests, setRegistrationRequests] = useState<RegistrationRequest[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setSignedInUser(user);
      if (!user) {
        setMember(null);
        setScreen('auth');
        return;
      }
      try {
        const memberSnap = await getDoc(doc(db, 'members', user.uid));
        if (memberSnap.exists() && memberSnap.data().status === 'approved') {
          setMember(memberSnap.data() as Member);
          setScreen('approved');
          return;
        }
        const requestSnap = await getDoc(doc(db, 'registrationRequests', user.uid));
        if (requestSnap.exists() && requestSnap.data().status === 'rejected') {
          setScreen('rejected');
        } else if (requestSnap.exists()) {
          setScreen('pending');
        } else {
          setScreen('auth');
          Alert.alert('Membership request not found', 'Please contact the association administrator.');
        }
      } catch (error: any) {
        setScreen('auth');
        Alert.alert('Could not check membership', friendlyError(error?.code));
      }
    });
    return unsubscribe;
  }, []);

  const loadRegistrationRequests = async () => {
    if (member?.role !== 'admin') return;
    setRequestsLoading(true);
    try {
      const snap = await getDocs(query(collection(db, 'registrationRequests'), where('status', '==', 'pending')));
      setRegistrationRequests(snap.docs.map(d => ({ uid: d.id, ...d.data() } as RegistrationRequest)));
    } catch (error: any) {
      Alert.alert('Could not load requests', friendlyError(error?.code));
    } finally { setRequestsLoading(false); }
  };

  const reviewRegistration = async (request: RegistrationRequest, approve: boolean) => {
    if (member?.role !== 'admin' || !request.uid) return;
    setBusy(true);
    try {
      const batch = writeBatch(db);
      if (approve) {
        batch.set(doc(db, 'members', request.uid), {
          uid: request.uid, name: request.name || '', email: request.email || '',
          phone: request.phone || '', role: 'member', status: 'approved',
          approvedAt: serverTimestamp(), approvedBy: auth.currentUser?.uid || '',
        });
      }
      batch.update(doc(db, 'registrationRequests', request.uid), {
        status: approve ? 'approved' : 'rejected', reviewedAt: serverTimestamp(),
        reviewedBy: auth.currentUser?.uid || '',
      });
      await batch.commit();
      await loadRegistrationRequests();
      Alert.alert(approve ? 'Member approved' : 'Request rejected', approve ? `${request.name || 'Member'} can now sign in.` : 'The registration request was rejected.');
    } catch (error: any) {
      Alert.alert('Could not update request', friendlyError(error?.code));
    } finally { setBusy(false); }
  };

  const register = async () => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (cleanName.length < 2) return Alert.alert('Name required', 'Enter your full name.');
    if (!cleanEmail || password.length < 6) return Alert.alert('Details required', 'Enter a valid email and a password of at least 6 characters.');
    setBusy(true);
    try {
      const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      try {
        await setDoc(doc(db, 'registrationRequests', credential.user.uid), {
          uid: credential.user.uid,
          name: cleanName,
          email: cleanEmail,
          phone: '',
          status: 'pending',
          createdAt: serverTimestamp(),
          verificationMethod: 'email-password-temporary',
        });
        setScreen('pending');
      } catch (writeError) {
        // Avoid leaving an orphaned Auth account if Firestore rejects the request.
        try { await deleteUser(credential.user); } catch { /* user may need admin cleanup */ }
        throw writeError;
      }
    } catch (error: any) {
      Alert.alert('Registration failed', friendlyError(error?.code));
    } finally {
      setBusy(false);
    }
  };

  const login = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) return Alert.alert('Details required', 'Enter your email and password.');
    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, cleanEmail, password);
    } catch (error: any) {
      Alert.alert('Sign-in failed', friendlyError(error?.code));
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    try { await signOut(auth); } catch { Alert.alert('Error', 'Could not sign out.'); }
  };

  const resetPassword = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return Alert.alert('Email required', 'Enter your registered email address first.');
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      Alert.alert('Reset email sent', 'Check your inbox for the password reset link.');
    } catch (error: any) {
      Alert.alert('Could not send reset email', friendlyError(error?.code));
    } finally {
      setBusy(false);
    }
  };

  if (screen === 'loading') {
    return <SafeAreaView style={styles.center}><ActivityIndicator size="large" color="#176B3A" /><Text style={styles.muted}>Checking membership…</Text></SafeAreaView>;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>PW</Text></View>
          <Text style={styles.kicker}>HEALTH • FITNESS • COMMUNITY</Text>
          <Text style={styles.title}>PUNCHAKKARI</Text>
          <Text style={styles.subtitle}>WALKERS ASSOCIATION</Text>
          <Text style={styles.tagline}>HEALTH FITNESS FIRST 💚</Text>

          {screen === 'auth' && (
            <View style={styles.panel}>
              <Text style={styles.panelTitle}>{registerMode ? 'Become a member' : 'Member sign in'}</Text>
              <Text style={styles.helper}>{registerMode ? 'Submit your details. The Main Administrator must approve your membership.' : 'Sign in with your registered email and password.'}</Text>
              {registerMode && <TextInput value={name} onChangeText={setName} placeholder="Full name" autoCapitalize="words" style={styles.input} />}
              <TextInput value={email} onChangeText={setEmail} placeholder="Email address" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} style={styles.input} />
              <TextInput value={password} onChangeText={setPassword} placeholder="Password (minimum 6 characters)" secureTextEntry style={styles.input} />
              <TouchableOpacity disabled={busy} onPress={registerMode ? register : login} style={[styles.primaryButton, busy && styles.disabled]}>
                {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>{registerMode ? 'Create account & request approval' : 'Sign in'}</Text>}
              </TouchableOpacity>
              <TouchableOpacity disabled={busy} onPress={() => setRegisterMode(!registerMode)} style={styles.linkButton}>
                <Text style={styles.linkText}>{registerMode ? 'Already registered? Sign in' : 'New member? Register here'}</Text>
              </TouchableOpacity>
              {!registerMode && <TouchableOpacity disabled={busy} onPress={resetPassword} style={styles.linkButton}>
                <Text style={styles.linkText}>Forgot password?</Text>
              </TouchableOpacity>}
              <Text style={styles.note}>SMS OTP verification is not enabled yet. This version uses email and password, and membership requires administrator approval.</Text>
            </View>
          )}

          {screen === 'pending' && (
            <View style={styles.panel}>
              <Text style={styles.statusIcon}>⏳</Text>
              <Text style={styles.panelTitle}>Request submitted</Text>
              <Text style={styles.helper}>Your membership request is waiting for approval from the Main Administrator. You can sign in again later to check your status.</Text>
              <Text style={styles.accountText}>{signedInUser?.email || ''}</Text>
              <TouchableOpacity onPress={logout} style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>Sign out</Text></TouchableOpacity>
            </View>
          )}

          {screen === 'rejected' && (
            <View style={styles.panel}>
              <Text style={styles.statusIcon}>ℹ️</Text>
              <Text style={styles.panelTitle}>Request not approved</Text>
              <Text style={styles.helper}>Your membership request was not approved. Please contact the association administrator.</Text>
              <TouchableOpacity onPress={logout} style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>Sign out</Text></TouchableOpacity>
            </View>
          )}

          {screen === 'approved' && (
            adminOpen ? (
              <View style={styles.panel}>
                <TouchableOpacity onPress={() => setAdminOpen(false)}><Text style={styles.linkText}>‹ Back to dashboard</Text></TouchableOpacity>
                <Text style={styles.panelTitle}>Membership requests</Text>
                <TouchableOpacity onPress={loadRegistrationRequests} style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>Refresh requests</Text></TouchableOpacity>
                {requestsLoading ? <ActivityIndicator color="#176B3A" style={{ margin: 20 }} /> : registrationRequests.length === 0 ? <Text style={styles.helper}>No pending membership requests.</Text> : registrationRequests.map(request => (
                  <View key={request.uid} style={styles.requestCard}>
                    <Text style={styles.infoTitle}>{request.name || 'New member'}</Text>
                    <Text style={styles.infoText}>{request.email || 'No email'}{request.phone ? ` · ${request.phone}` : ''}</Text>
                    <View style={styles.requestActions}>
                      <TouchableOpacity disabled={busy} onPress={() => reviewRegistration(request, true)} style={styles.approveButton}><Text style={styles.primaryButtonText}>Approve</Text></TouchableOpacity>
                      <TouchableOpacity disabled={busy} onPress={() => reviewRegistration(request, false)} style={styles.rejectButton}><Text style={styles.primaryButtonText}>Reject</Text></TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            ) : birdsOpen ? (
              <View style={{ width: '100%', minHeight: 520 }}>
                <BirdsModule isAdmin={member?.role === 'admin'} memberName={member?.name} onBack={() => setBirdsOpen(false)} />
              </View>
            ) : healthOpen ? (
              <View style={styles.panel}>
                <HealthDashboard onBack={() => setHealthOpen(false)} />
              </View>
            ) : (
              <View style={styles.panel}>
                <Text style={styles.statusIcon}>💚</Text>
                <Text style={styles.panelTitle}>Welcome{member?.name ? `, ${member.name}` : ' back'}!</Text>
                <Text style={styles.helper}>Your membership is approved.</Text>
                <View style={styles.infoCard}><Text style={styles.infoTitle}>Member access active</Text><Text style={styles.infoText}>{member?.role === 'admin' ? 'Administrator account' : 'Approved association member'}</Text></View>
                {member?.role === 'admin' && <TouchableOpacity onPress={() => { setAdminOpen(true); loadRegistrationRequests(); }} style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>👥  Manage membership requests</Text></TouchableOpacity>}
                <TouchableOpacity onPress={() => setHealthOpen(true)} style={styles.primaryButton}><Text style={styles.primaryButtonText}>📊  Daily Fitness & Health</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => setBirdsOpen(true)} style={styles.primaryButton}><Text style={styles.primaryButtonText}>🐦  Birds of Punchakkari</Text></TouchableOpacity>
                <Text style={styles.note}>Fitness data can be connected from Apple Health on iPhone or Health Connect on Android. Further testing and background sync setup are still required.</Text>
                <TouchableOpacity onPress={logout} style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>Sign out</Text></TouchableOpacity>
              </View>
            )
          )}
          <Text style={styles.footer}>PUNCHAKKARI WALKERS ASSOCIATION</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 }, safe: { flex: 1, backgroundColor: '#F2F7F1' },
  page: { flexGrow: 1, padding: 24, paddingTop: 36, alignItems: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F2F7F1' },
  brandMark: { width: 62, height: 62, borderRadius: 31, backgroundColor: '#176B3A', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  brandMarkText: { color: '#fff', fontSize: 22, fontWeight: '900' },
  kicker: { color: '#45845A', fontSize: 10, fontWeight: '800', letterSpacing: 1.8 },
  title: { color: '#14532D', fontSize: 29, fontWeight: '900', marginTop: 8, letterSpacing: 0.5 },
  subtitle: { color: '#2E7D4B', fontSize: 15, fontWeight: '800', letterSpacing: 1.1, marginTop: 2 },
  tagline: { color: '#45845A', fontSize: 10, fontWeight: '900', letterSpacing: 1.5, marginTop: 12, marginBottom: 24 },
  panel: { width: '100%', backgroundColor: '#fff', borderRadius: 22, padding: 20, borderWidth: 1, borderColor: '#DCE9DD', shadowColor: '#173B22', shadowOpacity: 0.06, shadowRadius: 14, elevation: 2 },
  panelTitle: { color: '#173B22', fontSize: 21, fontWeight: '900', textAlign: 'center', marginBottom: 8 },
  helper: { color: '#5D6B60', fontSize: 14, lineHeight: 21, textAlign: 'center', marginBottom: 18 },
  input: { borderWidth: 1, borderColor: '#D8E4D9', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, fontSize: 15, color: '#183D26', marginBottom: 12, backgroundColor: '#FBFDFB' },
  primaryButton: { backgroundColor: '#176B3A', borderRadius: 13, minHeight: 50, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  primaryButtonText: { color: '#fff', fontWeight: '800', fontSize: 14 }, disabled: { opacity: 0.6 },
  linkButton: { padding: 14, alignItems: 'center' }, linkText: { color: '#176B3A', fontWeight: '800', fontSize: 14 },
  note: { color: '#78847A', fontSize: 11, lineHeight: 17, marginTop: 12, textAlign: 'center' },
  statusIcon: { fontSize: 35, textAlign: 'center', marginBottom: 10 },
  accountText: { color: '#176B3A', textAlign: 'center', fontWeight: '700', marginBottom: 14 },
  secondaryButton: { borderWidth: 1, borderColor: '#176B3A', borderRadius: 12, padding: 13, alignItems: 'center', marginTop: 10 },
  secondaryButtonText: { color: '#176B3A', fontWeight: '800' },
  infoCard: { backgroundColor: '#F0F7F0', borderRadius: 13, padding: 15, marginBottom: 8 },
  infoTitle: { color: '#176B3A', fontWeight: '900', textAlign: 'center' }, infoText: { color: '#5D6B60', textAlign: 'center', marginTop: 4 },
  muted: { color: '#5D6B60', marginTop: 12 },
  requestCard: { backgroundColor: '#F7FAF7', borderWidth: 1, borderColor: '#DCE9DD', borderRadius: 12, padding: 12, marginTop: 10 },
  requestActions: { flexDirection: 'row', gap: 8, marginTop: 10 },
  approveButton: { flex: 1, backgroundColor: '#176B3A', borderRadius: 9, padding: 11, alignItems: 'center' },
  rejectButton: { backgroundColor: '#8B3434', borderRadius: 9, padding: 11, alignItems: 'center' },
  footer: { color: '#7A927E', fontSize: 9, fontWeight: '800', letterSpacing: 1.2, marginTop: 24, textAlign: 'center' },
});
