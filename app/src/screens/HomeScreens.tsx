import { useNavigation } from "@react-navigation/native";
import { RootStackParamList } from "../navigation/RootStack";
import { StackNavigationProp } from "@react-navigation/stack";
import React, { useEffect, useState } from "react";
import {
  Dimensions,
  Image,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from "react-native";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../services/firebase";

const { width } = Dimensions.get("window");

type NavProp = StackNavigationProp<RootStackParamList>;

export default function HomeScreens() {
  const navigation = useNavigation<NavProp>();
  const [isLoading, setIsLoading] = useState(true);

  // Melhoria: Verifica se o usuário já fez login na última vez que abriu o app.
  // Isso evita que ele tenha que logar de novo.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // Se o usuário já estiver logado, você pode redirecionar direto para a página interna principal do seu app
        navigation.replace("Dashboard");
        console.log("Usuário já está autenticado:", user.uid);
      }
      // Sempre encerramos o estado de carregamento, logado ou não
      setIsLoading(false);
    });

    return unsubscribe; // Limpa o "listener" quando a tela for fechada
  }, []);

  if (isLoading) {
    return (
      <View style={[styles.container, { justifyContent: "center" }]}>
        <ActivityIndicator size="large" color="#DAA520" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <Image
        style={styles.logo}
        source={require("../../../assets/images/logo_big_ant.png")}
        resizeMode="contain"
      />

      <View style={styles.textContainer}>
        <Text style={styles.title}>Big Ant's Book</Text>
        <Text style={styles.subtitle}>
          As melhores histórias esperando por você
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.loginButton}
          onPress={() => navigation.navigate("Login")}
        >
          <Text style={styles.loginButtonText}>Entrar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.registerButton}
          onPress={() => navigation.navigate("RegisterUser")}
        >
          <Text style={styles.registerButtonText}>Cadastrar-se</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A0A0A", // Fundo quase preto para fundir com a logo
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  logo: {
    width: 300,
    height: 300,
    borderRadius: 30,
    marginBottom: 30,
  },
  textContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  title: {
    fontSize: 40,
    fontWeight: "bold",
    color: "#DAA520", // Dourado da logo
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#CCCCCC",
    textAlign: "center",
  },
  buttonContainer: {
    width: "100%",
    alignItems: "center",
  },
  loginButton: {
    width: "70%",
    backgroundColor: "#8B0000", // Vermelho escuro/Vinho do manto da formiga
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 15,
  },
  loginButtonText: {
    color: "#DAA520",
    fontSize: 17,
    fontWeight: "bold",
  },
  registerButton: {
    width: "70%",
    borderWidth: 2,
    borderColor: "#8B0000",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  registerButtonText: {
    color: "#DAA520",
    fontSize: 17,
    fontWeight: "bold",
  },
});
