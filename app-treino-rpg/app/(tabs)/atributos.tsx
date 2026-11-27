import { useFocusEffect, router } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../../src/config/firebase";
import { doc, getDoc } from "firebase/firestore";

const MUSCULOS = [
  { chave: "peito", nome: "Peito" },
  { chave: "costas", nome: "Costas" },
  { chave: "ombros", nome: "Ombros" },
  { chave: "biceps", nome: "Bíceps" },
  { chave: "triceps", nome: "Tríceps" },
  { chave: "core", nome: "Core / Abdômen" },
  { chave: "quadriceps", nome: "Quadríceps" },
  { chave: "posteriores", nome: "Posteriores" },
  { chave: "gluteos", nome: "Glúteos" },
  { chave: "panturrilha", nome: "Panturrilha" },
];

function calcularNivelMusculo(xpBruto: number) {
  let nivel = 1;
  let meta = 50;
  let xpRestante = xpBruto || 0;

  while (xpRestante >= meta) {
    xpRestante -= meta;
    nivel += 1;
    meta += 15;
  }

  return {
    nivel,
    xpAtual: xpRestante,
    meta,
  };
}

export default function Atributos() {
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

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.titulo}>Atributos Musculares</Text>

      <ScrollView contentContainerStyle={styles.lista}>
  {MUSCULOS.map((musculo) => {
    const xpBruto = jogador?.atributos?.[musculo.chave] ?? 0; // <-- Corrigido para "atributos"
    const { nivel, xpAtual, meta } = calcularNivelMusculo(xpBruto);
    const porcentagem = Math.min((xpAtual / meta) * 100, 100);
    const faltaParaUpar = meta - xpAtual;

    return (
      <View key={musculo.chave} style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.nomeMusculo}>{musculo.nome}</Text>
          <Text style={styles.nivelTexto}>Nível {nivel}</Text>
        </View>

        <View style={styles.barraFundo}>
          <View
            style={[styles.barraPreenchimento, { width: `${porcentagem}%` }]}
          />
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.xpTexto}>
            {xpAtual} / {meta} XP
          </Text>
          <Text style={styles.xpRestante}>
            Faltam {faltaParaUpar} XP
          </Text>
        </View>
      </View>
    );
  })}
</ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#18181B",
    paddingHorizontal: 16,
  },
  titulo: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "bold",
    marginVertical: 16,
  },
  lista: {
    paddingBottom: 24,
    gap: 12,
  },
  card: {
    backgroundColor: "#27272A",
    padding: 16,
    borderRadius: 12,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  nomeMusculo: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  nivelTexto: {
    color: "#7d00f1",
    fontSize: 16,
    fontWeight: "bold",
  },
  barraFundo: {
    height: 10,
    backgroundColor: "#3F3F46",
    borderRadius: 5,
    overflow: "hidden",
    marginBottom: 8,
  },
  barraPreenchimento: {
    height: "100%",
    backgroundColor: "#7d00f1",
    borderRadius: 5,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  xpTexto: {
    color: "#A1A1AA",
    fontSize: 12,
  },
  xpRestante: {
    color: "#D4D4D8",
    fontSize: 12,
    fontWeight: "500",
  },
});