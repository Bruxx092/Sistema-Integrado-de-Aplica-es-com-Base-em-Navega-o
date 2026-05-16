import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, Image, TouchableOpacity,
  Alert, ScrollView, StatusBar,
  FlatList, Modal, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDB } from '../App';

const SAFE_TOP = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 10 : 52;

const CARDAPIO = {
  'Hamburguer':   { preco: 25.00, img: 'https://cdn-icons-png.flaticon.com/512/3075/3075977.png' },
  'Pizza':        { preco: 40.00, img: 'https://cdn-icons-png.flaticon.com/512/3595/3595455.png' },
  'Hot Dog':      { preco: 15.00, img: 'https://cdn-icons-png.flaticon.com/512/1046/1046786.png' },
  'Refrigerante': { preco: 8.00,  img: 'https://cdn-icons-png.flaticon.com/512/2405/2405479.png' },
  'Suco':         { preco: 10.00, img: 'https://cdn-icons-png.flaticon.com/512/1208/1208328.png' },
  'Agua':         { preco: 5.00,  img: 'https://cdn-icons-png.flaticon.com/512/3100/3100566.png' },
};

const LANCHES  = ['Hamburguer', 'Pizza', 'Hot Dog'];
const BEBIDAS  = ['Refrigerante', 'Suco', 'Agua'];
const LABELS   = { 'Hamburguer': 'Hamburguer', 'Agua': 'Agua' };

const Seletor = ({ opcoes, selecionado, setSelecionado, corDestaque }) => (
  <View style={s.containerBotoes}>
    {opcoes.map(item => (
      <TouchableOpacity
        key={item}
        style={[s.botaoOpcao, selecionado === item && { backgroundColor: corDestaque, borderColor: corDestaque }]}
        onPress={() => setSelecionado(item)}
      >
        <Text style={[s.textoOpcao, selecionado === item && { color: '#fff' }]}>{item}</Text>
      </TouchableOpacity>
    ))}
  </View>
);

export default function PedidosScreen({ user, onBack }) {
  const db = useDB();

  const [produto, setProduto]   = useState('Hamburguer');
  const [bebida, setBebida]     = useState('Refrigerante');
  const [hist, setHist]         = useState([]);
  const [showHist, setShowHist] = useState(false);

  const loadHist = useCallback(async () => {
    try {
      const rows = await db.getAllAsync(
        'SELECT * FROM historico_pedidos WHERE usuario_id = ? ORDER BY id DESC LIMIT 15',
        [user.id]
      );
      setHist(rows);
    } catch (e) { console.error(e); }
  }, [user.id, db]);

  useEffect(() => { loadHist(); }, [loadHist]);

  const total = CARDAPIO[produto].preco + CARDAPIO[bebida].preco;

  const confirmarPedido = () => {
    Alert.alert(
      'Pedido Confirmado!',
      'Lanche: ' + produto + ' (R$ ' + CARDAPIO[produto].preco.toFixed(2) + ')\n' +
      'Bebida: ' + bebida  + ' (R$ ' + CARDAPIO[bebida].preco.toFixed(2)  + ')\n\n' +
      'TOTAL: R$ ' + total.toFixed(2),
      [{ text: 'OK', onPress: async () => {
        try {
          await db.runAsync(
            'INSERT INTO historico_pedidos (usuario_id, lanche, bebida, total, data) VALUES (?,?,?,?,?)',
            [user.id, produto, bebida, total, new Date().toLocaleString('pt-BR')]
          );
          loadHist();
        } catch (e) { console.error(e); }
      }}]
    );
  };

  return (
    <SafeAreaView style={s.safeArea}>
      <StatusBar barStyle="dark-content" />

      <View style={[s.topBar, { paddingTop: SAFE_TOP }]}>
        <TouchableOpacity onPress={onBack} style={s.backBtn} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={s.backTxt}>Voltar</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => { loadHist(); setShowHist(true); }} style={s.histBtn} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={s.histTxt}>Historico</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={s.container}>
        <Text style={s.titulo}>FastFood Delivery</Text>

        <View style={[s.card, { borderTopColor: '#e67e22' }]}>
          <Text style={s.label}>1. Escolha seu Lanche:</Text>
          <Image source={{ uri: CARDAPIO[produto].img }} style={s.imagem} />
          <Seletor opcoes={LANCHES} selecionado={produto} setSelecionado={setProduto} corDestaque="#e67e22" />
        </View>

        <View style={[s.card, { borderTopColor: '#3498db' }]}>
          <Text style={s.label}>2. Escolha sua Bebida:</Text>
          <Image source={{ uri: CARDAPIO[bebida].img }} style={s.imagem} />
          <Seletor opcoes={BEBIDAS} selecionado={bebida} setSelecionado={setBebida} corDestaque="#3498db" />
        </View>

        <View style={s.areaResumo}>
          <Text style={s.labelResumo}>Seu Pedido:</Text>
          <Text style={s.textoPedido}>{produto} + {bebida}</Text>
          <Text style={s.precoTotal}>R$ {total.toFixed(2)}</Text>
        </View>

        <TouchableOpacity style={s.botaoConfirmar} onPress={confirmarPedido}>
          <Text style={s.textoBotaoConfirmar}>CONFIRMAR PEDIDO</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={showHist} animationType="slide" onRequestClose={() => setShowHist(false)}>
        <SafeAreaView style={s.histSafe}>
          <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />

          <View style={[s.histTopBar, { paddingTop: SAFE_TOP }]}>
            <TouchableOpacity onPress={() => setShowHist(false)} style={s.histBackBtn}>
              <Text style={s.histBackTxt}>Fechar</Text>
            </TouchableOpacity>
          </View>

          <View style={s.histHeader}>
            <Text style={s.histTitle}>Historico de Pedidos</Text>
            <Text style={s.histSub}>{hist.length} pedido(s) realizado(s)</Text>
          </View>

          {hist.length === 0
            ? <Text style={s.empty}>Nenhum pedido realizado ainda.</Text>
            : <FlatList
                data={hist}
                keyExtractor={i => String(i.id)}
                contentContainerStyle={{ padding: 20, paddingTop: 12 }}
                renderItem={({ item }) => (
                  <View style={s.histCard}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.histLanche}>Lanche: {item.lanche}</Text>
                      <Text style={s.histBebida}>Bebida: {item.bebida}</Text>
                      <Text style={s.histData}>{item.data}</Text>
                    </View>
                    <View style={s.histTotalWrap}>
                      <Text style={s.histTotalLabel}>R$</Text>
                      <Text style={s.histTotalVal}>{parseFloat(item.total).toFixed(2)}</Text>
                    </View>
                  </View>
                )}
              />
          }
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safeArea:            { flex: 1, backgroundColor: '#F8F9FA' },
  topBar:              { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 8 },
  backBtn:             { backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1.5, borderColor: '#BDC3C7' },
  backTxt:             { color: '#2C3E50', fontWeight: '700', fontSize: 14 },
  histBtn:             { backgroundColor: '#27AE60', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  histTxt:             { color: '#fff', fontWeight: '600', fontSize: 14 },
  container:           { padding: 20 },
  titulo:              { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 25, color: '#2C3E50', marginTop: 10 },
  card:                { backgroundColor: '#FFF', borderRadius: 15, padding: 15, marginBottom: 20, borderTopWidth: 6, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
  label:               { fontSize: 18, fontWeight: 'bold', color: '#34495E', marginBottom: 15 },
  imagem:              { width: 90, height: 90, alignSelf: 'center', marginBottom: 15 },
  containerBotoes:     { flexDirection: 'row', justifyContent: 'space-between' },
  botaoOpcao:          { flex: 1, paddingVertical: 10, marginHorizontal: 3, borderWidth: 1, borderColor: '#BDC3C7', borderRadius: 10, alignItems: 'center' },
  textoOpcao:          { fontSize: 13, fontWeight: '600', color: '#7F8C8D' },
  areaResumo:          { alignItems: 'center', padding: 20, backgroundColor: '#ECF0F1', borderRadius: 15, marginBottom: 20, borderStyle: 'dashed', borderWidth: 1, borderColor: '#BDC3C7' },
  labelResumo:         { fontSize: 14, color: '#95A5A6', textTransform: 'uppercase' },
  textoPedido:         { fontSize: 18, fontWeight: 'bold', color: '#2C3E50', marginVertical: 5 },
  precoTotal:          { fontSize: 32, fontWeight: 'bold', color: '#27AE60' },
  botaoConfirmar:      { backgroundColor: '#27AE60', padding: 20, borderRadius: 15, alignItems: 'center', shadowColor: '#27AE60', shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  textoBotaoConfirmar: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },

  histSafe:      { flex: 1, backgroundColor: '#f9fafb' },
  histTopBar:    { flexDirection: 'row', paddingHorizontal: 20, paddingBottom: 8 },
  histBackBtn:   { backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1.5, borderColor: '#e5e7eb' },
  histBackTxt:   { color: '#111', fontWeight: '700', fontSize: 14 },
  histHeader:    { paddingHorizontal: 20, paddingTop: 8 },
  histTitle:     { fontSize: 22, fontWeight: '700', color: '#111' },
  histSub:       { fontSize: 13, color: '#6b7280', marginTop: 2 },
  histCard:      { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 10, borderWidth: 1.5, borderColor: '#e5e7eb', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  histLanche:    { fontSize: 15, fontWeight: '600', color: '#111' },
  histBebida:    { fontSize: 14, fontWeight: '500', color: '#374151', marginTop: 2 },
  histData:      { fontSize: 11, color: '#9ca3af', marginTop: 4 },
  histTotalWrap: { alignItems: 'flex-end' },
  histTotalLabel:{ fontSize: 12, color: '#6b7280', fontWeight: '500' },
  histTotalVal:  { fontSize: 22, fontWeight: '700', color: '#27AE60' },
  empty:         { textAlign: 'center', color: '#9ca3af', marginTop: 40, fontSize: 15 },
});