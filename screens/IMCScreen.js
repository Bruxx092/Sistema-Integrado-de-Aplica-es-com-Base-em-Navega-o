import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, FlatList,
  Modal, StatusBar, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDB } from '../App';

const SAFE_TOP = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 10 : 52;

function getInfo(v) {
  if (v < 18.5) return { label: 'Abaixo do peso', cor: '#3b82f6' };
  if (v < 25)   return { label: 'Peso normal',    cor: '#22c55e' };
  if (v < 30)   return { label: 'Sobrepeso',      cor: '#f59e0b' };
  return              { label: 'Obesidade',        cor: '#ef4444' };
}

export default function IMCScreen({ user, onBack }) {
  const db = useDB();

  const [peso, setPeso]         = useState('');
  const [altura, setAltura]     = useState('');
  const [imc, setImc]           = useState(null);
  const [hist, setHist]         = useState([]);
  const [showHist, setShowHist] = useState(false);

  const loadHist = useCallback(async () => {
    try {
      const rows = await db.getAllAsync(
        'SELECT * FROM historico_imc WHERE usuario_id = ? ORDER BY id DESC LIMIT 10',
        [user.id]
      );
      setHist(rows);
    } catch (e) { console.error(e); }
  }, [user.id, db]);

  useEffect(() => { loadHist(); }, [loadHist]);

  const calcular = async () => {
    const p = parseFloat(peso.replace(',', '.'));
    const a = parseFloat(altura.replace(',', '.')) / 100;
    if (!p || !a || p <= 0 || a <= 0) {
      Alert.alert('Atenção', 'Informe peso e altura válidos.');
      return;
    }
    const v = parseFloat((p / (a * a)).toFixed(1));
    setImc(v);
    const info = getInfo(v);
    try {
      await db.runAsync(
        'INSERT INTO historico_imc (usuario_id, peso, altura, imc, classificacao, data) VALUES (?,?,?,?,?,?)',
        [user.id, p, parseFloat(altura), v, info.label, new Date().toLocaleString('pt-BR')]
      );
      loadHist();
    } catch (e) { console.error(e); }
  };

  const info = imc ? getInfo(parseFloat(imc)) : null;

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />

      <View style={[s.topBar, { paddingTop: SAFE_TOP }]}>
        <TouchableOpacity
          onPress={onBack}
          style={s.backBtn}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Text style={s.backTxt}>← Voltar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => { loadHist(); setShowHist(true); }}
          style={s.histBtn}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Text style={s.histTxt}>Histórico</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={s.kav}
      >
        <View style={s.container}>
          <View style={s.card}>
            <Text style={s.title}>Calculadora de IMC</Text>

            <Text style={s.label}>Peso (kg)</Text>
            <TextInput
              style={s.input}
              placeholder="70"
              keyboardType="numeric"
              value={peso}
              onChangeText={setPeso}
            />

            <Text style={s.label}>Altura (cm)</Text>
            <TextInput
              style={s.input}
              placeholder="170"
              keyboardType="numeric"
              value={altura}
              onChangeText={setAltura}
            />

            <TouchableOpacity style={s.button} onPress={calcular}>
              <Text style={s.buttonText}>Calcular</Text>
            </TouchableOpacity>

            {info && (
              <View style={s.result}>
                <Text style={[s.imcValue, { color: info.cor }]}>{imc}</Text>
                <Text style={s.imcLabel}>{info.label}</Text>
                <Text style={s.savedTxt}>✓ Salvo no histórico</Text>
              </View>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>

      <Modal visible={showHist} animationType="slide" onRequestClose={() => setShowHist(false)}>
        <SafeAreaView style={s.safe}>
          <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />

          <View style={[s.topBar, { paddingTop: SAFE_TOP }]}>
            <TouchableOpacity onPress={() => setShowHist(false)} style={s.backBtn}>
              <Text style={s.backTxt}>← Fechar</Text>
            </TouchableOpacity>
          </View>

          <View style={s.histHeader}>
            <Text style={s.histTitle}>Histórico de IMC</Text>
            <Text style={s.histSub}>{hist.length} registro(s)</Text>
          </View>

          {hist.length === 0
            ? <Text style={s.empty}>Nenhum cálculo realizado ainda.</Text>
            : <FlatList
                data={hist}
                keyExtractor={i => String(i.id)}
                contentContainerStyle={{ padding: 20, paddingTop: 12 }}
                renderItem={({ item }) => {
                  const inf = getInfo(item.imc);
                  return (
                    <View style={s.histCard}>
                      <View style={{ flex: 1 }}>
                        <Text style={[s.histImc, { color: inf.cor }]}>{item.imc}</Text>
                        <Text style={s.histMeta}>{item.peso} kg · {item.altura} cm</Text>
                        <Text style={s.histData}>{item.data}</Text>
                      </View>
                      <View style={[s.badge, { borderColor: inf.cor, backgroundColor: inf.cor + '18' }]}>
                        <Text style={[s.badgeTxt, { color: inf.cor }]}>{item.classificacao}</Text>
                      </View>
                    </View>
                  );
                }}
              />
          }
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: '#f9fafb' },

  topBar:     { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 8 },
  backBtn:    { backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1.5, borderColor: '#e5e7eb' },
  backTxt:    { color: '#111', fontWeight: '700', fontSize: 14 },
  histBtn:    { backgroundColor: '#111', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  histTxt:    { color: '#fff', fontWeight: '600', fontSize: 14 },

  kav:        { flex: 1 },
  container:  { flex: 1, justifyContent: 'center', padding: 24 },
  card:       { backgroundColor: '#fff', borderRadius: 20, padding: 28, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 4 },
  title:      { fontSize: 22, fontWeight: '700', marginBottom: 24, color: '#111' },
  label:      { fontSize: 13, fontWeight: '500', color: '#6b7280', marginBottom: 6 },
  input:      { borderWidth: 1.5, borderColor: '#e5e7eb', borderRadius: 12, padding: 12, fontSize: 16, marginBottom: 16, color: '#111' },
  button:     { backgroundColor: '#111', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 4 },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  result:     { marginTop: 24, paddingTop: 24, borderTopWidth: 1, borderTopColor: '#f3f4f6', alignItems: 'center' },
  imcValue:   { fontSize: 52, fontWeight: '700' },
  imcLabel:   { fontSize: 15, color: '#6b7280', marginTop: 4 },
  savedTxt:   { fontSize: 12, color: '#22c55e', marginTop: 8 },

  histHeader: { paddingHorizontal: 20, paddingTop: 8 },
  histTitle:  { fontSize: 22, fontWeight: '700', color: '#111' },
  histSub:    { fontSize: 13, color: '#6b7280', marginTop: 2 },
  histCard:   { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 10, borderWidth: 1.5, borderColor: '#e5e7eb', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  histImc:    { fontSize: 28, fontWeight: '700' },
  histMeta:   { fontSize: 13, color: '#374151', marginTop: 2 },
  histData:   { fontSize: 11, color: '#9ca3af', marginTop: 2 },
  badge:      { borderRadius: 20, borderWidth: 1.5, paddingHorizontal: 12, paddingVertical: 6 },
  badgeTxt:   { fontSize: 12, fontWeight: '700' },
  empty:      { textAlign: 'center', color: '#9ca3af', marginTop: 40, fontSize: 15 },
});