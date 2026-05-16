import {
  View, ScrollView, Text, TouchableOpacity,
  StyleSheet, Dimensions, StatusBar, Platform,
} from 'react-native';

const { width } = Dimensions.get('window');
const SAFE_TOP = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 10 : 52;

const APPS = [
  { key: 'imc',     label: 'Calculadora\nde IMC',  icon: '⚖️', color: '#111111', bg: '#f9fafb', border: '#e5e7eb', sub: 'Calcule seu índice de\nmassa corporal' },
  { key: 'moedas',  label: 'Conversor\nde Moedas', icon: '💱', color: '#1A1A1A', bg: '#f9fafb', border: '#e5e7eb', sub: 'Converta entre\ndiversas moedas' },
  { key: 'solar',   label: 'Sistema\nSolar',        icon: '🪐', color: '#1A1A2E', bg: '#f9fafb', border: '#e5e7eb', sub: 'Explore os\nplanetas' },
  { key: 'pedidos', label: 'FastFood\nDelivery',    icon: '🍔', color: '#2C3E50', bg: '#f9fafb', border: '#e5e7eb', sub: 'Faça seu pedido\nfavorito' },
  { key: 'perfil',  label: 'Meu\nPerfil',           icon: '👤', color: '#374151', bg: '#f9fafb', border: '#e5e7eb', sub: 'Edite seus dados\ne histórico' },
];

const CARD_W = (width - 48) / 2;

export default function HomeScreen({ user, onNavigate, onLogout }) {
  return (
    <View style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
      <ScrollView showsVerticalScrollIndicator={false}>

        <View style={[s.header, { paddingTop: SAFE_TOP }]}>
          <View>
            <Text style={s.greeting}>Olá, {user.nome.split(' ')[0]} </Text>
            <Text style={s.greetingSub}>O que vamos fazer hoje?</Text>
          </View>
          <TouchableOpacity onPress={onLogout} style={s.logoutBtn}>
            <Text style={s.logoutTxt}>Sair</Text>
          </TouchableOpacity>
        </View>

        <View style={s.grid}>
          {APPS.map(app => (
            <TouchableOpacity
              key={app.key}
              style={[s.appCard, { backgroundColor: app.bg, borderColor: app.border }]}
              activeOpacity={0.82}
              onPress={() => onNavigate(app.key)}
            >
              <View style={[s.iconWrap, { backgroundColor: app.color + '12' }]}>
                <Text style={s.icon}>{app.icon}</Text>
              </View>
              <Text style={[s.appLabel, { color: app.color }]}>{app.label}</Text>
              <Text style={s.appSub}>{app.sub}</Text>
            </TouchableOpacity>
          ))}
        </View>

      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: '#f9fafb' },
  header:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 20 },
  greeting:    { fontSize: 24, fontWeight: '700', color: '#111' },
  greetingSub: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  logoutBtn:   { borderWidth: 1.5, borderColor: '#e5e7eb', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#fff' },
  logoutTxt:   { color: '#374151', fontWeight: '600', fontSize: 13 },
  grid:        { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 12, paddingBottom: 32 },
  appCard:     { width: CARD_W, borderRadius: 20, padding: 20, borderWidth: 1.5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 3 },
  iconWrap:    { width: 52, height: 52, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 14 },
  icon:        { fontSize: 26 },
  appLabel:    { fontSize: 15, fontWeight: '700', lineHeight: 20, marginBottom: 6 },
  appSub:      { fontSize: 11, color: '#6b7280', lineHeight: 15 },
});