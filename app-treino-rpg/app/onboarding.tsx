import { collection, doc, getDocs, query, setDoc, where } from "firebase/firestore";
import { useState } from "react";
import { Alert, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../src/config/firebase";
import { router, useRouter } from "expo-router";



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
            offset: 3, // Pula os 3 primeiros exercícios para variar o treino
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
    const router = useRouter()
    const [nome, setNome] = useState('');
    const [dias, setDias] = useState(3);
    const opcoesDias = [2, 3, 4, 5, 6];
    const [incluirCalistenia, setIncluirCalistenia] = useState(true);
    const toggleSwitch = () => setIncluirCalistenia(previousState => !previousState);


    async function GerarSalvar() {

        try {
            if (!nome.trim()) {
                Alert.alert('digite um nome para seu personagem')
                return
            }
            const exerciciosRef = collection(db, 'exercicios')
            const consulta = incluirCalistenia === false
                ? query(exerciciosRef, where('modalidade', '==', 'musculacao'))
                : exerciciosRef;

            const snapshot = await getDocs(consulta);

            const exerciciosDisponiveis = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            }));




            const divisaoEscolhida = regrasDivisao[dias]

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
                        bonusDificil: ex.bonusDificil,
                        distribuicao: ex.distribuicao,
                    }));

                return { titulo: dia.titulo, exercicios: exerciciosDoDia };
            });

            const uid = auth.currentUser?.uid
            if (!uid) {
                Alert.alert('sessão expirou faça login novamente')
                return
            }

            await setDoc(doc(db, 'usuarios', uid), {
                nome: nome,
                nivel: 1,
                xpAtual: 0,
                xpProximoNivel: 100,
                diasPorSemana: dias,
                atributos: { peito: 0, costas: 0, quadriceps: 0, posteriores: 0, gluteos: 0, panturrilha: 0, ombros: 0, biceps: 0, triceps: 0, core: 0 },
                treinos: treinosGerados
            });

            router.replace('/(tabs)')







        } catch (error: any) {
            Alert.alert("Erro ao buscar exercícios:", error.message);
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.titulo}>Treino Quest</Text>

            <TextInput
                style={styles.input}
                placeholder="Qual o nome do seu Personagem?"
                value={nome}
                onChangeText={setNome}
                placeholderTextColor={'#A1A1AA'}
            />

            <Text style={styles.tituloh2}>Quantos Dias na semana você pode treinar?</Text>

            <View style={styles.rowDias}>
                {opcoesDias.map((item: any) => {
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
                    trackColor={{ false: '#3f3f46', true: '#7d00f1' }}
                    thumbColor={incluirCalistenia ? '#ffffff' : '#A1A1AA'}
                    onValueChange={toggleSwitch}
                    value={incluirCalistenia}
                />
            </View>

            <View >
                <TouchableOpacity style={styles.Pbutton}
                    onPress={GerarSalvar}
                >
                    <Text style={styles.Tbutton}>
                        Gerar Treino & Começar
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
        color: 'white',
        fontSize: 36,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 32,
    },
    input: {
        backgroundColor: '#27272A',
        borderWidth: 2,
        borderColor: '#7d00f1',
        borderRadius: 12,
        textAlign: 'center',
        padding: 16,
        color: 'white',
        fontSize: 16,
    },
    tituloh2: {
        color: 'white',
        marginTop: 28,
        marginBottom: 14,
        fontSize: 18,
        fontWeight: '600',
    },
    rowDias: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 8,
    },
    cardsDias: {
        flex: 1,
        paddingVertical: 16,
        borderWidth: 2,
        borderRadius: 12,
        borderColor: '#A1A1AA',
        backgroundColor: '#27272A',
        alignItems: 'center',
        justifyContent: 'center',
    },
    cardSelecionado: {
        borderColor: '#7d00f1',
        backgroundColor: '#7d00f133',
    },
    textoCard: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
    rowSwitch: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginTop: 28,
        alignSelf: 'center'
    },
    textoSwitch: {
        color: 'white',
        fontSize: 18,
        fontWeight: '600',

    },
    Pbutton: {

        backgroundColor: '#7d00f133',
        marginTop: 28,
        padding: 20,
        borderWidth: 2,
        borderRadius: 12,
        borderColor: '#A1A1AA',
        paddingHorizontal: 12,
        width: '65%',
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'center'
    },
    Tbutton: {
        color: 'white',
        fontSize: 16
    }



});
