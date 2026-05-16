import React, { useState } from 'react';
import {
  StyleSheet, Text, View, FlatList, Image,
  TouchableOpacity, Modal, Button, StatusBar, Platform,
} from 'react-native';

const SAFE_TOP = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 10 : 52;

const planetas = [
  {
    id: '1',
    nome: 'Mercúrio',
    imagem: 'https://www.solarsystemscope.com/spacepedia/images/handbook/renders/mercury.png',
    fallback: 'https://planet.pics/data/media/8/mercury-planet.jpg',
    desc: 'O menor planeta do Sistema Solar e o mais próximo do Sol.',
  },
  {
    id: '2',
    nome: 'Vênus',
    imagem: 'https://www.solarsystemscope.com/spacepedia/images/handbook/renders/venus.png',
    fallback: 'https://planet.pics/data/media/8/venus-planet.jpg',
    desc: 'O planeta mais quente, com uma atmosfera densa e tóxica.',
  },
  {
    id: '3',
    nome: 'Terra',
    imagem: 'https://www.solarsystemscope.com/spacepedia/images/handbook/renders/earth.png',
    fallback: 'https://planet.pics/data/media/8/earth-planet.jpg',
    desc: 'Nosso lar, o único planeta conhecido por abrigar vida.',
  },
  {
    id: '4',
    nome: 'Marte',
    imagem: 'https://www.solarsystemscope.com/spacepedia/images/handbook/renders/mars.png',
    fallback: 'https://planet.pics/data/media/8/mars-planet.jpg',
    desc: 'Conhecido como o Planeta Vermelho devido ao óxido de ferro em sua superfície.',
  },
  {
    id: '5',
    nome: 'Júpiter',
    imagem: 'https://www.solarsystemscope.com/spacepedia/images/handbook/renders/jupiter.png',
    fallback: 'https://planet.pics/data/media/8/jupiter-planet.jpg',
    desc: 'O maior planeta, um gigante gasoso com uma Grande Mancha Vermelha.',
  },
  {
    id: '6',
    nome: 'Saturno',
    imagem: 'https://www.solarsystemscope.com/spacepedia/images/handbook/renders/saturn.png',
    fallback: 'https://planet.pics/data/media/8/saturn-planet.jpg',
    desc: 'Famoso por seu complexo e brilhante sistema de anéis.',
  },
  {
    id: '7',
    nome: 'Urano',
    imagem: 'https://www.solarsystemscope.com/spacepedia/images/handbook/renders/uranus.png',
    fallback: 'https://planet.pics/data/media/8/uranus-planet.jpg',
    desc: 'Um gigante de gelo com um eixo de rotação muito inclinado.',
  },
  {
    id: '8',
    nome: 'Netuno',
    imagem: 'https://www.solarsystemscope.com/spacepedia/images/handbook/renders/neptune.png',
    fallback: 'https://planet.pics/data/media/8/neptune-planet.jpg',
    desc: 'O planeta mais distante do Sol, um mundo gelado e ventoso.',
  },
];


function PlanetImage({ uri, style }) {
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  return (
    <Image
      source={{ uri }}
      style={[style, loading && { opacity: 0.6 }]}
      resizeMode="cover"
      onLoad={() => setLoading(false)}
      onError={() => { setError(true); setLoading(false); }}
    />
  );
}

export default function SolarScreen({ onBack }) {
  const [modalVisible, setModalVisible]             = useState(false);
  const [planetaSelecionado, setPlanetaSelecionado] = useState(null);

  const abrirDetalhes = (planeta) => {
    setPlanetaSelecionado(planeta);
    setModalVisible(true);
  };

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" backgroundColor="#050510" />

      <View style={[s.topBar, { paddingTop: SAFE_TOP }]}>
        <TouchableOpacity
          onPress={onBack}
          style={s.backBtn}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Text style={s.backTxt}>← Voltar</Text>
        </TouchableOpacity>
      </View>

      <Text style={s.title}>Sistema Solar</Text>

      <FlatList
        data={planetas}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingBottom: 30 }}
        renderItem={({ item }) => (
          <TouchableOpacity style={s.card} onPress={() => abrirDetalhes(item)}>
            <PlanetImage uri={item.imagem} style={s.planetaMiniatura} />
            <Text style={s.nomePlaneta}>{item.nome}</Text>
          </TouchableOpacity>
        )}
      />

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={s.modalCentered}>
          <View style={s.modalView}>
            {planetaSelecionado && (
              <>
                <Text style={s.modalTitle}>{planetaSelecionado.nome}</Text>
                <PlanetImage uri={planetaSelecionado.imagem} style={s.imageModal} />
                <Text style={s.modalDesc}>{planetaSelecionado.desc}</Text>
                <Button title="Fechar" onPress={() => setModalVisible(false)} color="#2271B3" />
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container:        { flex: 1, backgroundColor: '#050510', paddingHorizontal: 20 },
  topBar:           { flexDirection: 'row', paddingBottom: 10 },
  backBtn:          { backgroundColor: '#1A1A2E', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: '#333' },
  backTxt:          { color: '#fff', fontWeight: '700', fontSize: 14 },
  title:            { fontSize: 32, color: '#FFF', fontWeight: 'bold', textAlign: 'center', marginBottom: 20 },
  card:             { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A2E', padding: 15, borderRadius: 15, marginBottom: 12 },
  planetaMiniatura: { width: 60, height: 60, borderRadius: 30, marginRight: 15, backgroundColor: '#333' },
  nomePlaneta:      { color: '#FFF', fontSize: 20, fontWeight: '600' },
  modalCentered:    { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.9)' },
  modalView:        { width: '85%', backgroundColor: '#1A1A2E', borderRadius: 20, padding: 25, alignItems: 'center', borderWidth: 1, borderColor: '#444' },
  modalTitle:       { fontSize: 28, fontWeight: 'bold', color: '#FFF', marginBottom: 20 },
  imageModal:       { width: 200, height: 200, borderRadius: 100, marginBottom: 20, backgroundColor: '#333' },
  modalDesc:        { textAlign: 'center', marginBottom: 25, color: '#CCC', fontSize: 16, lineHeight: 22 },
});