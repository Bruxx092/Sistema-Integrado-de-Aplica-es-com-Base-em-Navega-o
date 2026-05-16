import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Alert, StatusBar, Platform,
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';

const SAFE_TOP = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 10 : 52;

const RATES_FROM_BRL = { BRL: 1, USD: 0.18, EUR: 0.17, GBP: 0.14 };
const CURRENCY_META = {
  BRL: { label: 'Real Brasileiro', symbol: 'R$', flag: '🇧🇷' },
  USD: { label: 'Dólar Americano', symbol: '$',  flag: '🇺🇸' },
  EUR: { label: 'Euro',            symbol: '€',  flag: '🇪🇺' },
  GBP: { label: 'Libra Esterlina', symbol: '£',  flag: '🇬🇧' },
};
const CURRENCIES = Object.keys(CURRENCY_META);

function convert(amount, from, to) {
  return (amount / RATES_FROM_BRL[from]) * RATES_FROM_BRL[to];
}
function formatCurrency(value, currency) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency, minimumFractionDigits: 2 }).format(value);
}
function nowTime() {
  const d = new Date();
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

function CurrencyPicker({ label, value, onChange }) {
  return (
    <View style={ps.wrapper}>
      <Text style={ps.label}>{label}</Text>
      <View style={ps.box}>
        <Picker selectedValue={value} onValueChange={onChange} style={ps.picker} dropdownIconColor="#999" mode="dropdown">
          {CURRENCIES.map(c => (
            <Picker.Item key={c} label={`${CURRENCY_META[c].flag} ${c} - ${CURRENCY_META[c].label}`} value={c} color="#1A1A1A" />
          ))}
        </Picker>
      </View>
    </View>
  );
}
const ps = StyleSheet.create({
  wrapper: { marginBottom: 0 },
  label:   { color: '#888', fontSize: 11, fontWeight: '600', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 6 },
  box:     { backgroundColor: '#F5F5F5', borderRadius: 10, borderWidth: 1, borderColor: '#E0E0E0', overflow: 'hidden', height: 50, justifyContent: 'center' },
  picker:  { color: '#1A1A1A', height: 50, backgroundColor: 'transparent' },
});

function HistoryItem({ item, index }) {
  return (
    <View style={[hs.row, index > 0 && hs.rowBorder]}>
      <View>
        <Text style={hs.pair}>{item.from} / {item.to}</Text>
        <Text style={hs.time}>{item.time}</Text>
      </View>
      <View style={hs.right}>
        <Text style={hs.origin}>{formatCurrency(item.amount, item.from)}</Text>
        <Text style={hs.result}>{formatCurrency(item.result, item.to)}</Text>
      </View>
    </View>
  );
}
const hs = StyleSheet.create({
  row:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  rowBorder: { borderTopWidth: 1, borderTopColor: '#F0F0F0' },
  pair:      { fontSize: 14, fontWeight: '600', color: '#1A1A1A', marginBottom: 3 },
  time:      { color: '#AAA', fontSize: 11 },
  right:     { alignItems: 'flex-end' },
  origin:    { color: '#AAA', fontSize: 12, marginBottom: 2 },
  result:    { color: '#1A1A1A', fontSize: 15, fontWeight: '700' },
});

function MainContent({ onBack }) {
  const insets = useSafeAreaInsets();

  const [amount,  setAmount]  = useState('');
  const [from,    setFrom]    = useState('USD');
  const [to,      setTo]      = useState('BRL');
  const [result,  setResult]  = useState(null);
  const [history, setHistory] = useState([]);

  function handleConvert() {
    if (!amount.trim()) { Alert.alert('Campo vazio', 'Insira um valor para converter.'); return; }
    const parsed = parseFloat(amount.replace(',', '.'));
    if (isNaN(parsed) || parsed <= 0) { Alert.alert('Valor inválido', 'Insira um número positivo válido.'); return; }
    if (from === to) { Alert.alert('Moedas iguais', 'Selecione moedas de origem e destino diferentes.'); return; }
    const converted = convert(parsed, from, to);
    setResult(converted);
    setHistory(prev => [{ id: Date.now(), amount: parsed, from, to, result: converted, time: nowTime() }, ...prev.slice(0, 9)]);
  }

  function handleReset() { setAmount(''); setFrom('USD'); setTo('BRL'); setResult(null); }
  function handleSwap()  { setFrom(to); setTo(from); setResult(null); }

  return (
    <View style={[s.safe, { paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />

      <View style={[s.topBar, { paddingTop: Math.max(insets.top, SAFE_TOP) }]}>
        <TouchableOpacity onPress={onBack} style={s.backBtn} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={s.backTxt}>← Voltar</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

        <View style={s.header}>
          <Text style={s.headerTitle}>Conversor de Moedas</Text>
          <Text style={s.headerSub}>Taxas fixas</Text>
        </View>

        <View style={s.card}>
          <Text style={s.fieldLabel}>Valor</Text>
          <TextInput
            style={s.input} placeholder="0,00" placeholderTextColor="#CCC"
            keyboardType="numeric" value={amount} onChangeText={setAmount} returnKeyType="done"
          />
          <View style={s.pickersCol}>
            <CurrencyPicker label="De"   value={from} onChange={v => { setFrom(v); setResult(null); }} />
            <View style={s.swapRow}>
              <View style={s.divider} />
              <TouchableOpacity style={s.swapBtn} onPress={handleSwap} activeOpacity={0.7}>
                <Text style={s.swapIcon}>{'<>'}</Text>
              </TouchableOpacity>
              <View style={s.divider} />
            </View>
            <CurrencyPicker label="Para" value={to}   onChange={v => { setTo(v);   setResult(null); }} />
          </View>

          {result !== null && (
            <View style={s.resultBox}>
              <Text style={s.resultLabel}>Resultado</Text>
              <Text style={s.resultValue}>{formatCurrency(result, to)}</Text>
              <Text style={s.resultRate}>{'1 ' + from + ' = ' + formatCurrency(convert(1, from, to), to)}</Text>
            </View>
          )}

          <View style={s.btnRow}>
            <TouchableOpacity style={s.btnPrimary} onPress={handleConvert} activeOpacity={0.8}>
              <Text style={s.btnPrimaryTxt}>Converter</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.btnSecondary} onPress={handleReset} activeOpacity={0.8}>
              <Text style={s.btnSecondaryTxt}>Limpar</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={s.card}>
          <Text style={s.sectionTitle}>Taxas de câmbio</Text>
          <Text style={s.sectionSub}>Base: 1 BRL</Text>
          <View style={s.ratesRow}>
            {CURRENCIES.map(c => (
              <View key={c} style={s.rateCell}>
                <Text style={{ fontSize: 18 }}>{CURRENCY_META[c].flag}</Text>
                <Text style={s.rateCur}>{c}</Text>
                <Text style={s.rateVal}>{RATES_FROM_BRL[c].toFixed(4)}</Text>
                <Text style={s.rateName}>{CURRENCY_META[c].label}</Text>
              </View>
            ))}
          </View>
        </View>

        {history.length > 0 && (
          <View style={s.card}>
            <Text style={s.sectionTitle}>Histórico</Text>
            <Text style={s.sectionSub}>{'Últimas ' + history.length + ' conversões'}</Text>
            {history.map((item, index) => (
              <HistoryItem key={item.id} item={item} index={index} />
            ))}
          </View>
        )}

        <Text style={s.footer}>Taxas fixas para fins acadêmicos</Text>
      </ScrollView>
    </View>
  );
}

export default function MoedasScreen({ onBack }) {
  return (
    <SafeAreaProvider>
      <MainContent onBack={onBack} />
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: '#F5F5F5' },
  topBar:      { flexDirection: 'row', paddingHorizontal: 16, paddingBottom: 8 },
  backBtn:     { backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: '#E0E0E0' },
  backTxt:     { color: '#1A1A1A', fontWeight: '700', fontSize: 14 },
  scroll:      { padding: 16, paddingTop: 8, paddingBottom: 48 },
  header:      { marginBottom: 20 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#1A1A1A' },
  headerSub:   { fontSize: 13, color: '#AAA', marginTop: 2 },
  card:        { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 18, marginBottom: 12, borderWidth: 1, borderColor: '#EBEBEB' },
  fieldLabel:  { color: '#888', fontSize: 11, fontWeight: '600', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 8 },
  input:       { backgroundColor: '#F5F5F5', borderRadius: 10, borderWidth: 1, borderColor: '#E0E0E0', paddingHorizontal: 16, paddingVertical: 12, fontSize: 28, fontWeight: '700', color: '#1A1A1A', textAlign: 'right', marginBottom: 16 },
  pickersCol:  { marginBottom: 16 },
  swapRow:     { flexDirection: 'row', alignItems: 'center', marginVertical: 10 },
  divider:     { flex: 1, height: 1, backgroundColor: '#EBEBEB' },
  swapBtn:     { backgroundColor: '#1A1A1A', width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginHorizontal: 12 },
  swapIcon:    { fontSize: 13, color: '#fff', fontWeight: '700' },
  resultBox:   { backgroundColor: '#F9F9F9', borderRadius: 12, borderWidth: 1, borderColor: '#E8E8E8', padding: 16, alignItems: 'center', marginBottom: 16 },
  resultLabel: { color: '#AAA', fontSize: 10, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 6 },
  resultValue: { fontSize: 34, fontWeight: '800', color: '#1A1A1A', marginBottom: 4 },
  resultRate:  { fontSize: 12, color: '#AAA' },
  btnRow:      { flexDirection: 'row', gap: 8 },
  btnPrimary:  { flex: 2, backgroundColor: '#1A1A1A', borderRadius: 12, paddingVertical: 15, alignItems: 'center' },
  btnPrimaryTxt:  { color: '#FFF', fontSize: 15, fontWeight: '700' },
  btnSecondary:   { flex: 1, backgroundColor: '#F5F5F5', borderRadius: 12, paddingVertical: 15, alignItems: 'center', borderWidth: 1, borderColor: '#E0E0E0' },
  btnSecondaryTxt:{ color: '#888', fontSize: 15, fontWeight: '600' },
  sectionTitle:{ color: '#1A1A1A', fontSize: 14, fontWeight: '700', marginBottom: 2 },
  sectionSub:  { color: '#AAA', fontSize: 11, marginBottom: 14 },
  ratesRow:    { flexDirection: 'row', justifyContent: 'space-between' },
  rateCell:    { alignItems: 'center', flex: 1 },
  rateCur:     { color: '#1A1A1A', fontSize: 14, fontWeight: '700', marginBottom: 2 },
  rateVal:     { color: '#555', fontSize: 13, marginBottom: 2 },
  rateName:    { color: '#AAA', fontSize: 10, textAlign: 'center' },
  footer:      { textAlign: 'center', color: '#CCC', fontSize: 11, marginTop: 8 },
});