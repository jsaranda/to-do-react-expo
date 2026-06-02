import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVE = '@tarefas';

export const carregarTarefas = async () => {
  try {
    const dados = await AsyncStorage.getItem(CHAVE);
    return dados ? JSON.parse(dados) : [];
  } catch (err) {
    console.error('Erro ao carregar tarefas:', err);
    return [];
  }
};

export const salvarTarefas = async (tarefas) => {
  try {
    await AsyncStorage.setItem(CHAVE, JSON.stringify(tarefas));
  } catch (err) {
    console.error('Erro ao salvar tarefas:', err);
  }
};