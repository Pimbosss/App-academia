import { router } from "expo-router";
import { View, Text, SafeAreaView, StyleSheet, Pressable } from "react-native";

export default function App(){
    return(
        <SafeAreaView style = {styles.container}>
        <View style = {styles.header}>
           <Text>
                 <Pressable onPress={() => router.replace('/login')}>
        <Text>Sair / Ir para Login </Text>
      </Pressable>
           </Text>
        </View>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container:{

    },
    header:{

    }
})
