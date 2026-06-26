//Essa tela é a página de erro 404 (Not Found) do seu app — ou seja, ela aparece quando o usuário tenta acessar uma rota que não existe no projeto. É como dizer:

"Opa! Essa página não foi encontrada."

import { Link, Stack } from "expo-router";
import { StyleSheet, useColorScheme, View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function NotFoundScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <>
      <Stack.Screen options={{ title: "Página não encontrada" }} />
      <View
        style={[
          styles.container,
          { backgroundColor: isDark ? "#121212" : "#f8f8f8" },
        ]}
      >
        <Ionicons
          name="sad-outline"
          size={80}
          color={isDark ? "#bbb" : "#444"}
          style={{ marginBottom: 20 }}
        />
        <Text style={[styles.title, { color: isDark ? "#fff" : "#111" }]}>
          Página não encontrada
        </Text>
        <Text style={[styles.subtitle, { color: isDark ? "#aaa" : "#555" }]}>
          Opa! Parece que essa tela da Harpa ainda não existe.
        </Text>
        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>Voltar para a tela inicial</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 30,
  },
  link: {
    backgroundColor: "#6200ee",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  linkText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
