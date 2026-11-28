import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text,
  TextInput, TouchableOpacity, View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  addDoc, collection, getDocs, orderBy, query, serverTimestamp,
  updateDoc, doc, where, setDoc,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from './cloudinaryConfig';

type BirdRecord = {
  id: string; photoUrl?: string; nameMalayalam?: string; nameEnglish?: string;
  scientificName?: string; description?: string; sightingLocation?: string;
  sightingDate?: string; status?: string; submittedByName?: string;
};

type Props = { isAdmin: boolean; memberName?: string; onBack: () => void };
const green = '#176B3A';

export default function BirdsModule({ isAdmin, memberName, onBack }: Props) {
  const [tab, setTab] = useState<'gallery' | 'submit' | 'review'>('gallery');
  const [birds, setBirds] = useState<BirdRecord[]>([]);
  const [pending, setPending] = useState<BirdRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [nameMalayalam, setNameMalayalam] = useState('');
  const [nameEnglish, setNameEnglish] = useState('');
  const [scientificName, setScientificName] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const loadData = async () => {
    setLoading(true);
    try {
      const gallerySnap = await getDocs(query(collection(db, 'birds'), orderBy('createdAt', 'desc')));
      setBirds(gallerySnap.docs.map(d => ({ id: d.id, ...d.data() } as BirdRecord)));
      if (isAdmin) {
        const pendingSnap = await getDocs(query(collection(db, 'birdSubmissions'), where('status', '==', 'pending')));
        setPending(pendingSnap.docs.map(d => ({ id: d.id, ...d.data() } as BirdRecord)));
      }
    } catch (e: any) {
      const message = e?.code === 'permission-denied'
        ? 'Firebase rules are blocking access to the birds collection. The app code cannot override this; the live Firestore rules must allow approved members to read birds and admins to review submissions.'
        : (e?.message || 'Please check the Firebase connection.');
      Alert.alert('Bird gallery unavailable', message);
    } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, [isAdmin]);

  const choosePhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return Alert.alert('Photo permission needed', 'Allow photo-library access to submit a bird photograph.');
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, quality: 0.82 });
    if (!result.canceled && result.assets?.[0]) setPhoto(result.assets[0]);
  };

  const submit = async () => {
    const user = auth.currentUser;
    if (!user) return Alert.alert('Sign in required', 'Please sign in as an approved member.');
    if (!photo) return Alert.alert('Photo required', 'Please select a bird photograph.');
    if (photo.fileSize && photo.fileSize > 5 * 1024 * 1024) {
      return Alert.alert('Photo too large', 'Please choose a bird photograph smaller than 5 MB.');
    }
    if (photo.mimeType && !['image/jpeg', 'image/png', 'image/webp'].includes(photo.mimeType)) {
      return Alert.alert('Unsupported photo', 'Please choose a JPG, PNG or WebP photograph.');
    }
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
      return Alert.alert('Photo hosting setup needed', 'Cloudinary is selected for free photo hosting. The app still needs your Cloudinary cloud name and unsigned upload preset before photos can be uploaded.');
    }
    if (!nameEnglish.trim() || !location.trim() || !date.trim()) return Alert.alert('Details required', 'Enter at least the English name, sighting location and date.');
    setSaving(true);
    try {
      const uploadForm = new FormData();
      uploadForm.append('file', {
        uri: photo.uri,
        type: photo.mimeType || 'image/jpeg',
        name: `bird-${Date.now()}.jpg`,
      } as any);
      uploadForm.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
      const uploadResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: 'POST', body: uploadForm },
      );
      const uploadResult = await uploadResponse.json();
      if (!uploadResponse.ok || !uploadResult.secure_url) {
        throw new Error(uploadResult?.error?.message || 'Could not upload the photograph. Please try again.');
      }
      const photoUrl = uploadResult.secure_url as string;
      await addDoc(collection(db, 'birdSubmissions'), {
        photoUrl, nameMalayalam: nameMalayalam.trim(), nameEnglish: nameEnglish.trim(),
        scientificName: scientificName.trim(), description: description.trim(),
        sightingLocation: location.trim(), sightingDate: date.trim(),
        submittedBy: user.uid, submittedByName: memberName || '', status: 'pending',
        createdAt: serverTimestamp(),
      });
      Alert.alert('Submitted for review', 'Your bird photograph is waiting for administrator approval.');
      setPhoto(null); setNameMalayalam(''); setNameEnglish(''); setScientificName('');
      setDescription(''); setLocation(''); setDate(new Date().toISOString().slice(0, 10));
      setTab('gallery');
    } catch (e: any) {
      Alert.alert('Submission failed', e?.message || 'Please try again.');
    } finally { setSaving(false); }
  };

  const review = async (item: BirdRecord, approve: boolean) => {
    if (!isAdmin) return;
    try {
      if (approve) {
        const { id, ...record } = item;
        // Use the submission ID as the gallery document ID so retrying approval cannot publish duplicates.
        await setDoc(doc(db, 'birds', id), { ...record, status: 'approved', approvedAt: serverTimestamp() });
      }
      await updateDoc(doc(db, 'birdSubmissions', item.id), {
        status: approve ? 'approved' : 'rejected', reviewedAt: serverTimestamp(),
      });
      await loadData();
      Alert.alert(approve ? 'Published' : 'Rejected', approve ? 'This sighting is now in the Birds of Punchakkari gallery.' : 'The submission was rejected.');
    } catch (e: any) { Alert.alert('Could not review submission', e?.message || 'Check administrator permissions.'); }
  };

  const tabs: Array<{ key: 'gallery' | 'submit' | 'review'; label: string }> = [
    { key: 'gallery', label: 'Bird gallery' }, { key: 'submit', label: 'Submit photo' },
    ...(isAdmin ? [{ key: 'review' as const, label: `Admin review (${pending.length})` }] : []),
  ];

  return <View style={s.root}>
    <View style={s.header}>
      <TouchableOpacity onPress={onBack}><Text style={s.back}>‹ Back</Text></TouchableOpacity>
      <Text style={s.title}>🐦 Birds of Punchakkari</Text>
      <Text style={s.subtitle}>പൂങ്കാക്കരയിലെ പക്ഷികൾ • Discover and protect local birdlife</Text>
    </View>
    <View style={s.tabs}>{tabs.map(t => <TouchableOpacity key={t.key} onPress={() => setTab(t.key)} style={[s.tab, tab === t.key && s.activeTab]}><Text style={[s.tabText, tab === t.key && s.activeTabText]}>{t.label}</Text></TouchableOpacity>)}</View>
    {loading ? <ActivityIndicator color={green} style={{ marginTop: 30 }} /> : <ScrollView contentContainerStyle={s.content}>
      {tab === 'gallery' && <>
        <Text style={s.sectionTitle}>Birds recorded in Punchakkari</Text>
        {birds.length === 0 ? <Text style={s.empty}>No approved bird records yet. Members can submit the first sighting.</Text> : birds.map(b => <View key={b.id} style={s.card}>
          {b.photoUrl ? <Image source={{ uri: b.photoUrl }} style={s.birdImage} /> : null}
          <View style={s.cardBody}><Text style={s.birdName}>{b.nameMalayalam || 'പേര് ലഭ്യമല്ല'} · {b.nameEnglish || 'Bird'}</Text>
            {!!b.scientificName && <Text style={s.scientific}>{b.scientificName}</Text>}
            {!!b.description && <Text style={s.description}>{b.description}</Text>}
            <Text style={s.meta}>📍 {b.sightingLocation || 'Location not recorded'}  ·  📅 {b.sightingDate || 'Date not recorded'}</Text>
          </View></View>)}
      </>}
      {tab === 'submit' && <View style={s.cardBody}>
        <Text style={s.sectionTitle}>Share a bird sighting</Text><Text style={s.description}>Your photograph will be visible in the gallery only after administrator approval.</Text>
        <TouchableOpacity onPress={choosePhoto} style={s.photoButton}>{photo ? <Image source={{ uri: photo.uri }} style={s.preview} /> : <Text style={s.photoButtonText}>＋ Choose bird photograph</Text>}</TouchableOpacity>
        <TextInput value={nameMalayalam} onChangeText={setNameMalayalam} placeholder="Malayalam name / മലയാളം പേര്" style={s.input} />
        <TextInput value={nameEnglish} onChangeText={setNameEnglish} placeholder="English name (required)" style={s.input} />
        <TextInput value={scientificName} onChangeText={setScientificName} placeholder="Scientific name" style={s.input} />
        <TextInput value={description} onChangeText={setDescription} placeholder="Description / identifying features" multiline style={[s.input, s.multiline]} />
        <TextInput value={location} onChangeText={setLocation} placeholder="Sighting location in Punchakkari" style={s.input} />
        <TextInput value={date} onChangeText={setDate} placeholder="Sighting date (YYYY-MM-DD)" style={s.input} />
        <TouchableOpacity disabled={saving} onPress={submit} style={[s.submitButton, saving && { opacity: 0.6 }]}>{saving ? <ActivityIndicator color="#fff" /> : <Text style={s.submitText}>Submit for admin approval</Text>}</TouchableOpacity>
      </View>}
      {tab === 'review' && <>
        <Text style={s.sectionTitle}>Pending member submissions</Text>
        {pending.length === 0 ? <Text style={s.empty}>No pending submissions.</Text> : pending.map(item => <View key={item.id} style={s.card}>
          {item.photoUrl ? <Image source={{ uri: item.photoUrl }} style={s.birdImage} /> : null}
          <View style={s.cardBody}><Text style={s.birdName}>{item.nameMalayalam} · {item.nameEnglish}</Text><Text style={s.scientific}>{item.scientificName}</Text>
            <Text style={s.meta}>📍 {item.sightingLocation} · 📅 {item.sightingDate}</Text><Text style={s.description}>{item.description}</Text><Text style={s.meta}>Submitted by: {item.submittedByName || 'Member'}</Text>
            <View style={s.actions}><TouchableOpacity onPress={() => review(item, true)} style={s.approve}><Text style={s.actionText}>Approve & publish</Text></TouchableOpacity><TouchableOpacity onPress={() => review(item, false)} style={s.reject}><Text style={s.actionText}>Reject</Text></TouchableOpacity></View>
          </View></View>)}
      </>}
    </ScrollView>}
  </View>;
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F2F7F1' }, header: { backgroundColor: '#E5F1E5', padding: 18, paddingTop: 8 },
  back: { color: green, fontWeight: '800', fontSize: 15, marginBottom: 10 }, title: { color: '#14532D', fontSize: 23, fontWeight: '900' },
  subtitle: { color: '#52735B', fontSize: 12, marginTop: 5 }, tabs: { flexDirection: 'row', flexWrap: 'wrap', padding: 8, gap: 6, backgroundColor: '#fff' },
  tab: { paddingVertical: 9, paddingHorizontal: 11, borderRadius: 18, backgroundColor: '#F0F5F0' }, activeTab: { backgroundColor: green },
  tabText: { color: '#45634C', fontSize: 11, fontWeight: '700' }, activeTabText: { color: '#fff' }, content: { padding: 14, paddingBottom: 35 },
  sectionTitle: { color: '#173B22', fontSize: 18, fontWeight: '900', marginBottom: 12 }, empty: { color: '#65766A', textAlign: 'center', padding: 25, lineHeight: 21 },
  card: { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', marginBottom: 14, borderWidth: 1, borderColor: '#DCE9DD' },
  birdImage: { width: '100%', height: 190, backgroundColor: '#E8EFE8' }, cardBody: { padding: 14 }, birdName: { color: '#173B22', fontWeight: '900', fontSize: 16 },
  scientific: { color: '#68806D', fontStyle: 'italic', marginTop: 3 }, description: { color: '#536357', lineHeight: 19, marginTop: 8 }, meta: { color: '#607465', fontSize: 12, marginTop: 8 },
  photoButton: { minHeight: 130, borderWidth: 1, borderStyle: 'dashed', borderColor: green, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginVertical: 12, overflow: 'hidden', backgroundColor: '#F6FAF6' },
  photoButtonText: { color: green, fontWeight: '800' }, preview: { width: '100%', height: 190 }, input: { borderWidth: 1, borderColor: '#D8E4D9', borderRadius: 11, padding: 12, marginBottom: 10, color: '#183D26', backgroundColor: '#FBFDFB' },
  multiline: { minHeight: 80, textAlignVertical: 'top' }, submitButton: { backgroundColor: green, padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 5 }, submitText: { color: '#fff', fontWeight: '900' },
  actions: { flexDirection: 'row', gap: 8, marginTop: 12 }, approve: { backgroundColor: green, borderRadius: 9, padding: 11, flex: 1, alignItems: 'center' }, reject: { backgroundColor: '#8B3434', borderRadius: 9, padding: 11, alignItems: 'center' }, actionText: { color: '#fff', fontWeight: '800', fontSize: 12 },
});
