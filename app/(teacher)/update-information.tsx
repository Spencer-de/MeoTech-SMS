import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, Alert, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import * as ImagePicker from 'expo-image-picker';
import {
  Home, Mail, User, Phone, MapPin, Calendar, BookOpen, Hash,
  IdCard, Users, CheckCircle2, Camera, Trash2,
} from 'lucide-react-native';
import { getProfile, updateProfile } from '../../data/teacherProfile';

type FieldKey =
  | 'name' | 'email' | 'phone' | 'dateOfBirth' | 'address'
  | 'department' | 'qualification'
  | 'employeeId' | 'role' | 'joinDate'
  | 'emergencyContactName' | 'emergencyContactPhone';

type Field = {
  key: FieldKey;
  label: string;
  placeholder: string;
  icon: any;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
  editable?: boolean;
};

const personalFields: Field[] = [
  { key: 'name',         label: 'Full Name',     placeholder: 'Ms. Sarah Johnson',           icon: User },
  { key: 'email',        label: 'Email',         placeholder: 'sarah@school.edu.gh',         icon: Mail,   keyboardType: 'email-address' },
  { key: 'phone',        label: 'Phone',         placeholder: '+233 24 000 0000',            icon: Phone,  keyboardType: 'phone-pad' },
  { key: 'dateOfBirth',  label: 'Date of Birth', placeholder: 'e.g. March 12, 1989',         icon: Calendar },
  { key: 'address',      label: 'Address',       placeholder: 'City, Region',                icon: MapPin },
];

const employmentFields: Field[] = [
  { key: 'department',   label: 'Department',    placeholder: 'e.g. Mathematics',            icon: BookOpen },
  { key: 'qualification',label: 'Qualification', placeholder: 'Degrees and certifications',  icon: BookOpen },
];

const employmentReadOnlyFields: Field[] = [
  { key: 'role',         label: 'Role',          placeholder: 'Teacher',                     icon: IdCard,    editable: false },
  { key: 'employeeId',   label: 'Employee ID',   placeholder: 'TCH042',                      icon: Hash,      editable: false },
  { key: 'joinDate',     label: 'Join Date',     placeholder: 'August 15, 2018',             icon: Calendar,  editable: false },
];

const emergencyFields: Field[] = [
  { key: 'emergencyContactName',  label: 'Contact Name',  placeholder: 'Name of next of kin', icon: Users },
  { key: 'emergencyContactPhone', label: 'Contact Phone', placeholder: '+233 20 555 0101',    icon: Phone, keyboardType: 'phone-pad' },
];

export default function UpdateInformationScreen() {
  const initial = getProfile();
  const [draft, setDraft] = useState({
    name:                  initial.name,
    email:                 initial.email,
    phone:                 initial.phone,
    dateOfBirth:           initial.dateOfBirth,
    address:               initial.address,
    department:            initial.department,
    qualification:         initial.qualification,
    role:                  initial.role,
    employeeId:            initial.employeeId,
    joinDate:              initial.joinDate,
    emergencyContactName:  initial.emergencyContactName,
    emergencyContactPhone: initial.emergencyContactPhone,
  });
  const [avatar, setAvatar] = useState<string>(initial.avatar);
  const [saved, setSaved] = useState(false);
  const unread = 1;

  const handleChange = (key: FieldKey, value: string) => {
    setDraft(prev => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const pickFromLibrary = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        'Permission needed',
        'Please allow access to your photo library to choose a profile picture.',
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setAvatar(result.assets[0].uri);
      setSaved(false);
    }
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        'Permission needed',
        'Please allow camera access to take a profile picture.',
      );
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setAvatar(result.assets[0].uri);
      setSaved(false);
    }
  };

  const openImageOptions = () => {
    Alert.alert(
      'Profile photo',
      'Choose a source',
      [
        { text: 'Take photo',         onPress: takePhoto },
        { text: 'Choose from library', onPress: pickFromLibrary },
        ...(avatar
          ? [{ text: 'Remove photo', style: 'destructive' as const, onPress: () => { setAvatar(''); setSaved(false); } }]
          : []),
        { text: 'Cancel', style: 'cancel' as const },
      ],
    );
  };

  const handleSave = () => {
    if (!draft.name.trim() || !draft.email.trim()) {
      Alert.alert('Missing information', 'Name and email are required.');
      return;
    }
    updateProfile({
      name:                  draft.name.trim(),
      email:                 draft.email.trim(),
      phone:                 draft.phone.trim(),
      dateOfBirth:           draft.dateOfBirth.trim(),
      address:               draft.address.trim(),
      department:            draft.department.trim(),
      qualification:         draft.qualification.trim(),
      emergencyContactName:  draft.emergencyContactName.trim(),
      emergencyContactPhone: draft.emergencyContactPhone.trim(),
      avatar,
    });
    setSaved(true);
    Alert.alert(
      'Saved',
      'Your information has been updated.',
      [{ text: 'OK', onPress: () => router.push('/(teacher)/profile') }],
    );
  };

  const initials = draft.name
    .split(' ')
    .map(w => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const renderFields = (fields: Field[]) =>
    fields.map(f => {
      const editable = f.editable !== false;
      return (
        <View key={f.key} style={styles.fieldWrap}>
          <Text style={styles.fieldLabel}>
            {f.label}
            {!editable && <Text style={styles.readOnly}> · read only</Text>}
          </Text>
          <View style={[styles.inputWrap, !editable && styles.inputWrapReadOnly]}>
            <f.icon size={wp('4.5%')} color={editable ? '#38BDF8' : '#9CA3AF'} />
            <TextInput
              style={[styles.input, !editable && styles.inputReadOnly]}
              value={draft[f.key]}
              editable={editable}
              onChangeText={v => handleChange(f.key, v)}
              placeholder={f.placeholder}
              placeholderTextColor="#9CA3AF"
              keyboardType={f.keyboardType ?? 'default'}
              autoCapitalize={f.keyboardType === 'email-address' ? 'none' : 'sentences'}
            />
          </View>
        </View>
      );
    });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.header}>
          <View style={styles.headerRow}>
            <TouchableOpacity
              style={styles.iconCircle}
              activeOpacity={0.8}
              onPress={() => router.push('/(teacher)')}
            >
              <Home size={wp('5%')} color="#FFFFFF" />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>Update Information</Text>

            <TouchableOpacity
              style={styles.mailWrap}
              activeOpacity={0.8}
              onPress={() => router.push('/(teacher)/notifications')}
            >
              <Mail size={wp('6%')} color="#FFFFFF" />
              {unread > 0 && (
                <View style={styles.mailBadge}>
                  <Text style={styles.mailBadgeText}>{unread}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {/* Avatar */}
          <View style={styles.avatarCard}>
            <TouchableOpacity activeOpacity={0.85} onPress={openImageOptions} style={styles.avatarWrap}>
              {avatar ? (
                <Image source={{ uri: avatar }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarInitials}>{initials || '?'}</Text>
                </View>
              )}
              <View style={styles.cameraBadge}>
                <Camera size={wp('4%')} color="#FFFFFF" />
              </View>
            </TouchableOpacity>
            <Text style={styles.avatarTitle}>Profile Photo</Text>
            <Text style={styles.avatarHint}>Tap the photo to change it</Text>
            <View style={styles.avatarBtnRow}>
              <TouchableOpacity style={styles.avatarBtn} onPress={pickFromLibrary} activeOpacity={0.85}>
                <Camera size={wp('4%')} color="#0369A1" />
                <Text style={styles.avatarBtnText}>Choose</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.avatarBtn} onPress={takePhoto} activeOpacity={0.85}>
                <Camera size={wp('4%')} color="#0369A1" />
                <Text style={styles.avatarBtnText}>Camera</Text>
              </TouchableOpacity>
              {!!avatar && (
                <TouchableOpacity
                  style={[styles.avatarBtn, styles.avatarBtnDanger]}
                  onPress={() => { setAvatar(''); setSaved(false); }}
                  activeOpacity={0.85}
                >
                  <Trash2 size={wp('4%')} color="#DC2626" />
                  <Text style={[styles.avatarBtnText, { color: '#DC2626' }]}>Remove</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          <Text style={styles.sectionTitle}>Personal Information</Text>
          <View style={styles.sectionCard}>{renderFields(personalFields)}</View>

          <Text style={styles.sectionTitle}>Employment</Text>
          <View style={styles.sectionCard}>{renderFields(employmentFields)}</View>
          <View style={styles.sectionCard}>{renderFields(employmentReadOnlyFields)}</View>
          <Text style={styles.helperText}>
            Role, Employee ID and Join Date are managed by the school administration. Contact HR if any of these details are incorrect.
          </Text>

          <Text style={styles.sectionTitle}>Emergency Contact</Text>
          <View style={styles.sectionCard}>{renderFields(emergencyFields)}</View>

          {/* Action buttons */}
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.cancelBtn}
              activeOpacity={0.85}
              onPress={() => router.push('/(teacher)/profile')}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity activeOpacity={0.85} style={{ flex: 1 }} onPress={handleSave}>
              <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.saveBtn}>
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
  container: { flex: 1, backgroundColor: '#F1F5F9' },

  /* Header */
  header: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('3%'),
    borderBottomLeftRadius: wp('5%'),
    borderBottomRightRadius: wp('5%'),
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconCircle: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: wp('5%'), color: '#FFFFFF', fontWeight: '500' },
  mailWrap: { position: 'relative', padding: wp('1%') },
  mailBadge: {
    position: 'absolute', top: 0, right: 0,
    minWidth: wp('4.5%'), height: wp('4.5%'), borderRadius: wp('2.25%'),
    backgroundColor: '#EF4444',
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: wp('1%'),
  },
  mailBadgeText: { fontSize: wp('2.5%'), color: '#FFFFFF', fontWeight: '700' },

  /* Content */
  content: { padding: wp('4%'), gap: hp('1%') },

  /* Avatar card */
  avatarCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: wp('4%'),
    padding: hp('2.5%'),
    alignItems: 'center',
    gap: hp('1%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
    marginBottom: hp('0.5%'),
  },
  avatarWrap: { position: 'relative', marginBottom: hp('0.5%') },
  avatarImage: {
    width: wp('28%'), height: wp('28%'), borderRadius: wp('14%'),
    backgroundColor: '#E0F2FE',
    borderWidth: 3, borderColor: '#FFFFFF',
  },
  avatarFallback: {
    width: wp('28%'), height: wp('28%'), borderRadius: wp('14%'),
    backgroundColor: '#38BDF8',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 3, borderColor: '#FFFFFF',
  },
  avatarInitials: { fontSize: wp('10%'), color: '#FFFFFF', fontWeight: '700' },
  cameraBadge: {
    position: 'absolute', bottom: 2, right: 2,
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: '#38BDF8',
    borderWidth: 3, borderColor: '#FFFFFF',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarTitle: { fontSize: wp('4.2%'), color: '#1F2937', fontWeight: '700' },
  avatarHint: { fontSize: wp('3.2%'), color: '#6B7280' },
  avatarBtnRow: {
    flexDirection: 'row', flexWrap: 'wrap', gap: wp('2%'),
    justifyContent: 'center', marginTop: hp('0.5%'),
  },
  avatarBtn: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'),
    backgroundColor: '#E0F2FE',
    paddingHorizontal: wp('3.5%'), paddingVertical: hp('0.9%'),
    borderRadius: wp('5%'),
  },
  avatarBtnDanger: { backgroundColor: '#FEE2E2' },
  avatarBtnText: { fontSize: wp('3.4%'), color: '#0369A1', fontWeight: '700' },

  sectionTitle: {
    fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937',
    marginTop: hp('1.5%'), marginBottom: hp('1%'),
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    padding: hp('2%'), gap: hp('1.5%'),
    borderRadius: wp('4%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
    marginBottom: hp('1%'),
  },

  fieldWrap: { gap: hp('0.6%') },
  fieldLabel: { fontSize: wp('3.5%'), fontWeight: '600', color: '#374151' },
  readOnly:   { fontSize: wp('3%'),   color: '#9CA3AF', fontWeight: '500' },

  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: wp('2.5%'),
    borderWidth: 1.5, borderColor: '#E5E7EB',
    borderRadius: wp('3%'),
    paddingHorizontal: wp('3.5%'), paddingVertical: hp('1.2%'),
    backgroundColor: '#FAFAFA',
  },
  inputWrapReadOnly: { backgroundColor: '#F3F4F6', borderColor: '#E5E7EB' },
  input:             { flex: 1, fontSize: wp('3.8%'), color: '#111827', padding: 0 },
  inputReadOnly:     { color: '#6B7280' },

  helperText: {
    fontSize: wp('3.1%'), color: '#6B7280',
    lineHeight: wp('4.5%'),
    paddingHorizontal: wp('1%'),
    marginTop: -hp('0.5%'),
  },

  actionsRow: { flexDirection: 'row', gap: wp('3%'), marginTop: hp('2%') },
  cancelBtn: {
    paddingHorizontal: wp('6%'), paddingVertical: hp('1.8%'),
    borderRadius: wp('3.5%'),
    backgroundColor: '#F3F4F6',
    justifyContent: 'center', alignItems: 'center',
  },
  cancelText: { fontSize: wp('4%'), fontWeight: '700', color: '#374151' },

  saveBtn: {
    flexDirection: 'row', gap: wp('2%'),
    paddingVertical: hp('1.8%'),
    borderRadius: wp('3.5%'),
    justifyContent: 'center', alignItems: 'center',
  },
  saveText: { fontSize: wp('4%'), fontWeight: '700', color: '#FFFFFF' },
});
