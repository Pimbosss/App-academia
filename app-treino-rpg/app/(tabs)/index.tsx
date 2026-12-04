import { router, useFocusEffect } from "expo-router";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import React, { useCallback, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../../src/config/firebase";

export default function App() {
    const [jogador, setJogador] = useState<any>(null);

    useFocusEffect(
        useCallback(() => {
            const unsubscribe = onAuthStateChanged(auth, async (usuario) => {
                if (!usuario) {
                    router.replace('/login');
                    return;
                }

                try {
                    const docSnap = await getDoc(doc(db, 'usuarios', usuario.uid));
                    if (docSnap.exists()) {
                        setJogador(docSnap.data());
                    } else {
                        router.replace('/onboarding');
                    }
                } catch (error: any) {
                    Alert.alert('Erro ao carregar perfil', error.message);
                }
            });

            return () => unsubscribe();
        }, [])
    );

    if (!jogador) {
        return (
            <View style={{ backgroundColor: '#121214', flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator color="#7d00f1" size="large" />
            </View>
        );
    }

    const porcentagemXp = Math.min(((jogador.xpAtual || 0) / (jogador.xpProximoNivel || 100)) * 100, 100);
    const titulo = ['Iniciante', 'Aprendiz', 'Guerreiro do Ferro', 'Veterano', 'Gladiador', 'Campeão', 'Titã', 'Lenda Suprema'];

    function CalcularTitulo() {
        const indice = Math.floor((jogador.nivel || 1) / 5);
        const indiceSeguro = Math.min(indice, titulo.length - 1);
        return titulo[indiceSeguro];
    }

    const inicialNome = jogador.nome ? jogador.nome.charAt(0).toUpperCase() : 'P';

    return (
        <SafeAreaView style={styles.container}>
            <FlatList
                data={jogador.treinos}
                keyExtractor={(_, index) => String(index)}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 24, gap: 12 }}
                ListHeaderComponent={
                    <View style={{ marginBottom: 12 }}>
                        <Text style={styles.headerTitulo}>Ficha do Jogador</Text>

                        <View style={styles.cardPerfil}>
                            <View style={styles.rowTopoPerfil}>
                                <View style={styles.avatar}>
                                    <Text style={styles.avatarTexto}>{inicialNome}</Text>
                                </View>

                                <View style={styles.infoJogador}>
                                    <Text style={styles.nomeJogador}>{jogador.nome}</Text>
                                    <View style={styles.badgeTitulo}>
                                        <Text style={styles.textoBadge}>
                                            Nível {jogador.nivel} • {CalcularTitulo()}
                                        </Text>
                                    </View>
                                </View>
                            </View>

                            <View style={styles.secaoXp}>
                                <View style={styles.rowLabelsXp}>
                                    <Text style={styles.labelXp}>EXPERIÊNCIA</Text>
                                    <Text style={styles.textoXp}>
                                        {jogador.xpAtual || 0} / {jogador.xpProximoNivel || 100} XP
                                    </Text>
                                </View>

                                <View style={styles.expCard}>
                                    <View style={[styles.expProgress, { width: `${porcentagemXp}%` }]} />
                                </View>

                                <Text style={styles.textoFaltam}>
                                    Faltam {(jogador.xpProximoNivel || 100) - (jogador.xpAtual || 0)} XP para o próximo nível
                                </Text>
                            </View>
                        </View>

                        <Text style={styles.subtituloSecao}>Seus Treinos</Text>
                    </View>
                }
                renderItem={({ item, index }) => (
                    <TouchableOpacity
                        style={styles.cardTreino}
                        onPress={() =>
                            router.push({
                                pathname: '/treino_ativo',
                                params: { treinoIndex: index },
                            })
                        }
                    >
                        <View style={{ flex: 1, paddingRight: 10 }}>
                            <Text style={styles.tituloTreino}>
                                {item.titulo}
                            </Text>
                            <Text style={styles.subtituloTreino}>
                                {item.exercicios?.length || 0} exercícios
                            </Text>
                        </View>

                        <Text style={styles.setaTreino}>Iniciar →</Text>
                    </TouchableOpacity>
                )}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
  backgroundColor: '#121214',
  paddingHorizontal: 20,
  paddingTop: Platform.OS === 'web' ? 48 : 16,
    },
    headerTitulo: {
        color: '#FFFFFF',
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 16,
        marginTop: 12,
        letterSpacing: 0.3,
    },
    subtituloSecao: {
        color: '#E4E4E7',
        fontSize: 17,
        fontWeight: 'bold',
        marginTop: 26,
        marginBottom: 4,
    },
    cardPerfil: {
        backgroundColor: '#202024',
        borderWidth: 1,
        borderColor: '#323238',
        borderRadius: 16,
        padding: 20,
    },
    rowTopoPerfil: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    avatar: {
        width: 58,
        height: 58,
        borderRadius: 29,
        backgroundColor: '#7d00f126',
        borderWidth: 1.5,
        borderColor: '#7d00f1',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarTexto: {
        color: '#FFFFFF',
        fontSize: 24,
        fontWeight: 'bold',
    },
    infoJogador: {
        flex: 1,
        gap: 6,
    },
    nomeJogador: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: 'bold',
    },
    badgeTitulo: {
        backgroundColor: '#7d00f126',
        borderWidth: 1,
        borderColor: '#7d00f1',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    textoBadge: {
        color: '#D8B4FE',
        fontSize: 12,
        fontWeight: '600',
    },
    secaoXp: {
        marginTop: 20,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#29292E',
    },
    rowLabelsXp: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    labelXp: {
        color: '#A1A1AA',
        fontSize: 11,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    textoXp: {
        color: '#E4E4E7',
        fontSize: 12,
        fontWeight: '600',
    },
    expCard: {
        backgroundColor: '#121214',
        height: 10,
        borderRadius: 5,
        overflow: 'hidden',
    },
    expProgress: {
        backgroundColor: '#7d00f1',
        height: '100%',
        borderRadius: 5,
    },
    textoFaltam: {
        color: '#71717A',
        fontSize: 12,
        marginTop: 8,
        textAlign: 'right',
    },
    cardTreino: {
        backgroundColor: '#202024',
        borderWidth: 1,
        borderColor: '#323238',
        borderLeftWidth: 4,
        borderLeftColor: '#7d00f1',
        borderRadius: 14,
        padding: 18,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    tituloTreino: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    subtituloTreino: {
        color: '#A1A1AA',
        fontSize: 13,
    },
    setaTreino: {
        color: '#D8B4FE',
        fontSize: 13,
        fontWeight: 'bold',
        backgroundColor: '#7d00f126',
        borderWidth: 1,
        borderColor: '#7d00f1',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        overflow: 'hidden',
    },
});
