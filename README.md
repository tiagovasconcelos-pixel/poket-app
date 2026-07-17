# 💰 Finanças Pessoais e IPTU (PWA)

Um dashboard de finanças pessoais completo e moderno com **simulador de economia no IPTU**, controle de despesas mensal e anual, relatórios interativos e suporte completo a **Progressive Web App (PWA)** para instalação em dispositivos móveis e desktop.

---

## 🚀 Funcionalidades Principais

- **Dashboard Financeiro Intuitivo**: Resumo visual do saldo atual, receitas e despesas com indicadores claros de saúde financeira.
- **Simulador de IPTU**: Calcule e projete economia no IPTU com dicas de descontos e parcelamentos inteligentes.
- **Controle Dinâmico de Despesas**: Lance e gerencie despesas por categorias (alimentação, moradia, lazer, etc.).
- **Suporte PWA Completo**: Instale o aplicativo diretamente em seu celular ou computador para uso offline e carregamento instantâneo.
- **Interface Responsiva**: Design moderno, limpo e adaptável para qualquer tamanho de tela (desktop, tablet ou celular).

---

## 🛠️ Tecnologias Utilizadas

- **React 19 & TypeScript**: Código robusto, componentizado e com tipagem segura.
- **Vite**: Build extremamente rápido e experiência ágil de desenvolvimento.
- **Tailwind CSS v4**: Estilização moderna através de classes utilitárias de alta performance.
- **Lucide React**: Conjunto consistente de ícones vetoriais modernos.
- **Motion (Framer Motion)**: Transições e animações suaves e elegantes de interface.
- **Service Workers & Web App Manifest**: Ativação e configuração de suporte nativo a PWA.

---

## 📦 Como Instalar e Executar Localmente

Siga os passos abaixo para rodar o projeto em sua máquina:

### Requisitos Próximos
- **Node.js** (versão 18 ou superior recomendada)
- **npm** ou **yarn**

### 1. Clonar ou Extrair o Projeto
Se você baixou o arquivo `.zip`, extraia-o em uma pasta de sua escolha. Se estiver usando o GitHub, clone o repositório:
```bash
git clone <url-do-seu-repositorio>
cd <nome-do-repositorio>
```

### 2. Instalar Dependências
No terminal, execute o comando correspondente ao seu gerenciador de pacotes:
```bash
npm install
```

### 3. Executar o Servidor de Desenvolvimento
Inicie o servidor local para visualizar o aplicativo:
```bash
npm run dev
```
O projeto estará rodando localmente em `http://localhost:3000` (ou na porta indicada no terminal).

---

## 🏗️ Compilar para Produção

Para gerar os arquivos estáticos prontos para publicação (em serviços como Vercel, Netlify ou GitHub Pages), utilize:

```bash
npm run build
```

Isso criará uma pasta `dist/` contendo todo o HTML, CSS, JavaScript e assets otimizados para produção.

---

## 📱 Suporte a PWA (Progressive Web App)

O projeto está totalmente configurado para PWA, incluindo:
- `public/manifest.json`: Contém os metadados do aplicativo, cores de tema e caminhos para os ícones de inicialização.
- `public/sw.js`: O Service Worker para cache local e carregamento rápido offline.
- Registro automático do Service Worker em `src/main.tsx`.

---

## 📄 Licença

Este projeto está sob a licença MIT. Sinta-se livre para usar, estudar e modificar de acordo com suas necessidades.
