import { View, Text, TextInput, TouchableOpacity, StyleSheet, Platform, StatusBar } from 'react-native';

export const C = {
  bg:      '#0D0D14',
  surface: '#16161F',
  card:    '#1E1E2A',
  border:  '#2A2A38',
  accent:  '#7C5CFC',
  accent2: '#FC5C7D',
  gold:    '#F5C542',
  text:    '#EAEAF0',
  muted:   '#7070A0',
  success: '#2ECC71',
  danger:  '#E74C3C',
  warn:    '#F39C12',
};

export function GradientHeader({ title, subtitle }) {
  return (
    <View style={hs.wrap}>
      <View style={hs.bar} />
      <Text style={hs.title}>{title}</Text>
      {subtitle ? <Text style={hs.sub}>{subtitle}</Text> : null}
    </View>
  );
}
const hs = StyleSheet.create({
  wrap:  { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 12 },
  bar:   { width: 36, height: 4, borderRadius: 2, backgroundColor: C.accent, marginBottom: 10 },
  title: { fontSize: 26, fontWeight: '800', color: C.text, letterSpacing: -0.5 },
  sub:   { fontSize: 13, color: C.muted, marginTop: 3 },
});

export function Btn({ label, onPress, color, outline, style }) {
  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      style={[
        bs.base,
        { backgroundColor: outline ? 'transparent' : (color || C.accent) },
        outline && { borderWidth: 1.5, borderColor: color || C.accent },
        style,
      ]}
    >
      <Text style={[bs.txt, { color: outline ? (color || C.accent) : '#fff' }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}
const bs = StyleSheet.create({
  base: { borderRadius: 14, paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
  txt:  { fontSize: 15, fontWeight: '700', letterSpacing: 0.3 },
});

export function Field({ label, ...props }) {
  return (
    <View style={fs.wrap}>
      {label ? <Text style={fs.label}>{label}</Text> : null}
      <TextInput style={fs.input} placeholderTextColor={C.muted} {...props} />
    </View>
  );
}
const fs = StyleSheet.create({
  wrap:  { marginBottom: 14 },
  label: { fontSize: 12, color: C.muted, marginBottom: 6, fontWeight: '600', letterSpacing: 0.6 },
  input: {
    backgroundColor: '#16161F',
    borderWidth: 1,
    borderColor: '#2A2A38',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 15,
    color: '#EAEAF0',
  },
});

const SAFE_TOP = Platform.OS === 'android'
  ? (StatusBar.currentHeight || 24) + 10
  : 52;

export function TopBar({ onBack, backLabel = '← Voltar', rightLabel, onRight }) {
  return (
    <View style={[ts.bar, { paddingTop: SAFE_TOP }]}>
      <TouchableOpacity
        onPress={onBack}
        style={ts.btn}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <Text style={ts.backTxt}>{backLabel}</Text>
      </TouchableOpacity>
      {rightLabel && (
        <TouchableOpacity
          onPress={onRight}
          style={ts.btn}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Text style={ts.rightTxt}>{rightLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
const ts = StyleSheet.create({
  bar:      { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 8 },
  btn:      { backgroundColor: '#1E1E2A', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: '#2A2A38' },
  backTxt:  { color: '#7C5CFC', fontWeight: '700', fontSize: 14 },
  rightTxt: { color: '#7070A0', fontWeight: '600', fontSize: 14 },
});