import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { View, Text, Pressable, ActivityIndicator, StyleSheet, FlatList, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../src/config/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { canGoBack } from "expo-router/build/global-state/router.js";

export default function TreinoAtivo() {
    const { treinoIndex } = useLocalSearchParams();
    const indexTreino = Number(treinoIndex);

    const [jogador, setJogador] = useState<any>(null);
    const [seriesFeitas, setSeriesFeitas] = useState<Record<string, number[]>>({});
    const [cargasEvoluidas, setCargasEvoluidas] = useState<Record<string, boolean>>({});
    const [finalizando, setFinalizando] = useState(false);

    useEffect(() => {
        async function CarregarExercicios() {
            const uid = auth.currentUser?.uid;
            if (!uid) return;
            const docSnap = await getDoc(doc(db, 'usuarios', uid));
            if (docSnap.exists()) {
                setJogador(docSnap.data());
            }
        }
        CarregarExercicios();
    }, []);

    function alternarSerie(exercicioId: string, serieIndex: number) {
        setSeriesFeitas((estadoAtual) => {
            const seriesDoExercicio = estadoAtual[exercicioId] || [];
            const jaConcluida = seriesDoExercicio.includes(serieIndex);
            const novasSeries = jaConcluida
                ? seriesDoExercicio.filter((i) => i !== serieIndex)
                : [...seriesDoExercicio, serieIndex];

            return { ...estadoAtual, [exercicioId]: novasSeries };
        });
    }

    function adicionarSerieExtra(exercicioId: string, seriesPlanejadas: number) {
        setSeriesFeitas((estadoAtual) => {
            const seriesDoExercicio = estadoAtual[exercicioId] || [];
            const maiorIndice = seriesDoExercicio.length > 0 ? Math.max(...seriesDoExercicio) : -1;
            const proximoIndice = Math.max(seriesPlanejadas, maiorIndice + 1);

            return { ...estadoAtual, [exercicioId]: [...seriesDoExercicio, proximoIndice] };
        });
    }

    function retirarSerieExtra(exercicioId: string, seriesPlanejadas: number) {
        setSeriesFeitas((estadoAtual) => {
            const seriesDoExercicio = estadoAtual[exercicioId] || [];
            const maiorIndice = seriesDoExercicio.length > 0 ? Math.max(...seriesDoExercicio) : -1;
            if (maiorIndice < seriesPlanejadas) return estadoAtual;

            const novasSeries = seriesDoExercicio.filter((i) => i !== maiorIndice);
            return { ...estadoAtual, [exercicioId]: novasSeries };
        });
    }

    function alternarCargaEvoluida(exercicioId: string) {
        setCargasEvoluidas((estadoAtual) => ({
            ...estadoAtual,
            [exercicioId]: !estadoAtual[exercicioId],
        }));
    }

   async function finalizarTreino() {
  const uid = auth.currentUser?.uid;
  if (!uid || !jogador) return;

  const treinoAtual = jogador.treinos[indexTreino];
  let xpGanhoTotal = 0;
  const novosAtributos = { ...(jogador.atributos || {}) };

  treinoAtual.exercicios.forEach((exercicio: any) => {
    const feitas = seriesFeitas[exercicio.id] || [];
    const qtdFeitas = feitas.length;

    if (qtdFeitas > 0) {
      const planejadas = exercicio.seriesPlanejadas || 3;
      const seriesNormais = Math.min(qtdFeitas, planejadas);
      const seriesExtras = Math.max(0, qtdFeitas - planejadas);
      const xpPorSerie = (exercicio.xpBase || 5) + (exercicio.bonusDificil || 0);

    
      let xpDoExercicio = seriesNormais * xpPorSerie + seriesExtras;
      if (cargasEvoluidas[exercicio.id]) xpDoExercicio += 5;

      xpGanhoTotal += xpDoExercicio;

     
      if (exercicio.distribuicao) {
        Object.entries(exercicio.distribuicao).forEach(([musculo, peso]: [string, any]) => {
          if (novosAtributos[musculo] !== undefined) {
            const xpMusculo = Math.round(xpDoExercicio * Number(peso));
            novosAtributos[musculo] += xpMusculo;
          }
        });
      }
    }
  });

        if (xpGanhoTotal === 0) {
            Alert.alert('Treino vazio', 'Marque pelo menos uma série antes de finalizar!');
            return;
        }

        setFinalizando(true);

        try {
            let novoNivel = jogador.nivel || 1;
            let novoXpAtual = (jogador.xpAtual || 0) + xpGanhoTotal;
            let novoXpProximo = jogador.xpProximoNivel || 100;

            while (novoXpAtual >= novoXpProximo) {
                novoXpAtual -= novoXpProximo;
                novoNivel += 1;
                novoXpProximo = Math.round(novoXpProximo * 1.2);
            }

            await updateDoc(doc(db, 'usuarios', uid), {
                nivel: novoNivel,
                xpAtual: novoXpAtual,
                xpProximoNivel: novoXpProximo,
                atributos: novosAtributos,
            });

            Alert.alert(
                'Treino Concluído!',
                `Você ganhou +${xpGanhoTotal} XP!${novoNivel > jogador.nivel ? `\nSubiu para o Nível ${novoNivel}!` : ''}`,
                [{ text: 'Continuar', onPress: () => router.replace('/(tabs)') }]
            );
        } catch (error: any) {
            Alert.alert('Erro ao salvar treino', error.message);
        } finally {
            setFinalizando(false);
        }
    }
    if (!jogador) {
        return (
            <View style={{ backgroundColor: '#121214', flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator color="#7d00f1" size="large" />
            </View>
        );
    }

    const treinoAtual = jogador.treinos[indexTreino];

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
    <Pressable
      style={styles.button}
      onPress={() => {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace('/');
        }
      }}
    >
      <Text style={{ color: 'white', fontWeight: 'bold' }}>Voltar</Text>
    </Pressable>

    <Text style={styles.treinoT}>{treinoAtual?.titulo}</Text>
  </View>

            <FlatList
                data={treinoAtual?.exercicios}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ paddingBottom: 20 }}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => {
                    const seriesDoExercicio = seriesFeitas[item.id] || [];
                    const totalFeitas = seriesDoExercicio.length;
                    const temSerieExtra = seriesDoExercicio.some((i) => i >= item.seriesPlanejadas);
                    const evoluiuCarga = !!cargasEvoluidas[item.id];

                    return (
                        <View style={styles.cardTreino}>
                            <Text style={styles.nomeExercicio}>{item.nome}</Text>
                            <Text style={styles.cardT}>
                                {item.seriesPlanejadas} Séries Planejadas • {(item.xpBase || 5) + (item.bonusDificil || 0)} XP/série
                            </Text>

                            <View style={styles.rowSeries}>
                                {Array.from({ length: item.seriesPlanejadas }).map((_, serieIndex) => {
                                    const concluida = seriesDoExercicio.includes(serieIndex);
                                    return (
                                        <Pressable
                                            key={serieIndex}
                                            style={[styles.botaoSerie, concluida && styles.botaoSerieConcluida]}
                                            onPress={() => alternarSerie(item.id, serieIndex)}
                                        >
                                            <Text style={styles.textoSerie}>
                                                {concluida ? `✓ S${serieIndex + 1}` : `Série ${serieIndex + 1}`}
                                            </Text>
                                        </Pressable>
                                    );
                                })}

                                <Pressable
                                    style={[styles.botaoExtra, totalFeitas > item.seriesPlanejadas && styles.botaoSerieConcluida]}
                                    onPress={() => adicionarSerieExtra(item.id, item.seriesPlanejadas)}
                                >
                                    <Text style={styles.textoExtra}>
                                        {totalFeitas > item.seriesPlanejadas ? `+ Extra (${totalFeitas})` : '+ Extra'}
                                    </Text>
                                </Pressable>

                                {temSerieExtra && (
                                    <Pressable
                                        style={styles.botaoRemoverExtra}
                                        onPress={() => retirarSerieExtra(item.id, item.seriesPlanejadas)}
                                    >
                                        <Text style={styles.textoRemoverExtra}>-</Text>
                                    </Pressable>
                                )}
                            </View>

                            <Pressable
                                style={[styles.botaoCarga, evoluiuCarga && styles.botaoCargaAtivo]}
                                onPress={() => alternarCargaEvoluida(item.id)}
                            >
                                <Text style={[styles.textoCarga, evoluiuCarga && styles.textoCargaAtivo]}>
                                    {evoluiuCarga ? '+ Recorde de Carga (+5 XP)' : 'Evoluir Carga (+5 XP)'}
                                </Text>
                            </Pressable>
                        </View>
                    );
                }}
                ListFooterComponent={
                    <Pressable
                        style={[styles.botaoFinalizar, finalizando && { opacity: 0.6 }]}
                        onPress={finalizarTreino}
                        disabled={finalizando}
                    >
                        <Text style={styles.textoFinalizar}>
                            {finalizando ? 'Salvando Progresso...' : 'Finalizar Treino'}
                        </Text>
                    </Pressable>
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121214', paddingHorizontal: 16 },
    header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 20, marginBottom: 8 },
    button: { backgroundColor: '#27272A', borderWidth: 1, borderColor: '#3F3F46', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14 },
    treinoT: { flexShrink: 1, color: 'white', fontSize: 18, fontWeight: 'bold', backgroundColor: '#7d00f133', borderColor: '#7d00f1', borderWidth: 1, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14 },
    cardTreino: { marginTop: 14, backgroundColor: '#27272A', borderWidth: 1, borderColor: '#3F3F46', borderRadius: 12, padding: 14 },
    nomeExercicio: { color: 'white', fontSize: 17, fontWeight: 'bold', marginBottom: 4 },
    cardT: { color: '#A1A1AA', marginBottom: 4, fontSize: 13 },
    rowSeries: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
    botaoSerie: { flex: 1, paddingVertical: 10, paddingHorizontal: 4, borderRadius: 8, borderWidth: 1.5, borderColor: '#52525B', backgroundColor: '#18181B', alignItems: 'center', justifyContent: 'center' },
    botaoSerieConcluida: { borderColor: '#7d00f1', backgroundColor: '#7d00f133' },
    textoSerie: { color: 'white', fontSize: 12, fontWeight: 'bold' },
    botaoExtra: { paddingVertical: 10, paddingHorizontal: 8, borderRadius: 8, borderWidth: 1, borderStyle: 'dashed', borderColor: '#71717A', backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
    textoExtra: { color: '#A1A1AA', fontSize: 11, fontWeight: '600' },
    botaoRemoverExtra: { paddingVertical: 10, paddingHorizontal: 10, borderRadius: 8, borderWidth: 1, borderColor: '#EF4444', backgroundColor: '#EF444422', alignItems: 'center', justifyContent: 'center' },
    textoRemoverExtra: { color: '#EF4444', fontSize: 13, fontWeight: 'bold' },
    botaoCarga: { marginTop: 10, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: '#3F3F46', backgroundColor: '#18181B', alignItems: 'center', justifyContent: 'center' },
    botaoCargaAtivo: { borderColor: '#A855F7', backgroundColor: '#7d00f155' },
    textoCarga: { color: '#A1A1AA', fontSize: 13, fontWeight: '600' },
    textoCargaAtivo: { color: '#E9D5FF', fontWeight: 'bold' },
    botaoFinalizar: { marginTop: 24, backgroundColor: '#7d00f1', paddingVertical: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    textoFinalizar: { color: 'white', fontSize: 16, fontWeight: 'bold' },
});
