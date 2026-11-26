import { Color } from "expo-router";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Login() {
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

                />
                <TextInput
                    style={styles.input}
                    placeholder="Digite sua senha"
                    secureTextEntry
                    placeholderTextColor={'white'}
                />

                <TouchableOpacity style={styles.button}>
                    <Text style={{ color: 'white', fontSize:16 }}>
                        Entrar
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
        
    }
});
