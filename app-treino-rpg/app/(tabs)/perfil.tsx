import { router, useFocusEffect } from "expo-router";
import { signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../../src/config/firebase";

export default function Perfil() {
    const [jogador, setJogador] = useState<any>(null);

    useFocusEffect(
        useCallback(() => {
            async function buscarJogador() {
                const uid = auth.currentUser?.uid;
                if (!uid) {
                    Alert.alert("Faça login");
                    router.replace("/login");
                    return;
                }

                try {
                    const docSnap = await getDoc(doc(db, "usuarios", uid));
                    if (docSnap.exists()) {
                        setJogador(docSnap.data());
                    } else {
                        router.replace("/onboarding");
                    }
                } catch (error: any) {
                    Alert.alert("Usuário não encontrado", error.message);
                }
            }

            buscarJogador();
        }, [])
    );

    if (!jogador) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator color="#7d00f1" size="large" />
            </View>
        );
    }

    const titulo = ['Iniciante', 'Aprendiz', 'Guerreiro do Ferro', 'Veterano', 'Gladiador', 'Campeão', 'Titã', 'Lenda Suprema'];

    function CalcularTitulo() {
        const indice = Math.floor((jogador?.nivel || 1) / 5);
        const indiceSeguro = Math.min(indice, titulo.length - 1);
        return titulo[indiceSeguro];
    }

    async function Sair() {
        try {
            await signOut(auth);
            router.replace('/login');
        } catch (error) {
            console.error('Erro ao sair:', error);
        }
    }

    const porcentagemXp = Math.min(((jogador?.xpAtual || 0) / (jogador.xpProximoNivel || 100)) * 100, 100);
    const inicialNome = jogador.nome ? jogador.nome.charAt(0).toUpperCase() : 'P';

    return (
        <SafeAreaView style={styles.container}>
            
            <View>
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

                
                <View style={styles.rowStats}>
                    <View style={styles.statBox}>
                        <Text style={styles.statValor}>{jogador.diasPorSemana || 0}x</Text>
                        <Text style={styles.statLabel}>Treinos / Semana</Text>
                    </View>

                    <View style={styles.statBox}>
                        <Text style={styles.statValor}>{jogador.nivel || 1}</Text>
                        <Text style={styles.statLabel}>Nível Atual</Text>
                    </View>
                </View>
            </View>

            
            <View style={styles.areaBotoes}>
                <TouchableOpacity
                    style={styles.bMudarTreino}
                    onPress={() => router.push('/onboarding')}
                >
                    <Text style={styles.textoBotaoPrimario}>Alterar Divisão de Treinos</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.bSair} onPress={Sair}>
                    <Text style={styles.textoBotaoSair}>Sair da Conta</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    loadingContainer: {
        backgroundColor: '#121214',
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    container: {
        flex: 1,
        backgroundColor: "#121214",
        paddingHorizontal: 20,
        paddingVertical: 16,
        justifyContent: 'space-between',
    },
    headerTitulo: {
        color: '#FFF',
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        marginTop: 8,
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
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#7d00f133',
        borderWidth: 2,
        borderColor: '#7d00f1',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarTexto: {
        color: '#FFF',
        fontSize: 24,
        fontWeight: 'bold',
    },
    infoJogador: {
        flex: 1,
        gap: 6,
    },
    nomeJogador: {
        color: '#FFF',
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
        marginTop: 22,
        paddingTop: 18,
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
        height: 12,
        borderRadius: 6,
        overflow: 'hidden',
    },
    expProgress: {
        backgroundColor: '#7d00f1',
        height: '100%',
        borderRadius: 6,
    },
    textoFaltam: {
        color: '#71717A',
        fontSize: 12,
        marginTop: 8,
        textAlign: 'right',
    },
    rowStats: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 14,
    },
    statBox: {
        flex: 1,
        backgroundColor: '#202024',
        borderWidth: 1,
        borderColor: '#323238',
        borderRadius: 14,
        padding: 16,
        alignItems: 'center',
    },
    statValor: {
        color: '#FFF',
        fontSize: 22,
        fontWeight: 'bold',
    },
    statLabel: {
        color: '#A1A1AA',
        fontSize: 12,
        marginTop: 4,
    },
    areaBotoes: {
        gap: 12,
        marginBottom: 8,
    },
    bMudarTreino: {
        backgroundColor: '#7d00f1',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    textoBotaoPrimario: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    bSair: {
        backgroundColor: '#ef44441A',
        borderWidth: 1,
        borderColor: '#ef444466',
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    textoBotaoSair: {
        color: '#F87171',
        fontSize: 15,
        fontWeight: '600',
    },
});
