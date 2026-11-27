import { Redirect, router, useFocusEffect } from "expo-router";
import React, { use, useCallback, useState } from "react";
import { View, Text, StyleSheet, Pressable, Alert, ActivityIndicator, FlatList, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../../src/config/firebase";
import { doc, getDoc } from "firebase/firestore";


export default function App() {
    
    const [jogador, setJogador] = useState<any>(null)

    


    useFocusEffect(
        useCallback(() => {
            
            async function buscarJogador() {
                const uid = auth.currentUser?.uid
                if(!uid){
                    Alert.alert('faça login')
                    router.replace('/login')
                }else{
                    try {
                        const docSnap = await getDoc(doc(db, 'usuarios', uid))
                        if(docSnap.exists()){
                            setJogador(docSnap.data())
                        }else{
                            router.replace('/onboarding')
                        }
                        

                    } catch (error:any) {
                        Alert.alert('usuario nao encontrado', error.message)
                        
                    }
                }
            }

            
            buscarJogador();
        }, [])
    );
    
    if(!jogador){
        return(
        <View style={{backgroundColor:'#121214', flex: 1, justifyContent: 'center', alignItems: 'center'}}>
            <ActivityIndicator color="#7d00f1" size="large" />
        </View>
    )}

    const porcentagemXp =  Math.min(((jogador.xpAtual || 0) / (jogador.xpProximoNivel || 100)) * 100, 100);
    const titulo = ['Iniciante', 'Aprendiz', 'Guerreiro do Ferro', 'Veterano', 'Gladiador', 'Campeão', 'Titã', 'Lenda Suprema']
    function CalcularTitulo() {
    const indice = Math.floor((jogador.nivel || 1) / 5);
    const indiceSeguro = Math.min(indice, titulo.length - 1);
    return titulo[indiceSeguro];
}
    
    return (
        
        <SafeAreaView style={styles.container}>
            <View style={styles.cardStatus}>
                <Text style={styles.jogadorT} >{jogador.nome} </Text>
                <Text style={styles.jogadorT} >Nivel: {jogador.nivel} - {CalcularTitulo()}</Text>
            </View>

             <View style={styles.expCard}>
                <View style={[styles.expProgress, { width: `${porcentagemXp}%` }]} />
            </View>

            <Text style={styles.textoXp}>
                {jogador.xpAtual || 0} / {jogador.xpProximoNivel || 100} XP • Faltam {(jogador.xpProximoNivel || 100) - (jogador.xpAtual || 0)} XP
            </Text>

            <FlatList
            data = {jogador.treinos}
            keyExtractor={(_, index) => String(index)}
            contentContainerStyle={{ marginTop: 24, gap: 12 }}   
            renderItem={({item, index})=>(
                <TouchableOpacity 
                style={styles.cardTreino}
                onPress={()=>
                    router.replace({
                        pathname : '/treino_ativo',
                        params: { treinoIndex: index },
                    })
                }
                >

                    <View>
                        <Text  style={styles.tituloTreino}>
                            {item.titulo}
                        </Text>
                        <Text  style={styles.subtituloTreino}>
                            {item.exercicios?.length || 0} exercícios
                        </Text>
                    </View>

                    <Text style={styles.setaTreino}>Iniciar →</Text>

                </TouchableOpacity>
            )}
            />

        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#121214',
        paddingHorizontal: 20,
        
        
    },
    cardStatus:{
        backgroundColor:'#27272A',
        borderWidth:1,
        borderColor:'#7d00f1',
        borderRadius:10,
        marginTop:20,
        flexDirection:'row',
        justifyContent: 'space-between',
        alignItems: 'center',

    },
    jogadorT:{
        color:'white',
        padding:10,
        marginLeft:10,
        fontSize:16
    },
    expCard:{
        marginTop:20,
        backgroundColor:'#27272A',
        height:20,
        borderRadius:10,
        overflow: 'hidden',


    },
    expProgress:{
        backgroundColor:'#7d00f1',
        height:'100%',

    },
     textoXp: {
        color: '#A1A1AA',
        fontSize: 12,
        marginTop: 6,
        textAlign: 'right',
    },

    cardTreino:{
    backgroundColor: '#27272A',
    borderWidth: 1,
    borderColor: '#3F3F46',
    borderRadius: 12,
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    },
    tituloTreino: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
},
subtituloTreino: {
    color: '#A1A1AA',
    fontSize: 13,
},
setaTreino: {
    color: '#7d00f1',
    fontWeight: 'bold',
    fontSize: 14,
},
    





})
