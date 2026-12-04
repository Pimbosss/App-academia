import { useFocusEffect, router } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../../src/config/firebase";
import { doc, getDoc } from "firebase/firestore";

const MUSCULOS = [
  { chave: "peito", nome: "Peito", grupo: "SUPERIOR" },
  { chave: "costas", nome: "Costas", grupo: "SUPERIOR" },
  { chave: "ombros", nome: "Ombros", grupo: "SUPERIOR" },
  { chave: "biceps", nome: "Bíceps", grupo: "SUPERIOR" },
  { chave: "triceps", nome: "Tríceps", grupo: "SUPERIOR" },
  { chave: "core", nome: "Core / Abdômen", grupo: "CORE" },
  { chave: "quadriceps", nome: "Quadríceps", grupo: "INFERIOR" },
  { chave: "posteriores", nome: "Posteriores", grupo: "INFERIOR" },
  { chave: "gluteos", nome: "Glúteos", grupo: "INFERIOR" },
  { chave: "panturrilha", nome: "Panturrilha", grupo: "INFERIOR" },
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

  if (!jogador) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color="#7d00f1" size="large" />
      </View>
    );
  }

  const musculoMaisForte = MUSCULOS.reduce((melhor, atual) => {
    const xpAtual = jogador?.atributos?.[atual.chave] ?? 0;
    const xpMelhor = jogador?.atributos?.[melhor.chave] ?? 0;
    return xpAtual > xpMelhor ? atual : melhor;
  }, MUSCULOS[0]);

  const maiorXp = jogador?.atributos?.[musculoMaisForte.chave] ?? 0;
  const infoMaisForte = calcularNivelMusculo(maiorXp);

  const poderTotal = MUSCULOS.reduce((soma, m) => {
    const xp = jogador?.atributos?.[m.chave] ?? 0;
    return soma + calcularNivelMusculo(xp).nivel;
  }, 0);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.lista}
      >
        <Text style={styles.titulo}>Atributos Musculares</Text>

        <View style={styles.resumoRow}>
          <View style={styles.resumoCard}>
            <Text style={styles.resumoLabel}>PODER MUSCULAR</Text>
            <Text style={styles.resumoValor}>Nv. {poderTotal}</Text>
            <Text style={styles.resumoSub}>Soma dos atributos</Text>
          </View>

          <View style={[styles.resumoCard, styles.resumoDestaque]}>
            <Text style={styles.resumoLabelRoxo}>★ PONTO FORTE</Text>
            <Text style={styles.resumoValor}>
              {maiorXp > 0 ? musculoMaisForte.nome : "Nenhum"}
            </Text>
            <Text style={styles.resumoSub}>
              {maiorXp > 0 ? `Nível ${infoMaisForte.nivel} (${maiorXp} XP)` : "Treine para evoluir"}
            </Text>
          </View>
        </View>

        {MUSCULOS.map((musculo) => {
          const xpBruto = jogador?.atributos?.[musculo.chave] ?? 0;
          const { nivel, xpAtual, meta } = calcularNivelMusculo(xpBruto);
          const porcentagem = Math.min((xpAtual / meta) * 100, 100);
          const faltaParaUpar = meta - xpAtual;
          const ehPrincipal = maiorXp > 0 && musculo.chave === musculoMaisForte.chave;

          return (
            <View
              key={musculo.chave}
              style={[styles.card, ehPrincipal && styles.cardPrincipal]}
            >
              <View style={styles.cardHeader}>
                <View style={styles.tituloGrupoRow}>
                  <Text style={styles.nomeMusculo}>{musculo.nome}</Text>
                  <View style={styles.tagGrupo}>
                    <Text style={styles.textoTagGrupo}>{musculo.grupo}</Text>
                  </View>
                </View>

                <View style={styles.badgeNivel}>
                  <Text style={styles.nivelTexto}>Nível {nivel}</Text>
                </View>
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
  loadingContainer: {
    flex: 1,
    backgroundColor: "#121214",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    flex: 1,
  backgroundColor: '#121214',
  paddingHorizontal: 20,
  paddingTop: Platform.OS === 'web' ? 48 : 16,
  },
  titulo: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 12,
    marginBottom: 16,
  },
  resumoRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 8,
  },
  resumoCard: {
    flex: 1,
    backgroundColor: "#202024",
    borderWidth: 1,
    borderColor: "#323238",
    borderRadius: 14,
    padding: 14,
  },
  resumoDestaque: {
    borderColor: "#7d00f188",
    backgroundColor: "#7d00f114",
  },
  resumoLabel: {
    color: "#A1A1AA",
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 1,
    marginBottom: 4,
  },
  resumoLabelRoxo: {
    color: "#C084FC",
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 1,
    marginBottom: 4,
  },
  resumoValor: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  resumoSub: {
    color: "#71717A",
    fontSize: 11,
    marginTop: 2,
  },
  lista: {
    paddingBottom: 28,
    gap: 12,
  },
  card: {
    backgroundColor: "#202024",
    borderWidth: 1,
    borderColor: "#323238",
    padding: 16,
    borderRadius: 14,
  },
  cardPrincipal: {
    borderColor: "#7d00f1",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  tituloGrupoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  nomeMusculo: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  tagGrupo: {
    backgroundColor: "#29292E",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  textoTagGrupo: {
    color: "#71717A",
    fontSize: 9,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  badgeNivel: {
    backgroundColor: "#7d00f126",
    borderWidth: 1,
    borderColor: "#7d00f1",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  nivelTexto: {
    color: "#D8B4FE",
    fontSize: 13,
    fontWeight: "bold",
  },
  barraFundo: {
    height: 10,
    backgroundColor: "#121214",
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
    fontWeight: "500",
  },
  xpRestante: {
    color: "#71717A",
    fontSize: 12,
  },
});
