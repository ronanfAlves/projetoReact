import React, { useState } from "react";
import {
  View,
  TextInput,
  Button,
  Alert,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Text,
  Image,
} from "react-native";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { ref, set } from "firebase/database";
import { auth, database } from "../services/firebase";
import { Ionicons } from "@expo/vector-icons";

export default function RegisterUser({ navigation }: any) {
  const [name, setName] = useState("");
  const [cellphone, setCellphone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formMessage, setFormMessage] = useState<{type: 'error' | 'success', text: string} | null>(null);

  // Função para formatar o celular automaticamente: (XX) XXXXX-XXXX
  const handlePhoneChange = (text: string) => {
    let cleaned = text.replace(/\D/g, ""); // Remove tudo que não é número
    if (cleaned.length > 11) cleaned = cleaned.substring(0, 11);

    let formatted = cleaned;
    if (cleaned.length > 2) {
      formatted = `(${cleaned.substring(0, 2)}) `;
      if (cleaned.length > 7) {
        formatted += `${cleaned.substring(2, 7)}-${cleaned.substring(7, 11)}`;
      } else {
        formatted += cleaned.substring(2);
      }
    }
    setCellphone(formatted);
  };

  async function register() {
    setFormMessage(null);

    // 1. Validando campos vazios
    if (!name.trim() || !cellphone.trim() || !email.trim() || !password.trim()) {
      setFormMessage({ type: 'error', text: "Para abrir a sua conta de leitor, nenhum campo pode ficar vazio! 📝" });
      return;
    }

    // 2. Validando se o nome contém apenas letras (incluindo com acentuação) e espaços
    if (!/^[A-Za-zÀ-ÖØ-öø-ÿ\s]+$/.test(name.trim())) {
      setFormMessage({ type: 'error', text: "O seu nome deve conter apenas letras, sem números ou símbolos! 🔤" });
      return;
    }

    // 3. Celular obrigatoriamente completo (tamanho 15: ex (11) 91234-5678)
    if (cellphone.trim().length !== 15) {
      setFormMessage({ type: 'error', text: "O número do seu celular está incompleto. Siga o formato (XX) XXXXX-XXXX 📱" });
      return;
    }

    // 4. E-mail restrito a contas do @gmail.com
    if (!email.trim().toLowerCase().endsWith("@gmail.com")) {
      setFormMessage({ type: 'error', text: "Por uma política da loja, só aceitamos contas terminadas em @gmail.com 📧" });
      return;
    }

    // 5. Senha com no mínimo 6 caracteres
    if (password.trim().length < 6) {
      setFormMessage({ type: 'error', text: "A sua senha precisa ser mais blindada! Digite no mínimo 6 caracteres. 🔒" });
      return;
    }

    setLoading(true);

    try {
      // 2. Criando o usuário no Authentication do Firebase
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      const user = userCredential.user;
      console.log("Firebase resolveu com sucesso! User UID:", user.uid);

      if (!user) throw new Error("Erro inesperado ao criar usuário.");

      console.log("Salvando dados adicionais no banco...");
      // 3. Salvando dados complementares no Realtime Database
      await set(ref(database, "users/" + user.uid), {
        uid: user.uid,
        name: name.trim(),
        cellphone: cellphone.trim(),
        email: email.trim(),
        createdAt: new Date().toISOString(),
      });

      setFormMessage({ type: 'success', text: "Uhuul! Sua conta na livraria foi criada com sucesso! 🥳" });
      
      // Espera um tempinho (1.5s) para o usuário ler, depois manda pro login
      setTimeout(() => {
        navigation.navigate("Login");
      }, 1500);

    } catch (error: any) {
      let errorMessage = "Puxa, ocorreu uma falha técnica ao tentar realizar o seu cadastro. 😥";
      
      if (error.code === "auth/email-already-in-use") {
        errorMessage = "Parece que algum bibliotecário rápido já está usando esse e-mail! Tente outro. 📧";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Esse formato de e-mail está bem esquisito (falta um @ ou .com)! Dá uma checada. 🧐";
      } else if (error.code === "auth/weak-password") {
        errorMessage = "Para a segurança dos seus livros, a senha precisa ter pelo menos 6 caracteres!";
      }

      setFormMessage({ type: 'error', text: errorMessage });
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoContainer}>
          <Image 
            source={require("../../../assets/images/logo_big_ant.png")} 
            style={styles.logo} 
            resizeMode="contain"
          />
        </View>
        <Text style={styles.title}>Nova Conta</Text>

        {formMessage && (
          <View style={[styles.messageBox, formMessage.type === 'error' ? styles.messageError : styles.messageSuccess]}>
            <Text style={formMessage.type === 'error' ? styles.messageTextError : styles.messageTextSuccess}>
              {formMessage.text}
            </Text>
          </View>
        )}

        <TextInput
          style={styles.input}
          placeholder="Nome completo"
          value={name}
          onChangeText={setName}
          autoCapitalize="words" // Ajuda na digitação, capitalizando cada palavra
        />
        <TextInput
          style={styles.input}
          placeholder="Celular"
          value={cellphone}
          onChangeText={handlePhoneChange}
          keyboardType="phone-pad" // Abre o teclado numérico de telefone
          maxLength={15} // (XX) XXXXX-XXXX tem exatos 15 caracteres
        />
        <TextInput
          style={styles.input}
          placeholder="E-mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address" // Facilita no teclado adicionando o "@" e "."
          autoCapitalize="none" // Evita que a primeira letra do e-mail seja maiúscula
          autoCorrect={false}
        />
        <View style={styles.passwordContainer}>
          <TextInput
            style={styles.passwordInput}
            placeholder="Senha"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword} // Oculta a senha digitada
          />
          <TouchableOpacity 
            style={styles.eyeIcon} 
            onPress={() => setShowPassword(!showPassword)}
          >
            <Ionicons name={showPassword ? "eye-off" : "eye"} size={24} color="#888" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.mainButton, loading && styles.mainButtonDisabled]}
            onPress={register}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <Text style={styles.mainButtonText}>Cadastrar</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A0A0A",
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logo: {
    width: 120,
    height: 120,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 30,
    color: "#DAA520", // Dourado
  },
  scrollContainer: {
    padding: 20,
    flexGrow: 1,
    justifyContent: "center", // Centraliza o conteúdo verticalmente
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: "#333", // Borda escura
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: "#1A1A1A", // Fundo do input escuro
    color: "#FFF", // Texto digitado branco
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#333",
    borderRadius: 8,
    backgroundColor: "#1A1A1A",
    marginBottom: 15,
  },
  passwordInput: {
    flex: 1,
    height: 50,
    paddingHorizontal: 15,
    fontSize: 16,
    color: "#FFF",
  },
  eyeIcon: {
    padding: 10,
  },
  buttonContainer: {
    marginTop: 10,
    height: 50,
    justifyContent: "center",
  },
  mainButton: {
    backgroundColor: "#8B0000", // Vinho
    borderRadius: 8,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
  },
  mainButtonDisabled: {
    backgroundColor: "#4A0000",
  },
  mainButtonText: {
    color: "#DAA520", // Dourado
    fontSize: 18,
    fontWeight: "bold",
  },
  messageBox: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageError: {
    backgroundColor: '#FEE2E2',
    borderColor: '#EF4444',
    borderWidth: 1,
  },
  messageSuccess: {
    backgroundColor: '#DCFCE7',
    borderColor: '#22C55E',
    borderWidth: 1,
  },
  messageTextError: {
    color: '#B91C1C',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  messageTextSuccess: {
    color: '#15803D',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
