import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView,
  Platform, ActivityIndicator, Alert, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDB } from '../App';

const SAFE_TOP = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 10 : 52;

export default function PerfilScreen({ user, onBack, onUpdate }) {
  const db = useDB();

  const [nome, setNome]     = useState(user.nome);
  const [email, setEmail]   = useState(user.email);
  const [senha, setSenha]   = useState('');
  const [saving, setSaving] = useState(false);

  const salvar = async () => {
    if (!nome.trim() || !email.trim()) {
      Alert.alert('Atenção', 'Nome e email são obrigatórios.');
      return;
    }
    setSaving(true);
    const novaSenha = senha.trim() || user.senha;
    try {
      await db.runAsync(
        'UPDATE usuarios SET nome = ?, email = ?, senha = ? WHERE id = ?',
        [nome.trim(), email.trim().toLowerCase(), novaSenha, user.id]
      );
      Alert.alert('Sucesso!', 'Dados atualizados com sucesso.');
      onUpdate({ ...user, nome: nome.trim(), email: email.trim().toLowerCase(), senha: novaSenha });
      setSenha('');
    } catch (e) {
      Alert.alert('Erro', 'Este email já está em uso por outra conta.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView keyboardShouldPersistTaps="handled">

          <View style={[s.topBar, { paddingTop: SAFE_TOP }]}>
            <TouchableOpacity
              onPress={onBack}
              style={s.backBtn}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Text style={s.backTxt}>← Voltar</Text>
            </TouchableOpacity>
          </View>

          <View style={s.avatarWrap}>
            <View style={s.avatar}>
              <Text style={s.avatarTxt}>{user.nome.charAt(0).toUpperCase()}</Text>
            </View>
            <Text style={s.avatarName}>{user.nome}</Text>
            <Text style={s.avatarEmail}>{user.email}</Text>
          </View>

          <View style={s.card}>
            <Text style={s.title}>Editar Informações</Text>

            <Text style={s.label}>Nome completo</Text>
            <TextInput
              style={s.input}
              value={nome}
              onChangeText={setNome}
              autoCapitalize="words"
              placeholder="Seu nome"
            />

            <Text style={s.label}>Email</Text>
            <TextInput
              style={s.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="email@exemplo.com"
            />

            <Text style={s.label}>Nova senha</Text>
            <TextInput
              style={s.input}
              value={senha}
              onChangeText={setSenha}
              secureTextEntry
              placeholder="Deixe em branco para manter"
            />

            {saving
              ? <ActivityIndicator color="#111" style={{ marginTop: 14 }} />
              : (
                <TouchableOpacity style={s.button} onPress={salvar}>
                  <Text style={s.buttonText}>Salvar Alterações</Text>
                </TouchableOpacity>
              )
            }
          </View>

         
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: '#f9fafb' },

  topBar:     { flexDirection: 'row', paddingHorizontal: 20, paddingBottom: 8 },
  backBtn:    { backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1.5, borderColor: '#e5e7eb' },
  backTxt:    { color: '#111', fontWeight: '700', fontSize: 14 },

  avatarWrap: { alignItems: 'center', paddingVertical: 28 },
  avatar:     { width: 80, height: 80, borderRadius: 40, backgroundColor: '#111', justifyContent: 'center', alignItems: 'center', marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 12, elevation: 6 },
  avatarTxt:  { fontSize: 34, fontWeight: '700', color: '#fff' },
  avatarName: { fontSize: 20, fontWeight: '700', color: '#111', marginBottom: 4 },
  avatarEmail:{ fontSize: 13, color: '#6b7280' },

  card:       { backgroundColor: '#fff', borderRadius: 20, padding: 28, marginHorizontal: 24, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 4 },
  title:      { fontSize: 22, fontWeight: '700', marginBottom: 24, color: '#111' },
  label:      { fontSize: 13, fontWeight: '500', color: '#6b7280', marginBottom: 6 },
  input:      { borderWidth: 1.5, borderColor: '#e5e7eb', borderRadius: 12, padding: 12, fontSize: 16, marginBottom: 16, color: '#111' },
  button:     { backgroundColor: '#111', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 4 },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: '600' },

});