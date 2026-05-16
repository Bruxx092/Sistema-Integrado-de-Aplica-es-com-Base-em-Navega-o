import React, { useState, useEffect, createContext, useContext } from 'react';
import { View, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import LoginScreen   from './screens/LoginScreen';
import HomeScreen    from './screens/HomeScreen';
import IMCScreen     from './screens/IMCScreen';
import MoedasScreen  from './screens/MoedasScreen';
import SolarScreen   from './screens/SolarScreen';
import PedidosScreen from './screens/PedidosScreen';
import PerfilScreen  from './screens/PerfilScreen';

//  Contexto do banco — usado por todas as telas
export const DBContext = createContext(null);
export function useDB() { return useContext(DBContext); }

//  BANCO EM MEMÓRIA (web)
//  Simula a mesma API: getFirstAsync, getAllAsync, runAsync
let _webStore = {
  usuarios: [],
  historico_imc: [],
  historico_pedidos: [],
  _nextId: { usuarios: 1, historico_imc: 1, historico_pedidos: 1 },
};

const webDB = {
  getFirstAsync: async (sql, params = []) => {
    const lower = sql.toLowerCase();
    if (lower.includes('from usuarios')) {
      if (lower.includes('email') && lower.includes('senha')) {
        return _webStore.usuarios.find(
          u => u.email === String(params[0]) && u.senha === String(params[1])
        ) || null;
      }
      if (lower.includes('where id')) {
        return _webStore.usuarios.find(u => u.id == params[0]) || null;
      }
    }
    return null;
  },
  getAllAsync: async (sql, params = []) => {
    const lower = sql.toLowerCase();
    if (lower.includes('from historico_imc')) {
      return _webStore.historico_imc
        .filter(r => r.usuario_id == params[0])
        .sort((a, b) => b.id - a.id)
        .slice(0, 10);
    }
    if (lower.includes('from historico_pedidos')) {
      return _webStore.historico_pedidos
        .filter(r => r.usuario_id == params[0])
        .sort((a, b) => b.id - a.id)
        .slice(0, 15);
    }
    return [];
  },
  runAsync: async (sql, params = []) => {
    const lower = sql.toLowerCase();

    if (lower.includes('insert into usuarios')) {
      const emailExists = _webStore.usuarios.find(u => u.email === params[1]);
      if (emailExists) throw new Error('Email já cadastrado');
      const id = _webStore._nextId.usuarios++;
      _webStore.usuarios.push({ id, nome: params[0], email: params[1], senha: params[2] });
      return { insertId: id };
    }

    if (lower.includes('update usuarios')) {
      const idx = _webStore.usuarios.findIndex(u => u.id === params[3]);
      const emailConflict = _webStore.usuarios.find(u => u.email === params[1] && u.id !== params[3]);
      if (emailConflict) throw new Error('Email já em uso');
      if (idx >= 0) {
        _webStore.usuarios[idx] = { ..._webStore.usuarios[idx], nome: params[0], email: params[1], senha: params[2] };
      }
      return { rowsAffected: idx >= 0 ? 1 : 0 };
    }

    if (lower.includes('insert into historico_imc')) {
      const id = _webStore._nextId.historico_imc++;
      _webStore.historico_imc.push({
        id,
        usuario_id: Number(params[0]),
        peso: params[1], altura: params[2],
        imc: params[3], classificacao: params[4], data: params[5],
      });
      return { insertId: id };
    }

    if (lower.includes('insert into historico_pedidos')) {
      const id = _webStore._nextId.historico_pedidos++;
      _webStore.historico_pedidos.push({
        id,
        usuario_id: Number(params[0]),
        lanche: params[1], bebida: params[2],
        total: params[3], data: params[4],
      });
      return { insertId: id };
    }

    return {};
  },
};

function AppNavigator({ db }) {
  const [user, setUser]     = useState(null);
  const [screen, setScreen] = useState('home');

  const goHome = () => setScreen('home');
  const goTo   = (s) => setScreen(s);
  const logout = () => { setUser(null); setScreen('home'); };

  return (
    <DBContext.Provider value={db}>
      {!user               && <LoginScreen   onLogin={u => { setUser(u); setScreen('home'); }} />}
      {user && screen === 'home'    && <HomeScreen    user={user} onNavigate={goTo} onLogout={logout} />}
      {user && screen === 'imc'    && <IMCScreen     user={user} onBack={goHome} />}
      {user && screen === 'moedas' && <MoedasScreen  onBack={goHome} />}
      {user && screen === 'solar'  && <SolarScreen   onBack={goHome} />}
      {user && screen === 'pedidos'&& <PedidosScreen user={user} onBack={goHome} />}
      {user && screen === 'perfil' && <PerfilScreen  user={user} onBack={goHome} onUpdate={setUser} />}
    </DBContext.Provider>
  );
}


export default function App() {
  const [db, setDb]       = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function setup() {
      if (Platform.OS === 'web') {
        // Web: banco em memória, sem SQLite
        setDb(webDB);
        setReady(true);
      } else {
        // Mobile: SQLite nativo
        const SQLite = await import('expo-sqlite');
        const database = await SQLite.openDatabaseAsync('appdb.db');
        await database.execAsync(`
          CREATE TABLE IF NOT EXISTS usuarios (
            id    INTEGER PRIMARY KEY AUTOINCREMENT,
            nome  TEXT    NOT NULL,
            email TEXT    UNIQUE NOT NULL,
            senha TEXT    NOT NULL
          );
          CREATE TABLE IF NOT EXISTS historico_imc (
            id            INTEGER PRIMARY KEY AUTOINCREMENT,
            usuario_id    INTEGER NOT NULL,
            peso          REAL, altura REAL, imc REAL,
            classificacao TEXT,  data   TEXT
          );
          CREATE TABLE IF NOT EXISTS historico_pedidos (
            id         INTEGER PRIMARY KEY AUTOINCREMENT,
            usuario_id INTEGER NOT NULL,
            lanche TEXT, bebida TEXT, total REAL, data TEXT
          );
        `);
        setDb(database);
        setReady(true);
      }
    }
    setup();
  }, []);

  if (!ready) {
    return (
      <View style={s.loading}>
        <ActivityIndicator color="#111" size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <AppNavigator db={db} />
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  loading: { flex: 1, backgroundColor: '#f9fafb', justifyContent: 'center', alignItems: 'center' },
});