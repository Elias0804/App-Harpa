//Esse arquivo FavoritesScreen.tsx é a tela de favoritos do seu app da Harpa,
import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import books from "../../books.json";
import AsyncStorage from "@react-native-async-storage/async-storage";


export default function FavoritesScreen() {
  const router = useRouter();
  const [favorites, setFavorites] = useState<number[]>([]);
  const [favHymns, setFavHymns] = useState<typeof books>([]);

  const loadFavorites = async () => {
    try {
      const stored = await AsyncStorage.getItem("favorites");
      if (stored) {
        const favoriteNumbers: number[] = JSON.parse(stored);
        setFavorites(favoriteNumbers);
        setFavHymns(books.filter((item) => favoriteNumbers.includes(item.number)));
      } else {
        setFavorites([]);
        setFavHymns([]);
      }
    } catch (error) {
      console.error("Erro ao carregar favoritos:", error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [])
  );

  return (
    <View style={{ flex: 1, padding: 20, backgroundColor: "#f8f8f8" }}>
      <Text style={{ fontSize: 22, fontWeight: "bold", marginBottom: 15 }}>Favoritos ⭐</Text>
      <FlatList
        data={favHymns}
        keyExtractor={(item, index) => `${item.number}-${index}`}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => router.push(`/hymn/${item.number}`)}
            style={{
              padding: 15,
              marginBottom: 8,
              backgroundColor: "#fff",
              borderRadius: 10,
              shadowColor: "#000",
              shadowOpacity: 0.1,
              shadowRadius: 5,
              elevation: 3,
            }}
          >
            <Text style={{ fontSize: 18, fontWeight: "600", color: "#333" }}>
              {item.number}. {item.title}
            </Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={{ color: "#888", textAlign: "center", marginTop: 20 }}>
            Nenhum hino marcado como favorito ainda.
          </Text>
        }
      />
    </View>
  );
}
