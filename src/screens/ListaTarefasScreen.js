import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { carregarTarefas, salvarTarefas } from '../services/storage';

export default function ListaTarefasScreen() {
  const [tarefas, setTarefas] = useState([]);
  const [novaTarefa, setNovaTarefa] = useState('');
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const carregar = async () => {
        setLoading(true);
        const dados = await carregarTarefas();
        setTarefas(dados);
        setLoading(false);
      };
      carregar();
    }, [])
  );

  const handleAdicionar = async () => {
    if (!novaTarefa.trim()) {
      Alert.alert('Atenção', 'Digite uma tarefa antes de adicionar.');
      return;
    }

    const nova = {
      id: Date.now().toString(),
      texto: novaTarefa.trim(),
      concluida: false,
    };

    const atualizadas = [nova, ...tarefas];
    setTarefas(atualizadas);
    await salvarTarefas(atualizadas);
    setNovaTarefa('');
  };

  const handleConcluir = async (id) => {
    const atualizadas = tarefas.map((t) =>
      t.id === id ? { ...t, concluida: !t.concluida } : t
    );
    setTarefas(atualizadas);
    await salvarTarefas(atualizadas);
  };

  const handleDeletar = (id) => {
    Alert.alert(
      'Remover tarefa',
      'Tem certeza que deseja remover esta tarefa?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            const atualizadas = tarefas.filter((t) => t.id !== id);
            setTarefas(atualizadas);
            await salvarTarefas(atualizadas);
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.cardInfo}
        onPress={() => handleConcluir(item.id)}
      >
        <Text style={styles.check}>{item.concluida ? '✅' : '⬜'}</Text>
        <Text style={[styles.texto, item.concluida && styles.textoConcluido]}>
          {item.texto}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => handleDeletar(item.id)}>
        <Text style={styles.btnDelete}>🗑️</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6C63FF" />
      </View>
    );
  }

  const concluidas = tarefas.filter((t) => t.concluida).length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTexto}>
          {concluidas}/{tarefas.length} tarefas concluídas
        </Text>
      </View>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Nova tarefa..."
          value={novaTarefa}
          onChangeText={setNovaTarefa}
          onSubmitEditing={handleAdicionar}
          returnKeyType="done"
        />
        <TouchableOpacity style={styles.btnAdicionar} onPress={handleAdicionar}>
          <Text style={styles.btnAdicionarTexto}>+</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={tarefas}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.vazio}>Nenhuma tarefa ainda. Adicione uma acima!</Text>
        }
        contentContainerStyle={{ paddingBottom: 40 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    backgroundColor: '#6C63FF',
    padding: 24,
    alignItems: 'center',
  },
  headerTexto: { color: '#fff', fontSize: 16, fontWeight: '600' },
  inputRow: {
    flexDirection: 'row',
    margin: 16,
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  btnAdicionar: {
    backgroundColor: '#6C63FF',
    borderRadius: 10,
    width: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnAdicionarTexto: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 10,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
  },
  cardInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  check: { fontSize: 20 },
  texto: { fontSize: 15, color: '#333', flex: 1 },
  textoConcluido: { textDecorationLine: 'line-through', color: '#aaa' },
  btnDelete: { fontSize: 20 },
  vazio: { textAlign: 'center', marginTop: 60, color: '#aaa', fontSize: 15 },
});