import { Ionicons } from "@expo/vector-icons";
import { signInWithEmailAndPassword } from "firebase/auth";
import React, { useState } from "react";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    Image
} from "react-native";
import { auth } from "../services/firebase";

export default function Login({ navigation }: any) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formMessage, setFormMessage] = useState<{ type: 'error' | 'success', text: string } | null>(null);

    async function handleLogin() {
        setFormMessage(null); // Limpa as mensagens antigas

        // 1. Validando campos vazios
        if (!email.trim() || !password.trim()) {
            setFormMessage({ type: 'error', text: "Ops! Faltou preencher o e-mail ou a senha. 📝" });
            return;
        }

        // 2. Validando restrição de Gmail
        if (!email.trim().toLowerCase().endsWith("@gmail.com")) {
            setFormMessage({ type: 'error', text: "Lembre-se: o seu login na Big Ant's Book é exclusivo com o @gmail.com 📧" });
            return;
        }

        setLoading(true);

        try {
            console.log("Chamando signInWithEmailAndPassword no Firebase...");
            // 2. Fazendo login no Firebase Authentication
            const result = await signInWithEmailAndPassword(auth, email.trim(), password);
            console.log("Login autorizado pelo Firebase!", result.user.uid);

            setFormMessage({ type: 'success', text: "Login garantido! Bem-vindo de volta à Big Ant's Book! 📚" });

            // Espera um segundinho para o usuário ler a mensagem legal de sucesso antes de sumir com a tela
            setTimeout(() => {
                navigation.replace("Dashboard");
            }, 1000);

        } catch (error: any) {
            let errorMessage = "Ocorreu um erro ao tentar fazer login. Verifique sua conexão.";

            if (
                error.code === "auth/user-not-found" ||
                error.code === "auth/wrong-password" ||
                error.code === "auth/invalid-credential"
            ) {
                errorMessage = "Acesso negado. E-mail ou senha incorretos! ❌";
            } else if (error.code === "auth/invalid-email") {
                errorMessage = "Tem certeza que esse e-mail existe? O formato está meio estranho! 🤔";
            } else if (error.code === "auth/too-many-requests") {
                errorMessage = "Uow, vá devagar! Muitas tentativas... Tente de novo daqui uns minutos. ⏱️";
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
            <View style={styles.content}>
                <View style={styles.logoContainer}>
                  <Image
                    source={require("../../../assets/images/logo_big_ant.png")}
                    style={styles.logo}
                    resizeMode="contain"
                  />
                </View>
                <Text style={styles.title}>Entrar na Livraria</Text>

                {formMessage && (
                    <View style={[styles.messageBox, formMessage.type === 'error' ? styles.messageError : styles.messageSuccess]}>
                        <Text style={formMessage.type === 'error' ? styles.messageTextError : styles.messageTextSuccess}>
                            {formMessage.text}
                        </Text>
                    </View>
                )}

                <TextInput
                    style={styles.input}
                    placeholder="E-mail"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address" // Facilita adicionando o "@" e "."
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
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator size="small" color="#FFF" />
                        ) : (
                            <Text style={styles.mainButtonText}>Entrar</Text>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Botão que navega para a tela de Cadastro que ajustamos mais cedo */}
                <TouchableOpacity
                    style={styles.registerLink}
                    onPress={() => navigation.navigate("RegisterUser")}
                    disabled={loading}
                >
                    <Text style={styles.registerText}>Não tem uma conta? Cadastre-se</Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#0A0A0A", // Fundo preto combinando com a logo
    },
    content: {
        flex: 1,
        padding: 20,
        justifyContent: "center",
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 20,
    },
    logo: {
        width: 150,
        height: 150,
    },
    title: {
        fontSize: 28,
        fontWeight: "bold",
        textAlign: "center",
        marginBottom: 30,
        color: "#DAA520", // Dourado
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
        backgroundColor: '#FEE2E2', // Vermelho bem clarinho
        borderColor: '#EF4444',
        borderWidth: 1,
    },
    messageSuccess: {
        backgroundColor: '#DCFCE7', // Verde bem clarinho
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
    registerLink: {
        marginTop: 20,
        alignItems: "center",
        padding: 10,
    },
    registerText: {
        color: "#DAA520",
        fontSize: 16,
        fontWeight: "bold",
    },
});
