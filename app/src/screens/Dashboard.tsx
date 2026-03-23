import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  FlatList,
} from "react-native";
import { signOut } from "firebase/auth";
import { ref, get } from "firebase/database";
import { auth, database } from "../services/firebase";

export default function Dashboard({ navigation }: any) {
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Catálogo de exemplo para a Big Ant's Book
  const produtos = [
    { id: "1", nome: "Dom Casmurro", preco: "R$ 45,00", tipo: "Clássico" },
    { id: "2", nome: "O Senhor dos Anéis", preco: "R$ 120,00", tipo: "Fantasia" },
    { id: "3", nome: "1984", preco: "R$ 48,00", tipo: "Ficção Científica" },
    { id: "4", nome: "O Pequeno Príncipe", preco: "R$ 38,00", tipo: "Infantil" },
    { id: "5", nome: "A Arte da Guerra", preco: "R$ 42,00", tipo: "Estratégia" },
  ];

  // Executa assim que a tela abre: Traz os dados do banco de dados (Realtime Database)
  useEffect(() => {
    async function loadUserData() {
      const user = auth.currentUser;
      if (user) {
        try {
          // Busca o perfil que criamos durante o cadastro (RegisterUser.tsx)
          const dbRef = ref(database, "users/" + user.uid);
          const snapshot = await get(dbRef);
          
          if (snapshot.exists()) {
            setUserData(snapshot.val());
          } else {
            // Se não encontrar os dados, usa apenas o email que está no Firebase Auth
            setUserData({ name: "Cliente", email: user.email });
          }
        } catch (error) {
          console.error("Erro ao puxar dados do banco:", error);
        }
      } else {
        // Por segurança, se não tiver logado joga pra livraria principal
        navigation.replace("Home");
      }
      setLoading(false);
    }

    loadUserData();
  }, [navigation]);

  async function handleLogout() {
    try {
      await signOut(auth); // Desloga sua conta no Firebase
      navigation.replace("Home"); // Retorna para a aba de Welcome
    } catch (error: any) {
      Alert.alert("Erro", "Não foi possível finalizar a sessão.");
    }
  }

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { justifyContent: "center" }]}>
        <ActivityIndicator size="large" color="#DAA520" />
        <Text style={{ marginTop: 10, color: "#DAA520" }}>Buscando catálogo...</Text>
      </View>
    );
  }

  // Se o usuário existir e tiver cadastrado apenas o "primeiro nome", formatamos para saudação
  const primeiroNome = userData?.name ? userData.name.split(" ")[0] : "Cliente";

  return (
    <SafeAreaView style={styles.container}>
      
      {/* HEADER DA TELA */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Olá, {primeiroNome}! 📚</Text>
          <Text style={styles.subtitle}>Qual será sua próxima leitura?</Text>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Sair</Text>
        </TouchableOpacity>
      </View>

      {/* LISTA DE PRODUTOS */}
      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Nossos Livros em Destaque</Text>
        
        <FlatList
          data={produtos}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false} // Esconde a barra de scroll feia na direita
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} activeOpacity={0.7}>
              <View style={styles.cardHeader}>
                <Text style={styles.productName}>{item.nome}</Text>
                <Text style={styles.productType}>{item.tipo}</Text>
              </View>
              <Text style={styles.productPrice}>{item.preco}</Text>
            </TouchableOpacity>
          )}
        />
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A0A0A", // Fundo quase preto
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#0A0A0A",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between", // Nome de um lado, botão deslogar do outro
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 20,
    backgroundColor: "#0A0A0A",
    borderBottomWidth: 1,
    borderBottomColor: "#333", // Cinza escuro para divisão
  },
  greeting: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#DAA520", // Dourado
  },
  subtitle: {
    fontSize: 14,
    color: "#CCCCCC", // Cinza claro
    marginTop: 4,
  },
  logoutButton: {
    backgroundColor: "#1A1A1A",
    borderColor: "#333",
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  logoutText: {
    color: "#DAA520", // Dourado
    fontWeight: "600",
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#DAA520", // Dourado
    marginBottom: 20,
  },
  card: {
    backgroundColor: "#1A1A1A",
    borderColor: "#333",
    borderWidth: 1,
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 10,
    elevation: 2,
  },
  cardHeader: {
    flex: 1,
    paddingRight: 15,
  },
  productName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#DAA520", // Dourado
  },
  productType: {
    fontSize: 13,
    color: "#888888",
    marginTop: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  productPrice: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#8B0000", // Vinho para destacar o preço
  },
});
