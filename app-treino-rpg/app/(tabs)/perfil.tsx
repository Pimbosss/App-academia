import { router } from "expo-router";
import { View, Text, Pressable, SafeAreaView } from "react-native";

export default function Perfil(){
    return(
        <SafeAreaView>
            <View>
            <Text>
                             <Pressable onPress={() => router.replace('/login')}>
                    <Text>Sair / Ir para Login </Text>
                  </Pressable>
                  <Pressable onPress={() => router.replace('/(tabs)/index')}>
                    <Text>Sair / Ir para onborarding</Text>
                  </Pressable>
                       </Text>
        </View>
        </SafeAreaView>
        
    )
}