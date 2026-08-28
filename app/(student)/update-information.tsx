import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, Alert, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, User, Mail, Phone,
  Calendar, BookOpen, Hash, IdCard, Users, CheckCircle2,
  Camera, ImagePlus, Trash2,
} from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { Card } from '../../components/ui/Card';
import { getProfile, updateProfile } from '../../data/studentProfile';

type FieldKey =
  | 'name' | 'email' | 'phone' | 'dateOfBirth' | 'address'
  | 'class' | 'rollNumber' | 'studentId'
  | 'guardianName' | 'guardianPhone';

type Field = {
  key: FieldKey;
  label: string;
  placeholder: string;
  icon: any;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
  editable?: boolean;
};

const personalFields: Field[] = [
  { key: 'name',        label: 'Full Name',     placeholder: 'Your full name',                 icon: User },
  { key: 'email',       label: 'Email',         placeholder: 'your.name@school.com',           icon: Mail,    keyboardType: 'email-address' },
  { key: 'phone',       label: 'Phone',         placeholder: '+233 24 123 4567',               icon: Phone,   keyboardType: 'phone-pad' },
  { key: 'dateOfBirth', label: 'Date of Birth', placeholder: 'e.g. May 15, 2008',              icon: Calendar },
  { key: 'address',     label: 'Address',       placeholder: 'Street, town, country',          icon: Home },
];

const academicFields: Field[] = [
  { key: 'class',      label: 'Class',      placeholder: 'Form 3 · Section A', icon: BookOpen, editable: false },
  { key: 'rollNumber', label: 'Roll No.',   placeholder: '001',                icon: Hash,     editable: false },
  { key: 'studentId',  label: 'Student ID', placeholder: 'STU-2025-001',       icon: IdCard,   editable: false },
];

const guardianFields: Field[] = [
  { key: 'guardianName',  label: "Guardian's Name",  placeholder: 'Parent / Guardian name', icon: Users },
  { key: 'guardianPhone', label: "Guardian's Phone", placeholder: '+233 20 555 0199',        icon: Phone, keyboardType: 'phone-pad' },
];

export default function UpdateInformationScreen() {
  const initial = getProfile();
  const [draft, setDraft] = useState({
    name:          initial.name,
    email:         initial.email,
    phone:         initial.phone,
    dateOfBirth:   initial.dateOfBirth,
    address:       initial.address,
    class:         initial.class,
    rollNumber:    initial.rollNumber,
    studentId:     initial.studentId,
    guardianName:  initial.guardianName,
    guardianPhone: initial.guardianPhone,
  });
  const [avatar, setAvatar] = useState(initial.avatar);
  const [saved, setSaved] = useState(false);

  const handleChange = (key: FieldKey, value: string) => {
    setDraft(prev => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const pickFromLibrary = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Allow photo library access to pick an image.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, aspect: [1, 1], quality: 0.8,
    });
    if (!res.canceled && res.assets[0]) { setAvatar(res.assets[0].uri); setSaved(false); }
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Allow camera access to take a photo.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({
      allowsEditing: true, aspect: [1, 1], quality: 0.8,
    });
    if (!res.canceled && res.assets[0]) { setAvatar(res.assets[0].uri); setSaved(false); }
  };

  const removeAvatar = () => { setAvatar(''); setSaved(false); };

  const initials = draft.name
    .split(' ').map(w => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase() || '?';

  const handleSave = () => {
    if (!draft.name.trim() || !draft.email.trim()) {
      Alert.alert('Missing information', 'Name and email are required.');
      return;
    }
    updateProfile({
      name:          draft.name.trim(),
      email:         draft.email.trim(),
      phone:         draft.phone.trim(),
      dateOfBirth:   draft.dateOfBirth.trim(),
      address:       draft.address.trim(),
      guardianName:  draft.guardianName.trim(),
      guardianPhone: draft.guardianPhone.trim(),
      avatar,
    });
    setSaved(true);
    Alert.alert(
      'Saved',
      'Your information has been updated.',
      [{ text: 'OK', onPress: () => router.push('/(student)/profile') }],
    );
  };

  const renderFields = (fields: Field[]) =>
    fields.map(f => {
      const editable = f.editable !== false;
      return (
        <View key={f.key} style={styles.fieldWrap}>
          <Text style={styles.fieldLabel}>{f.label}{!editable && <Text style={styles.readOnly}> · read only</Text>}</Text>
          <View style={[styles.inputWrap, !editable && styles.inputWrapReadOnly]}>
            <f.icon size={wp('4.5%')} color={editable ? '#8B5CF6' : '#9CA3AF'} />
            <TextInput
              style={[styles.input, !editable && styles.inputReadOnly]}
              value={draft[f.key]}
              editable={editable}
              onChangeText={v => handleChange(f.key, v)}
              placeholder={f.placeholder}
              placeholderTextColor="#9CA3AF"
              keyboardType={f.keyboardType ?? 'default'}
            />
          </View>
        </View>
      );
    });

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <LinearGradient colors={['#8B5CF6', '#6D28D9'] as const} style={styles.header}>
          <View style={styles.headerTopRow}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(student)')}>
              <Home size={wp('5%')} color="#FFFFFF" />
            </TouchableOpacity>
            <View>
              <Text style={styles.headerTitle}>Update Information</Text>
              <Text style={styles.headerSub}>Edit and save your profile details</Text>
            </View>
          </View>
        </LinearGradient>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.sectionTitle}>Profile Photo</Text>
          <Card style={styles.avatarCard}>
            <View style={styles.avatarRow}>
              <View style={styles.avatarImgWrap}>
                {avatar ? (
                  <Image source={{ uri: avatar }} style={styles.avatarImg} />
                ) : (
                  <View style={[styles.avatarImg, styles.avatarFallback]}>
                    <Text style={styles.avatarInitials}>{initials}</Text>
                  </View>
                )}
                <TouchableOpacity style={styles.cameraBadge} activeOpacity={0.85} onPress={pickFromLibrary}>
                  <Camera size={wp('3.5%')} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
              <View style={{ flex: 1, gap: hp('0.8%') }}>
                <TouchableOpacity style={styles.avatarBtn} activeOpacity={0.85} onPress={pickFromLibrary}>
                  <ImagePlus size={wp('4%')} color="#8B5CF6" />
                  <Text style={styles.avatarBtnText}>Choose Image</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.avatarBtn} activeOpacity={0.85} onPress={takePhoto}>
                  <Camera size={wp('4%')} color="#8B5CF6" />
                  <Text style={styles.avatarBtnText}>Take Photo</Text>
                </TouchableOpacity>
                {avatar !== '' && (
                  <TouchableOpacity style={[styles.avatarBtn, styles.avatarBtnDanger]} activeOpacity={0.85} onPress={removeAvatar}>
                    <Trash2 size={wp('4%')} color="#EF4444" />
                    <Text style={[styles.avatarBtnText, { color: '#EF4444' }]}>Remove</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </Card>

          <Text style={styles.sectionTitle}>Personal Information</Text>
          <Card style={styles.sectionCard}>{renderFields(personalFields)}</Card>

          <Text style={styles.sectionTitle}>Academic Information</Text>
          <Card style={styles.sectionCard}>{renderFields(academicFields)}</Card>
          <Text style={styles.helperText}>
            Academic details are managed by the school administration. Contact your form teacher
            if you spot any errors.
          </Text>

          <Text style={styles.sectionTitle}>Guardian / Contact</Text>
          <Card style={styles.sectionCard}>{renderFields(guardianFields)}</Card>

          {/* Action buttons */}
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.cancelBtn}
              activeOpacity={0.8}
              onPress={() => router.push('/(student)/profile')}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity activeOpacity={0.85} style={{ flex: 1 }} onPress={handleSave}>
              <LinearGradient colors={['#8B5CF6', '#6D28D9']} style={styles.saveBtn}>
                {saved && <CheckCircle2 size={wp('4.5%')} color="#FFFFFF" />}
                <Text style={styles.saveText}>{saved ? 'Saved' : 'Save Changes'}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <View style={{ height: hp('3%') }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F3FF' },

  backBtn: {
    width: wp('11%'),
    height: wp('11%'),
    borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  header: { paddingHorizontal: wp('5%'), paddingTop: hp('2%'), paddingBottom: hp('3%') },
  headerTopRow: { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  headerTitle: { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  headerSub: { fontSize: wp('3.4%'), color: 'rgba(255,255,255,0.8)', marginTop: hp('0.2%') },

  content: { padding: wp('4%'), gap: hp('1%') },
  sectionTitle: {
    fontSize: wp('4.2%'),
    fontWeight: '700',
    color: '#1F2937',
    marginTop: hp('1.5%'),
    marginBottom: hp('1%'),
  },
  sectionCard: { padding: hp('2%'), gap: hp('1.5%'), borderRadius: wp('4%') },

  fieldWrap: { gap: hp('0.6%') },
  fieldLabel: { fontSize: wp('3.4%'), fontWeight: '600', color: '#374151' },
  readOnly: { fontSize: wp('3%'), color: '#9CA3AF', fontWeight: '500' },

  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('2.5%'),
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: wp('3%'),
    paddingHorizontal: wp('3.5%'),
    paddingVertical: hp('1.2%'),
    backgroundColor: '#FAFAFA',
  },
  inputWrapReadOnly: { backgroundColor: '#F3F4F6', borderColor: '#E5E7EB' },
  input: { flex: 1, fontSize: wp('3.8%'), color: '#111827', padding: 0 },
  inputReadOnly: { color: '#6B7280' },

  helperText: {
    fontSize: wp('3.1%'),
    color: '#6B7280',
    lineHeight: wp('4.5%'),
    paddingHorizontal: wp('1%'),
    marginTop: -hp('0.5%'),
  },

  actionsRow: {
    flexDirection: 'row',
    gap: wp('3%'),
    marginTop: hp('2%'),
  },
  cancelBtn: {
    paddingHorizontal: wp('6%'),
    paddingVertical: hp('1.8%'),
    borderRadius: wp('3.5%'),
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelText: { fontSize: wp('4%'), fontWeight: '700', color: '#374151' },

  saveBtn: {
    flexDirection: 'row',
    gap: wp('2%'),
    paddingVertical: hp('1.8%'),
    borderRadius: wp('3.5%'),
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveText: { fontSize: wp('4%'), fontWeight: '700', color: '#FFFFFF' },

  /* Avatar card */
  avatarCard: { padding: hp('2%'), borderRadius: wp('4%') },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: wp('4%') },
  avatarImgWrap: { position: 'relative' },
  avatarImg: {
    width: wp('22%'), height: wp('22%'), borderRadius: wp('11%'),
    backgroundColor: '#EDE9FE',
  },
  avatarFallback: { justifyContent: 'center', alignItems: 'center', backgroundColor: '#8B5CF6' },
  avatarInitials: { fontSize: wp('7%'), color: '#FFFFFF', fontWeight: '700' },
  cameraBadge: {
    position: 'absolute', bottom: 0, right: 0,
    width: wp('7%'), height: wp('7%'), borderRadius: wp('3.5%'),
    backgroundColor: '#8B5CF6',
    borderWidth: 2, borderColor: '#FFFFFF',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2%'),
    borderWidth: 1.5, borderColor: '#EDE9FE',
    backgroundColor: '#FAF5FF',
    borderRadius: wp('2.5%'),
    paddingVertical: hp('1%'),
  },
  avatarBtnDanger: { borderColor: '#FEE2E2', backgroundColor: '#FEF2F2' },
  avatarBtnText: { fontSize: wp('3.5%'), color: '#8B5CF6', fontWeight: '700' },
});
