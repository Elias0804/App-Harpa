// =======================
// IMPORTAÇÕES NO TOPO
// =======================
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  useColorScheme,
  TextInput,
  Button,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import books from "../../books.json";

// Tipo para os dados do hino
type Hymn = {
  number: number;
  title: string;
  lyrics: string[];
};

// =======================
// COMPONENTE PRINCIPAL
// =======================
export default function HymnDetail() {
  // Pegamos o número do hino da URL (/hymn/4 → number = "4")
  const { number } = useLocalSearchParams<{ number: string }>();
  const hymnNumber = Number(number);

  // Tema do sistema (claro/escuro)
  const colorScheme = useColorScheme();

  // Encontra o hino original pelo número
  const originalHymn = books.find((h) => h.number === hymnNumber);

  // Verificação: hino não encontrado
  if (!originalHymn) {
    return (
      <View style={styles.center}>
        <Text style={styles.notFound}>Hino não encontrado.</Text>
      </View>
    );
  }

  // =======================
  // ESTADOS
  // =======================
  const [hymn, setHymn] = useState<Hymn>(originalHymn);
  const [newTitle, setNewTitle] = useState(originalHymn.title);

  // =======================
  // CARREGA ALTERAÇÕES SALVAS
  // =======================
  useEffect(() => {
    const loadModifiedHymn = async () => {
      const stored = await AsyncStorage.getItem("modified_hymns");
      const modifiedHymns: Hymn[] = stored ? JSON.parse(stored) : [];
      const modified = modifiedHymns.find((h) => h.number === hymnNumber);
      if (modified) {
        setHymn(modified);
        setNewTitle(modified.title);
      }
    };
    loadModifiedHymn();
  }, []);

  // =======================
  // FUNÇÃO PARA SALVAR ALTERAÇÃO
  // =======================
  const updateHymn = async (updatedHymn: Hymn) => {
    const stored = await AsyncStorage.getItem("modified_hymns");
    const modifiedHymns: Hymn[] = stored ? JSON.parse(stored) : [];

    const newList = [
      ...modifiedHymns.filter((h) => h.number !== updatedHymn.number),
      updatedHymn,
    ];

    await AsyncStorage.setItem("modified_hymns", JSON.stringify(newList));
    setHymn(updatedHymn);
  };

  // =======================
  // RENDERIZAÇÃO DAS ESTROFES
  // =======================
  const renderLyrics = () => {
    const lyrics = hymn.lyrics;
    const estrofes: string[][] = [];
    let current: string[] = [];

    for (const line of lyrics) {
      if (/^\d/.test(line)) {
        if (current.length > 0) estrofes.push(current);
        current = [line];
      } else {
        current.push(line);
      }
    }
    if (current.length > 0) estrofes.push(current);

    return estrofes.map((estrofe, index) => (
      <View key={index} style={styles.estrofe}>
        {estrofe.map((line, i) => (
          <Text
            key={i}
            style={[
              styles.line,
              (
                line.toUpperCase().includes("ALVO MAIS QUE A NEVE") ||
                line.toUpperCase().includes("EL CUIDARÁ DE TI.")
              ) && styles.refrain,
            ]}
          >
            {line}
          </Text>
        ))}
        <View style={styles.separator} />
      </View>
    ));
  };

  // =======================
  // RENDERIZAÇÃO PRINCIPAL
  // =======================
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Hino {hymn.number}</Text>

      {/* Campo de edição do título */}
      <TextInput
        value={newTitle}
        onChangeText={setNewTitle}
        placeholder="Novo título"
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          padding: 10,
          marginBottom: 10,
          borderRadius: 5,
          backgroundColor: "#fff",
        }}
      />

      {/* Botão para salvar novo título */}
      <Button
        title="Salvar alteração"
        onPress={() => {
          const updatedHymn = { ...hymn, title: newTitle };
          updateHymn(updatedHymn);
        }}
      />

      {/* Renderização das estrofes */}
      {renderLyrics()}
    </ScrollView>
  );
}

// =======================
// ESTILOS
// =======================
const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  notFound: {
    fontSize: 18,
    color: "#999",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 24,
    color: "#4B0082",
    textShadowColor: "rgba(0, 0, 0, 0.2)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  estrofe: {
    marginBottom: 20,
  },
  line: {
    fontSize: 17,
    lineHeight: 28,
    color: "#333",
  },
  refrain: {
    fontWeight: "bold",
    color: "red",
  },
  separator: {
    marginTop: 10,
    height: 1,
    backgroundColor: "#ddd",
    opacity: 0.5,
  },
});
