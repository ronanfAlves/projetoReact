import React from "react";
import RootStack from "../src/navigation/RootStack";

export default function Index() {
  // Ao invés de recriar as rotas aqui e ter problemas com os caminhos dos arquivos,
  // nós apenas importamos o arquivo "RootStack" completo e perfeito que acabamos de fazer!
  return <RootStack />;
}