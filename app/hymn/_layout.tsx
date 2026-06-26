import React, { useEffect, useState } from "react";
import { useGlobalSearchParams, useRouter } from "expo-router";
import {
  ScrollView,
  Text,
  View,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import books from "../../books.json";

type Hymn = {
  number: number;
  title: string;
  lyrics: string[];
};

export default function Layout() {
  const { number } = useGlobalSearchParams();
  const [hymn, setHymn] = useState<Hymn | null>(null);
  const [loading, setLoading] = useState(true);
  const [fontSize, setFontSize] = useState(16);
  const router = useRouter();

  useEffect(() => {
    const loadSettings = async () => {
      const storedFontSize = await AsyncStorage.getItem("font_size");
      if (storedFontSize) {
        setFontSize(parseInt(storedFontSize));
      }
    };

    const loadHymn = async () => {
      const num = parseInt(number as string);

      const stored = await AsyncStorage.getItem("modified_hymns");
      const modifiedHymns: Hymn[] = stored ? JSON.parse(stored) : [];

      const found =
        modifiedHymns.find((h) => h.number === num) ||
        books.find((h) => h.number === num);

      setHymn(found ?? null);
      setLoading(false);
    };

    loadSettings();
    loadHymn();
  }, [number]);

  const changeFontSize = async (change: number) => {
    const newSize = Math.max(12, Math.min(30, fontSize + change));
    setFontSize(newSize);
    await AsyncStorage.setItem("font_size", newSize.toString());
  };

  const handleGoBack = () => {
    router.replace("/"); // substitui a tela atual pela inicial
  };

  if (loading || !hymn) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="red" />
        <Text>Carregando hino...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      {/* Botão de Voltar */}
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 16 }}>
        <TouchableOpacity
          onPress={handleGoBack}
          style={{
            backgroundColor: "#6200ee",
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 8,
            marginRight: 12,
          }}
        >
          <Text style={{ color: "#fff", fontSize: 16 }}>Voltar</Text>
        </TouchableOpacity>

        {/* Controles de Fonte */}
        <View style={{ flexDirection: "row" }}>
          <TouchableOpacity
            onPress={() => changeFontSize(-2)}
            style={{
              backgroundColor: "#ddd",
              padding: 8,
              borderRadius: 8,
              marginRight: 8,
            }}
          >
            <Text style={{ fontSize: 16 }}>A-</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => changeFontSize(2)}
            style={{
              backgroundColor: "#ddd",
              padding: 8,
              borderRadius: 8,
            }}
          >
            <Text style={{ fontSize: 16 }}>A+</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Título */}
      <Text style={{ fontSize: fontSize + 6, fontWeight: "bold", marginBottom: 16 }}>
        {hymn.number}. {hymn.title}
      </Text>

      {/* Letras */}
      {hymn.lyrics.map((line, index) => {
        const isRefrain = line.toLowerCase().includes("refrão");
        const isEmpty = line.trim() === "";

        return (
          <Text
            key={index}
            style={{
              fontSize: fontSize,
              fontWeight: isRefrain ? "bold" : "normal",
              color: isRefrain ? "red" : "#white",
              marginBottom: isEmpty ? 12 : 4,
            }}
          >
            {line}
          </Text>
        );
      })}
    </ScrollView>
  );
}
