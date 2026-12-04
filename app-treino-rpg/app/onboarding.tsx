import { Stack, useRouter } from "expo-router";
import { collection, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import { Alert, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../src/config/firebase";

const regrasDivisao: Record<number, { titulo: string; grupos: string[]; offset?: number }[]> = {
    2: [
        {
            titulo: 'Treino A - Full Body (Empurrar & Quadríceps)',
            grupos: ['peito', 'ombros', 'triceps', 'quadriceps'],
        },
        {
            titulo: 'Treino B - Full Body (Puxar & Posteriores)',
            grupos: ['costas', 'biceps', 'posteriores', 'gluteos', 'panturrilha', 'core'],
        },
    ],
    3: [
        {
            titulo: 'Treino A - Push (Empurrar)',
            grupos: ['peito', 'ombros', 'triceps'],
        },
        {
            titulo: 'Treino B - Pull (Puxar)',
            grupos: ['costas', 'biceps'],
        },
        {
            titulo: 'Treino C - Legs (Pernas & Core)',
            grupos: ['quadriceps', 'posteriores', 'gluteos', 'panturrilha', 'core'],
        },
    ],
    4: [
        {
            titulo: 'Treino A - Upper 1 (Superiores)',
            grupos: ['peito', 'costas', 'ombros', 'biceps', 'triceps'],
            offset: 0,
        },
        {
            titulo: 'Treino B - Lower 1 (Inferiores & Core)',
            grupos: ['quadriceps', 'posteriores', 'gluteos', 'panturrilha', 'core'],
            offset: 0,
        },
        {
            titulo: 'Treino C - Upper 2 (Superiores)',
            grupos: ['peito', 'costas', 'ombros', 'biceps', 'triceps'],
            offset: 3,
        },
        {
            titulo: 'Treino D - Lower 2 (Inferiores & Core)',
            grupos: ['quadriceps', 'posteriores', 'gluteos', 'panturrilha', 'core'],
            offset: 3,
        },
    ],
    5: [
        {
            titulo: 'Treino A - Upper (Superiores)',
            grupos: ['peito', 'costas', 'ombros', 'biceps', 'triceps'],
        },
        {
            titulo: 'Treino B - Lower (Inferiores)',
            grupos: ['quadriceps', 'posteriores', 'gluteos', 'panturrilha'],
        },
        {
            titulo: 'Treino C - Push (Empurrar)',
            grupos: ['peito', 'ombros', 'triceps'],
        },
        {
            titulo: 'Treino D - Pull (Puxar)',
            grupos: ['costas', 'biceps'],
        },
        {
            titulo: 'Treino E - Legs & Core',
            grupos: ['quadriceps', 'posteriores', 'gluteos', 'core'],
        },
    ],
    6: [
        {
            titulo: 'Treino A - Push 1 (Empurrar)',
            grupos: ['peito', 'ombros', 'triceps'],
            offset: 0,
        },
        {
            titulo: 'Treino B - Pull 1 (Puxar)',
            grupos: ['costas', 'biceps'],
            offset: 0,
        },
        {
            titulo: 'Treino C - Legs 1 (Pernas & Core)',
            grupos: ['quadriceps', 'posteriores', 'gluteos', 'panturrilha', 'core'],
            offset: 0,
        },
        {
            titulo: 'Treino D - Push 2 (Empurrar)',
            grupos: ['peito', 'ombros', 'triceps'],
            offset: 3,
        },
        {
            titulo: 'Treino E - Pull 2 (Puxar)',
            grupos: ['costas', 'biceps'],
            offset: 3,
        },
        {
            titulo: 'Treino F - Legs 2 (Pernas & Core)',
            grupos: ['quadriceps', 'posteriores', 'gluteos', 'panturrilha', 'core'],
            offset: 3,
        },
    ],
};

function embaralhar<T>(lista: T[]): T[] {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
}

export default function Onboarding() {
    const router = useRouter();
    const [nome, setNome] = useState('');
    const [nomeAntigo, setNomeAntigo] = useState('');
    const [jaTemCadastro, setJaTemCadastro] = useState(false);

    const [dias, setDias] = useState(3);
    const opcoesDias = [2, 3, 4, 5, 6]; 
    const [incluirCalistenia, setIncluirCalistenia] = useState(true);
    const toggleSwitch = () => setIncluirCalistenia(previousState => !previousState);

    useEffect(() => {
        async function verificarPerfil() {
            const uid = auth.currentUser?.uid;
            if (!uid) return;

            const docAtual = await getDoc(doc(db, 'usuarios', uid));
            if (docAtual.exists()) {
                const dados = docAtual.data();
                setJaTemCadastro(true);
                setNomeAntigo(dados.nome || '');
                if (dados.diasPorSemana) {
                    setDias(dados.diasPorSemana);
                }
            }
        }
        verificarPerfil();
    }, []);

    async function GerarSalvar() {
        try {
            if (!jaTemCadastro && !nome.trim()) {
                Alert.alert('Atenção', 'Digite um nome para seu personagem');
                return;
            }

            const exerciciosRef = collection(db, 'exercicios');
            const consulta = incluirCalistenia === false
                ? query(exerciciosRef, where('modalidade', '==', 'musculacao'))
                : exerciciosRef;

            const snapshot = await getDocs(consulta);

            const exerciciosDisponiveis = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            }));

            const divisaoEscolhida = regrasDivisao[dias];

            const treinosGerados = divisaoEscolhida.map((dia) => {
                const filtrados = exerciciosDisponiveis.filter((ex: any) =>
                    dia.grupos.includes(ex.grupoPrincipal)
                );

                const exerciciosDoDia = embaralhar(filtrados)
                    .slice(0, 6)
                    .map((ex: any) => ({
                        id: ex.id,
                        nome: ex.nome,
                        seriesPlanejadas: 3,
                        xpBase: ex.xpBase,
                        bonusDificil: ex.bonusDificil || 0,
                        distribuicao: ex.distribuicao,
                    }));

                return { titulo: dia.titulo, exercicios: exerciciosDoDia };
            });

            const uid = auth.currentUser?.uid;
            if (!uid) {
                Alert.alert('Erro', 'Sessão expirou, faça login novamente');
                return;
            }

            const nomeFinal = nome.trim() ? nome.trim() : nomeAntigo;

            const usuarioRef = doc(db, 'usuarios', uid);
            const docAtual = await getDoc(usuarioRef);

            if (docAtual.exists()) {
                await updateDoc(usuarioRef, {
                    nome: nomeFinal,
                    diasPorSemana: dias,
                    treinos: treinosGerados,
                });
            } else {
                await setDoc(doc(db, 'usuarios', uid), {
                    nome: nomeFinal,
                    nivel: 1,
                    xpAtual: 0,
                    xpProximoNivel: 100,
                    diasPorSemana: dias,
                    atributos: {
                        peito: 0,
                        costas: 0,
                        quadriceps: 0,
                        posteriores: 0,
                        gluteos: 0,
                        panturrilha: 0,
                        ombros: 0,
                        biceps: 0,
                        triceps: 0,
                        core: 0,
                    },
                    treinos: treinosGerados,
                });
            }

            router.replace('/(tabs)');
        } catch (error: any) {
            Alert.alert("Erro ao buscar exercícios:", error.message);
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen
                options={{
                    headerShown: jaTemCadastro,
                    title: 'Alterar Divisão',
                    headerStyle: { backgroundColor: '#121214' },
                    headerTintColor: '#FFF',
                }}
            />

            <Text style={styles.titulo}>Treino Quest</Text>

            <TextInput
                style={styles.input}
                placeholder={
                    jaTemCadastro
                        ? `Alterar nome do personagem? (Atual: ${nomeAntigo})`
                        : "Qual o nome do seu Personagem?"
                }
                value={nome}
                onChangeText={setNome}
                placeholderTextColor={'#A1A1AA'}
            />

            <Text style={styles.tituloh2}>Quantos Dias na semana você pode treinar?</Text>

            <View style={styles.rowDias}>
                {opcoesDias.map((item) => {
                    const estaSelecionado = dias === item;
                    return (
                        <TouchableOpacity
                            key={item}
                            onPress={() => setDias(item)}
                            style={[
                                styles.cardsDias,
                                estaSelecionado && styles.cardSelecionado,
                            ]}
                        >
                            <Text style={styles.textoCard}>{item}</Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            <View style={styles.rowSwitch}>
    <Text style={styles.textoSwitch}>Incluir Calistenia?</Text>
    <Switch
        trackColor={{ false: '#3F3F46', true: '#7d00f1' }}
        thumbColor={incluirCalistenia ? '#FFF' : '#A1A1AA'}
        onValueChange={toggleSwitch}
        value={incluirCalistenia}
    />
</View>

<View>
    <TouchableOpacity style={styles.Pbutton} onPress={GerarSalvar}>
        <Text style={styles.Tbutton}>
            {jaTemCadastro ? 'Salvar Alterações' : 'Gerar Treino & Começar'}
        </Text>
    </TouchableOpacity>
</View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#121214',
        paddingHorizontal: 20,
        justifyContent: 'center',
    },
    titulo: {
        color: '#FFFFFF',
        fontSize: 32,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 28,
        letterSpacing: 0.5,
    },
    input: {
        backgroundColor: '#202024',
        borderWidth: 1.5,
        borderColor: '#7d00f1',
        borderRadius: 12,
        textAlign: 'center',
        paddingVertical: 16,
        paddingHorizontal: 16,
        color: '#FFFFFF',
        fontSize: 16,
    },
    tituloh2: {
        color: '#E4E4E7',
        marginTop: 28,
        marginBottom: 14,
        fontSize: 16,
        fontWeight: '600',
    },
    rowDias: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 10,
    },
    cardsDias: {
        flex: 1,
        paddingVertical: 16,
        borderWidth: 1,
        borderRadius: 12,
        borderColor: '#323238',
        backgroundColor: '#202024',
        alignItems: 'center',
        justifyContent: 'center',
    },
    cardSelecionado: {
        borderWidth: 1.5,
        borderColor: '#7d00f1',
        backgroundColor: '#7d00f126',
    },
    textoCard: {
        color: '#FFFFFF',
        fontSize: 17,
        fontWeight: 'bold',
    },
    rowSwitch: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#202024',
        borderWidth: 1,
        borderColor: '#323238',
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 18,
        marginTop: 24,
        width: '100%',
    },
    textoSwitch: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    Pbutton: {
        backgroundColor: '#7d00f1',
        marginTop: 28,
        paddingVertical: 18,
        paddingHorizontal: 16,
        borderRadius: 12,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'center',
    },
    Tbutton: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
