import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  Platform,
  StatusBar,
  StyleSheet,
  Modal,
  TouchableOpacity,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Colors } from "../../constants/Colors";
import books from "../../books.json";

type Hymn = {
  number: number;
  title: string;
  lyrics: string[];
};

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const backgroundColor = "#ffe3d5";
  const headerColor = "#ffe3h9"; // ou outra que combine com o fundo


  const [hymns, setHymns] = useState<Hymn[]>(books);
  const [search, setSearch] = useState("");
  const [favorites, setFavorites] = useState<number[]>([]);
  const [showMenu, setShowMenu] = useState(false);
  const router = useRouter();

  // Carrega favoritos
  useEffect(() => {
    const loadFavorites = async () => {
      const stored = await AsyncStorage.getItem("favorites");
      if (stored) setFavorites(JSON.parse(stored));
    };
    loadFavorites();
  }, []);

  // Carrega modificações
  useEffect(() => {
    const loadHymns = async () => {
      try {
        const localMods = await AsyncStorage.getItem("modified_hymns");
        const modifiedHymns: Hymn[] = localMods ? JSON.parse(localMods) : [];

        const updated = books.map((original) => {
          const mod = modifiedHymns.find((m) => m.number === original.number);
          return mod ? mod : original;
        });

        setHymns(updated);
      } catch (e) {
        console.error("Erro ao carregar hinos modificados:", e);
      }
    };

    loadHymns();
  }, []);

  // Filtra busca
  useEffect(() => {
    setHymns(
      search === ""
        ? books
        : books.filter(
            (item) =>
              item.title.toLowerCase().includes(search.toLowerCase()) ||
              item.number.toString().includes(search)
          )
    );
  }, [search]);

  const toggleFavorite = async (number: number) => {
    const updated = favorites.includes(number)
      ? favorites.filter((n) => n !== number)
      : [...favorites, number];
    setFavorites(updated);
    await AsyncStorage.setItem("favorites", JSON.stringify(updated));
  };

  const openHymn = (number: number) => {
    router.push({
      pathname: "/hymn/[number]",
      params: { number: number.toString() },
    });
  };

  const goToFavorites = () => {
    setHymns(books.filter((item) => favorites.includes(item.number)));
    setSearch("");
    setShowMenu(false);
  };

  const goToStart = () => {
    setHymns(books);
    setSearch("");
    setShowMenu(false);
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <StatusBar
        barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
        backgroundColor={headerColor}
      />

      {/* Cabeçalho com menu embutido */}
      <View style={[styles.header, { backgroundColor: headerColor }]}>
        <Pressable onPress={() => setShowMenu(true)} style={styles.menuButton}>
          <Ionicons name="menu" size={40} color="#" />
        </Pressable>
        <Text style={styles.headerText}>Harpa Bessorah</Text>
      </View>

      {/* Menu Modal */}
      <Modal
        visible={showMenu}
        animationType="fade"
        transparent
        onRequestClose={() => setShowMenu(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          onPress={() => setShowMenu(false)}
        >
          <View style={styles.menuContainer}>
            <Pressable style={styles.menuItem} onPress={goToStart}>
              <Ionicons name="home" size={20} color="#6200ee" />
              <Text style={styles.menuText}>Início</Text>
            </Pressable>
            <Pressable style={styles.menuItem} onPress={goToFavorites}>
              <Ionicons name="star" size={20} color="#fbc02d" />
              <Text style={styles.menuText}>Favoritos</Text>
            </Pressable>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Campo de busca */}
      <View style={{ paddingHorizontal: 20, marginTop: 20}}>
        <TextInput
          placeholder="Buscar hino..."
          placeholderTextColor="#"
          style={styles.searchInput}
          onChangeText={setSearch}
          value={search}
        />
      </View>

      {/* Lista de hinos */}
      <FlatList
        contentContainerStyle={{ paddingHorizontal: 20 }}
        data={hymns}
        keyExtractor={(item, index) => `${item.number}-${index}`}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => openHymn(item.number)}
            style={styles.hymnItem}
          >
            <Text style={styles.hymnText}>
              {item.number}. {item.title}
            </Text>
            <Pressable onPress={() => toggleFavorite(item.number)}>
              <Ionicons
                name={favorites.includes(item.number) ? "star" : "star-outline"}
                size={22}
                color={favorites.includes(item.number) ? "#fbc02d" : "#ccc"}
              />
            </Pressable>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 9,
  },
  header: {
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 20,
    paddingBottom: 10,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    elevation: 4,
    shadowColor: "black",
    shadowOpacity: 0.2,
    shadowRadius: 554,
  },
  menuButton: {
    alignItems: "flex-start",
    marginRight: 30,
  },
  //nome harpa
  headerText: {
    alignItems: "flex-start",
    color: "black",
    fontSize: 35,
    fontWeight: "bold",
  },
  //barra de pesquisa
  searchInput: {
    padding: 12,
    borderWidth: 1,
    borderColor: "#ffe3d5",
    borderRadius: 10,
    marginBottom: 15,
    backgroundColor: "#fff",
  },
  //caixa de titulos hinos
  hymnItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 15,
    marginBottom: 8,
    backgroundColor: "#fff",
    borderRadius: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  //texto dos titulos dos hinos
  hymnText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    flex: 1,
  },
  //tres pontinhos
  modalOverlay: {
    flex: 1,
    backgroundColor: "#ffe3d5",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    paddingTop: 100,
    paddingLeft: 20,
  },
  menuContainer: {
    backgroundColor: "#ffe3d5",
    borderRadius: 10,
    padding: 15,
    width: 200,
    elevation: 6,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },
  menuText: {
    fontSize: 30,
    marginLeft: 10,
    color: "#333",
  },
});





