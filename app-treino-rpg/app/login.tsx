import { Color, router } from "expo-router";
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";

import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../src/config/firebase"


export default function Login() {
    const [email, setEmail] = useState('')
    const [senha, setSenha] = useState('')
    const [modoCadastro, setModoCadastro] = useState(false)
    
    async function LoginCadastro(){
        try {
            if (modoCadastro === true){
                await createUserWithEmailAndPassword(auth, email, senha)
                router.replace('/onboarding')
            }else{
                await signInWithEmailAndPassword(auth, email, senha)
                router.replace('/(tabs)')
            }
        } catch (error: any) {
             Alert.alert('erro', error.message)
        }
    }
    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <Text style={styles.titulo}>
                    Treino Quest
                </Text>

                <TextInput
                
                    style={styles.input}
                    placeholder="Digite seu email"
                    placeholderTextColor={'white'}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"

                />
                <TextInput
                    style={styles.input}
                    placeholder="Digite sua senha"
                    secureTextEntry
                    placeholderTextColor={'white'}
                    value={senha}
                    onChangeText={setSenha}

                />

                <TouchableOpacity style={styles.button} onPress={LoginCadastro}>
                    <Text style={{ color: 'white', fontSize:16 }}>
                        {modoCadastro ? 'Cadastrar': 'Login'}
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.buttonC} onPress={() => setModoCadastro(!modoCadastro)}>
                    <Text style={{ color: 'white', fontSize:16 }}>
                        {modoCadastro ? 'Já tem conta? Faça Login' : 'Não tem conta? Cadastre-se'}
                    </Text>
                </TouchableOpacity>
            </View>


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
        alignItems: 'center',
    },
    titulo: {
        color: 'white',
        fontSize: 36,
        fontWeight: 'bold',
        marginBottom: 32,


    },
    input: {
        width: '85%',
        marginBottom: 12,
        borderWidth: 2,
        borderColor: '#A1A1AA',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 20,
        color: 'white',
        textAlign: 'center',
        backgroundColor: '#3f3f3f',
        fontSize:16

    },
    button: {
        marginTop: 32,
        alignItems: 'center',
        backgroundColor: '#7d00f1d8',
        padding: 20,
        borderWidth: 2,
        borderRadius: 12,
        borderColor: '#A1A1AA',
        paddingHorizontal: 12,
        width: '65%'
        
    },
    buttonC: {
        marginTop: 32,
        alignItems: 'center',
        backgroundColor: '#3f3f3f',
        padding: 20,
        borderWidth: 2,
        borderRadius: 12,
        borderColor: '#A1A1AA',
        paddingHorizontal: 12,
        width: '65%'
        
    }
});
