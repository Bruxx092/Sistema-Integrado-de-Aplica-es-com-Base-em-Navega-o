import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView,
  Platform, ActivityIndicator, Alert, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDB } from '../App';

export default function LoginScreen({ onLogin }) {
  const db = useDB();

  const [tab, setTab]         = useState('login');
  const [nome, setNome]       = useState('');
  const [email, setEmail]     = useState('');
  const [senha, setSenha]     = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !senha.trim()) {
      Alert.alert('Atenção', 'Preencha email e senha.');
      return;
    }
    setLoading(true);
    try {
      const usuario = await db.getFirstAsync(
        'SELECT * FROM usuarios WHERE email = ? AND senha = ?',
        [email.trim().toLowerCase(), senha]
      );
      if (usuario) { onLogin(usuario); }
      else { Alert.alert('Erro', 'Email ou senha incorretos.'); }
    } catch (e) {
      Alert.alert('Erro', 'Falha ao acessar o banco de dados.');
    } finally {
      setLoading(false);
    }
  };

  const handleCadastro = async () => {
    if (!nome.trim() || !email.trim() || !senha.trim()) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }
    if (senha.length < 4) {
      Alert.alert('Atenção', 'A senha deve ter pelo menos 4 caracteres.');
      return;
    }
    setLoading(true);
    try {
      await db.runAsync(
        'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)',
        [nome.trim(), email.trim().toLowerCase(), senha]
      );
      Alert.alert('Conta criada!', 'Agora faça login com suas credenciais.');
      setTab('login');
      setNome(''); setEmail(''); setSenha('');
    } catch (e) {
      Alert.alert('Erro', 'Este email já está cadastrado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={s.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          <View style={s.header}>
            <Text style={s.appTitle}>Bem-vindo </Text>
            <Text style={s.appSub}>
              {tab === 'login'
                ? 'Entre na sua conta para continuar'
                : 'Crie sua conta para começar'}
            </Text>
          </View>

          <View style={s.tabRow}>
            {['login', 'cadastro'].map(t => (
              <TouchableOpacity
                key={t}
                style={[s.tab, tab === t && s.tabActive]}
                onPress={() => { setTab(t); setNome(''); setEmail(''); setSenha(''); }}
              >
                <Text style={[s.tabTxt, tab === t && s.tabTxtActive]}>
                  {t === 'login' ? 'Entrar' : 'Criar Conta'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={s.card}>
            {tab === 'login' ? (
              <>
                <Text style={s.title}>Acesse sua conta</Text>

                <Text style={s.label}>Email</Text>
                <TextInput
                  style={s.input}
                  placeholder="email@exemplo.com"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />

                <Text style={s.label}>Senha</Text>
                <TextInput
                  style={s.input}
                  placeholder="••••••"
                  value={senha}
                  onChangeText={setSenha}
                  secureTextEntry
                />

                {loading
                  ? <ActivityIndicator color="#111" style={{ marginTop: 14 }} />
                  : (
                    <TouchableOpacity style={s.button} onPress={handleLogin}>
                      <Text style={s.buttonText}>Entrar</Text>
                    </TouchableOpacity>
                  )
                }
              </>
            ) : (
              <>
                <Text style={s.title}>Crie sua conta</Text>

                <Text style={s.label}>Nome completo</Text>
                <TextInput
                  style={s.input}
                  placeholder="Seu nome"
                  value={nome}
                  onChangeText={setNome}
                  autoCapitalize="words"
                />

                <Text style={s.label}>Email</Text>
                <TextInput
                  style={s.input}
                  placeholder="email@exemplo.com"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />

                <Text style={s.label}>Senha</Text>
                <TextInput
                  style={s.input}
                  placeholder="Mínimo 4 caracteres"
                  value={senha}
                  onChangeText={setSenha}
                  secureTextEntry
                />

                {loading
                  ? <ActivityIndicator color="#111" style={{ marginTop: 14 }} />
                  : (
                    <TouchableOpacity style={s.button} onPress={handleCadastro}>
                      <Text style={s.buttonText}>Criar Conta</Text>
                    </TouchableOpacity>
                  )
                }
              </>
            )}
          </View>

          <Text style={s.footer}>
            {tab === 'login'
              ? 'Não tem uma conta? Toque em "Criar Conta".'
              : 'Já tem uma conta? Toque em "Entrar".'}
          </Text>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: '#f9fafb' },
  scroll: { flexGrow: 1, padding: 24, justifyContent: 'center' },

  header:   { marginBottom: 32 },
  appTitle: { fontSize: 28, fontWeight: '700', color: '#111', marginBottom: 6 },
  appSub:   { fontSize: 14, color: '#6b7280' },

  tabRow:      { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 14, padding: 4, marginBottom: 20, borderWidth: 1.5, borderColor: '#e5e7eb' },
  tab:         { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 11 },
  tabActive:   { backgroundColor: '#111' },
  tabTxt:      { fontSize: 14, fontWeight: '600', color: '#9ca3af' },
  tabTxtActive:{ color: '#fff' },

  card:       { backgroundColor: '#fff', borderRadius: 20, padding: 28, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 4, marginBottom: 20 },
  title:      { fontSize: 22, fontWeight: '700', marginBottom: 24, color: '#111' },
  label:      { fontSize: 13, fontWeight: '500', color: '#6b7280', marginBottom: 6 },
  input:      { borderWidth: 1.5, borderColor: '#e5e7eb', borderRadius: 12, padding: 12, fontSize: 16, marginBottom: 16, color: '#111' },
  button:     { backgroundColor: '#111', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 4 },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: '600' },

  footer: { textAlign: 'center', fontSize: 13, color: '#9ca3af' },
});