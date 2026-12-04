import { router } from "expo-router";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { useState } from "react";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth } from "../src/config/firebase";

export default function Login() {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [modoCadastro, setModoCadastro] = useState(false);
    const [carregando, setCarregando] = useState(false);

    async function LoginCadastro() {
        if (!email.trim() || !senha.trim()) {
            Alert.alert('Atenção', 'Preencha seu e-mail e senha.');
            return;
        }

        setCarregando(true);
        try {
            if (modoCadastro) {
                await createUserWithEmailAndPassword(auth, email.trim(), senha);
                router.replace('/onboarding');
            } else {
                await signInWithEmailAndPassword(auth, email.trim(), senha);
                router.replace('/(tabs)');
            }
        } catch (error: any) {
            Alert.alert('Erro', error.message);
        } finally {
            setCarregando(false);
        }
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <View style={styles.headerBox}>
                    <View style={styles.badgeLogo}>
                        <Text style={styles.badgeLogoTexto}>RPG FITNESS</Text>
                    </View>
                    <Text style={styles.titulo}>Treino Quest</Text>
                    <Text style={styles.subtitulo}>
                        {modoCadastro
                            ? 'Crie seu personagem e comece sua jornada'
                            : 'Entre para continuar sua evolução'}
                    </Text>
                </View>

                <View style={styles.formBox}>
                    <Text style={styles.labelInput}>E-MAIL</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="seu@email.com"
                        placeholderTextColor={'#71717A'}
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <Text style={styles.labelInput}>SENHA</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="••••••••"
                        secureTextEntry
                        placeholderTextColor={'#71717A'}
                        value={senha}
                        onChangeText={setSenha}
                    />

                    <TouchableOpacity
                        style={[styles.button, carregando && styles.buttonDisabled]}
                        onPress={LoginCadastro}
                        disabled={carregando}
                    >
                        {carregando ? (
                            <ActivityIndicator color="#FFF" />
                        ) : (
                            <Text style={styles.textoBotaoPrimario}>
                                {modoCadastro ? 'Criar Conta' : 'Entrar'}
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    style={styles.buttonC}
                    onPress={() => setModoCadastro(!modoCadastro)}
                    disabled={carregando}
                >
                    <Text style={styles.textoBotaoSecundario}>
                        {modoCadastro ? 'Já tem uma conta? ' : 'Não tem uma conta? '}
                        <Text style={styles.textoDestaque}>
                            {modoCadastro ? 'Faça Login' : 'Cadastre-se'}
                        </Text>
                    </Text>
                </TouchableOpacity>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#121214',
    },
    container: {
        flex: 1,
        backgroundColor: '#121214',
        justifyContent: 'center',
        paddingHorizontal: 24,
    },
    headerBox: {
        alignItems: 'center',
        marginBottom: 32,
    },
    badgeLogo: {
        backgroundColor: '#7d00f126',
        borderWidth: 1,
        borderColor: '#7d00f1',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 8,
        marginBottom: 12,
    },
    badgeLogoTexto: {
        color: '#D8B4FE',
        fontSize: 11,
        fontWeight: 'bold',
        letterSpacing: 1.5,
    },
    titulo: {
        color: '#FFFFFF',
        fontSize: 34,
        fontWeight: 'bold',
        marginBottom: 6,
    },
    subtitulo: {
        color: '#A1A1AA',
        fontSize: 14,
        textAlign: 'center',
    },
    formBox: {
        backgroundColor: '#202024',
        borderWidth: 1,
        borderColor: '#323238',
        borderRadius: 16,
        padding: 20,
    },
    labelInput: {
        color: '#A1A1AA',
        fontSize: 11,
        fontWeight: 'bold',
        letterSpacing: 1,
        marginBottom: 8,
    },
    input: {
        width: '100%',
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#323238',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        color: '#FFFFFF',
        backgroundColor: '#121214',
        fontSize: 15,
    },
    button: {
        marginTop: 8,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#7d00f1',
        paddingVertical: 16,
        borderRadius: 12,
        width: '100%',
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    textoBotaoPrimario: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    buttonC: {
        marginTop: 24,
        alignItems: 'center',
        paddingVertical: 12,
    },
    textoBotaoSecundario: {
        color: '#A1A1AA',
        fontSize: 14,
    },
    textoDestaque: {
        color: '#C084FC',
        fontWeight: 'bold',
    },
});
