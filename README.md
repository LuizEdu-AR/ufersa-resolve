# UFERSA Resolve

> Plataforma web para registro, acompanhamento e gerenciamento de solicitações de manutenção e infraestrutura universitária.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black) ![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white) ![AWS](https://img.shields.io/badge/AWS-Serverless-FF9900) ![Status](https://img.shields.io/badge/Status-Em%20desenvolvimento-green)

**Aplicação:** [Acessar UFERSA Resolve](https://www.luizeduardo.zangado.web.ufersa.dev.br/) · **Contexto:** disciplina de Programação Web — UFERSA, Engenharia de Software.

## Sumário

- [Sobre o projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Execução local](#execução-local)
- [Autenticação e autorização](#autenticação-e-autorização)
- [APIs HTTP](#apis-http)
- [Assistente de IA](#assistente-de-ia)
- [Infraestrutura AWS](#infraestrutura-aws)
- [Deploy](#deploy)
- [Testes e diagnóstico](#testes-e-diagnóstico)
- [Segurança](#segurança)
- [Roadmap](#roadmap)
- [Contribuição](#contribuição)

## Sobre o projeto

O UFERSA Resolve foi desenvolvido como projeto acadêmico para facilitar a comunicação de problemas de infraestrutura no ambiente universitário. A proposta é centralizar ocorrências como falhas elétricas, problemas hidráulicos, climatização e manutenção, permitindo que usuários registrem solicitações e acompanhem sua resolução.

O sistema possui uma área administrativa para acompanhamento dos chamados e um assistente de inteligência artificial integrado à aplicação. O campus de referência é Pau dos Ferros/RN.

Trata-se de um projeto acadêmico em evolução, não de uma declaração de que a plataforma seja um serviço institucional oficial da universidade.

## Funcionalidades

| Módulo | Descrição |
| --- | --- |
| Autenticação | Login e logout pelo Amazon Cognito, com OAuth 2.0 e PKCE. |
| Início | Indicadores pessoais e solicitações recentes. |
| Abrir solicitação | Registro de título, descrição, categoria, campus, bloco e local. |
| Meus chamados | Consulta e acompanhamento das solicitações do usuário. |
| Detalhes | Visualização individual de uma solicitação e seu estado. |
| Painel gerencial | Indicadores gerais, distribuição por categoria e gerenciamento de chamados. |
| Meu perfil | Consulta e atualização de informações pessoais e foto de perfil. |
| Assistente IA | Comunicação em tempo real via WebSocket com inteligência artificial; recuperação de contexto demonstrada em testes. |
| Anexos de chamados | Em desenvolvimento; não confundir com a foto de perfil, já disponível. |

O fluxo de chamados contempla os estados **Aberto**, **Recebido**, **Em atendimento**, **Aguardando informação**, **Aguardando recurso**, **Resolvido**, **Encerrado** e **Cancelado**. As transições permitidas devem ser verificadas no backend.

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Frontend | React 18, JavaScript (ES Modules), Vite 6, CSS, Lucide React |
| Hospedagem | AWS Amplify Hosting |
| Identidade | Amazon Cognito, OAuth 2.0, Authorization Code + PKCE, JWT |
| Comunicação | Amazon API Gateway (HTTP e WebSocket) |
| Backend | AWS Lambda (Node.js e Python) |
| Persistência | Amazon DynamoDB |
| Arquivos | Amazon S3 |
| IA | Google Gemini e trabalho com Strands Agents |
| DNS e TLS | Amazon Route 53 e AWS Certificate Manager (ACM) |
| Observabilidade | Amazon CloudWatch |
| Versionamento | Git e GitHub |

## Arquitetura

A aplicação utiliza uma arquitetura serverless. O frontend é uma SPA hospedada no Amplify e consome serviços gerenciados na AWS. A autenticação é delegada ao Cognito.

```mermaid
flowchart TD
    U[Usuário] --> F[React / Amplify Hosting]
    F <-->|OAuth 2.0 + PKCE| C[Amazon Cognito]
    F -->|HTTPS + Bearer JWT| H[API Gateway HTTP]
    H --> P[Lambda de perfil]
    H --> T[Lambda de chamados]
    P --> D[(DynamoDB)]
    T --> D
    P --> S[(S3 privado)]
    F <-->|WSS| W[API Gateway WebSocket]
    W --> A[Autorizador / Lambdas de conexão]
    W --> M[Lambda de mensagens]
    M --> I[Camada de IA / Gemini]
    M -->|PostToConnection| W
```

O diagrama representa a arquitetura funcional conhecida. O agente Strands possui uma Lambda própria no ambiente AWS; o encadeamento interno e o mecanismo exato de memória devem ser conferidos no código implantado antes de reproduzir a infraestrutura.

### Domínios

| Serviço | Endereço |
| --- | --- |
| Frontend | `https://www.luizeduardo.zangado.web.ufersa.dev.br` |
| API HTTP de perfil | `https://api.luizeduardo.zangado.web.ufersa.dev.br` |
| API HTTP de chamados | `https://api.luizeduardo.zangado.web.ufersa.dev.br/gestao` |
| WebSocket | `wss://chat.luizeduardo.zangado.web.ufersa.dev.br` |

As APIs HTTP compartilham o domínio `api.*` por meio de API mappings. O WebSocket utiliza `chat.*` separadamente. Não misture APIs WebSocket e HTTP no mesmo domínio personalizado do API Gateway.

## Estrutura do repositório

```text
ufersa-resolve/
├── api/                         # Documentação da camada de API
├── public/                      # Recursos públicos
├── src/
│   ├── components/
│   │   ├── AuthGate.jsx         # Controle de entrada autenticada
│   │   ├── common/              # Logo e indicadores reutilizáveis
│   │   ├── layout/              # Layout, cabeçalho e menu lateral
│   │   └── tickets/             # Componentes de chamados
│   ├── data/                    # Categorias e dados auxiliares
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── NewRequestPage.jsx
│   │   ├── MyRequestsPage.jsx
│   │   ├── TicketDetailsPage.jsx
│   │   ├── ManagerDashboardPage.jsx
│   │   ├── AssistantPage.jsx
│   │   └── ProfilePage.jsx
│   ├── services/
│   │   ├── cognitoAuth.js       # OAuth, sessão, tokens e grupos
│   │   ├── profileApi.js        # Consulta e atualização de perfil
│   │   ├── ticketsApi.js        # Operações de chamados
│   │   └── assistantSocket.js   # Conexão WebSocket
│   ├── styles/global.css
│   ├── App.jsx
│   └── main.jsx
├── COGNITO_CONFIGURACAO.md
├── amplify.yml
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

A navegação utiliza rotas por hash (`/#/inicio`, `/#/novo`, `/#/painel`, `/#/assistente`, `/#/perfil`). O diretório `api/` contém documentação, não uma implementação completa das Lambdas. Os dados auxiliares em `src/data/` não devem ser confundidos com a fonte de verdade dos chamados persistidos.

## Execução local

### Pré-requisitos

- Git;
- Node.js 22 LTS recomendado para o frontend;
- npm;
- acesso a um ambiente Cognito e às APIs, para testar funcionalidades autenticadas.

```bash
git clone https://github.com/LuizEdu-AR/ufersa-resolve.git
cd ufersa-resolve
npm ci
npm run dev
```

Abra `http://localhost:5173` (ou a porta informada pelo Vite).

### Configuração dos endpoints

Crie um arquivo `.env.local` na raiz, se precisar substituir os endpoints padrão:

```dotenv
VITE_TICKETS_API_URL=https://api.luizeduardo.zangado.web.ufersa.dev.br/gestao
VITE_ASSISTANT_WS_URL=wss://chat.luizeduardo.zangado.web.ufersa.dev.br
```

| Variável | Finalidade |
| --- | --- |
| `VITE_TICKETS_API_URL` | URL base da API de chamados, incluindo o mapping `/gestao`. |
| `VITE_ASSISTANT_WS_URL` | URL de conexão WebSocket. |

As duas variáveis são opcionais, pois existem valores padrão no código. A URL de perfil está definida diretamente em `src/services/profileApi.js`. Os parâmetros do Cognito estão em `src/services/cognitoAuth.js`.

**Importante:** executar o Vite não basta para realizar login local. O callback atual do Cognito aponta para o domínio publicado. Para desenvolver localmente, configure um app client de desenvolvimento (ou adicione callbacks e sign-out locais autorizados), ajuste `redirectUri` no código e permita `http://localhost:5173` no CORS das APIs de desenvolvimento. Não altere os callbacks de produção sem preservar os existentes. Prefira recursos de teste isolados.

### Scripts

| Comando | Finalidade |
| --- | --- |
| `npm ci` | Instala dependências conforme o lockfile. |
| `npm run dev` | Inicia o servidor Vite. |
| `npm run build` | Gera o bundle de produção em `dist/`. |
| `npm run preview` | Serve localmente o bundle gerado. |

## Autenticação e autorização

O frontend utiliza um app client público do Cognito, sem client secret. O fluxo funciona da seguinte forma:

1. A aplicação gera `state`, `code_verifier` e `code_challenge` SHA-256.
2. O usuário é redirecionado para a interface de login do Cognito.
3. O Cognito retorna um authorization code ao callback cadastrado.
4. O frontend valida o `state` e troca o código por tokens em `/oauth2/token`.
5. A sessão fica na `sessionStorage`, na chave `ufersa-cognito-session`.
6. Os serviços enviam os tokens às APIs; `getAccessToken()` tenta renová-los quando necessário.
7. O logout limpa a sessão local e redireciona para o Cognito.

Escopos configurados no código atual: `openid`, `email`, `profile` e `aws.cognito.signin.user.admin`.

O frontend reconhece administradores pelo grupo Cognito `Administradores`. A proteção visual não substitui a autorização no backend: cada operação administrativa e consulta de recurso deve validar identidade e permissões no servidor.

O serviço de perfil atualmente envia o **ID token**, enquanto chamados e WebSocket utilizam o **access token**. Preserve essa distinção ao depurar os autorizadores; uma eventual padronização deve ser testada antes de publicar.

O arquivo [COGNITO_CONFIGURACAO.md](COGNITO_CONFIGURACAO.md) registra a configuração inicial do projeto. Algumas informações são históricas; para o comportamento atual, consulte `cognitoAuth.js` e os recursos implantados.

## APIs HTTP

As requisições utilizam HTTPS, JSON e o cabeçalho `Authorization: Bearer <JWT>`.

### Perfil

| Método | Caminho público | Operação |
| --- | --- | --- |
| GET | `/profile` | Consultar perfil autenticado |
| PUT | `/profile` | Atualizar perfil autenticado |

### Chamados

| Método | Caminho público | Operação |
| --- | --- | --- |
| GET | `/gestao/tickets` | Listar chamados do usuário |
| POST | `/gestao/tickets` | Criar chamado |
| GET | `/gestao/tickets/{id}` | Consultar detalhes |
| GET | `/gestao/admin/tickets` | Listagem administrativa |
| PATCH | `/gestao/tickets/{id}/status` | Atualizar estado e observação |

Exemplo de corpo enviado na criação:

```json
{
  "title": "Lâmpada queimada",
  "description": "A iluminação da sala não funciona.",
  "category": "Elétrica e iluminação",
  "campus": "Pau dos Ferros",
  "block": "Bloco A",
  "location": "Sala 05"
}
```

Exemplo de atualização de status:

```json
{
  "status": "Em atendimento",
  "observation": "Solicitação encaminhada para manutenção."
}
```

O prefixo `/gestao` é o API mapping público, removido pelo API Gateway antes do roteamento interno. Os serviços do frontend são a referência para os contratos acima. Os schemas completos de resposta e de persistência devem ser conferidos nas Lambdas implantadas.

## Assistente de IA

O frontend estabelece uma conexão WebSocket autenticada em `assistantSocket.js`, enviando o access token como parâmetro `token` da URL. A API WebSocket utiliza as rotas `$connect`, `$disconnect` e `$default`, com seleção por `$request.body.action`.

Exemplo de mensagem:

```json
{
  "action": "sendMessage",
  "message": "Como posso registrar um problema de manutenção?"
}
```

A Lambda de mensagens processa a solicitação e envia a resposta à conexão utilizando a API de gerenciamento do API Gateway (`PostToConnection`). O processamento assíncrono foi adotado para evitar depender de uma resposta síncrona longa do modelo.

O ambiente também contém a função `ufersa-resolve-agent`, em Python, relacionada ao trabalho com Strands Agents. O objetivo acadêmico do agente inclui memória conversacional e consulta da hora brasileira. A memória foi demonstrada na interface; a implementação interna, a persistência e a ferramenta de horário precisam ser documentadas a partir do backend atual antes de afirmar garantias sobre seu funcionamento.

A chave do Gemini deve permanecer no backend. Os nomes de modelo e as cotas podem mudar; confira as variáveis de ambiente das Lambdas e a disponibilidade do provedor.

## Infraestrutura AWS

Região principal: `us-east-1` (Norte da Virgínia). O ambiente original é AWS Academy/VocLabs, com permissões IAM limitadas.

| Recurso | Nome / configuração conhecida |
| --- | --- |
| HTTP API de perfil | `ufersa-resolve-profile-api`, stage `$default`, mapping raiz |
| HTTP API de chamados | `ufersa-resolve-tickets-api`, stage `$default`, mapping `gestao` |
| WebSocket API | `ufersa-resolve-chat`, stage `prod`, mapping raiz em `chat.*` |
| Lambda de perfil | `ufersa-resolve-profile` |
| Lambda de chamados | `ufersa-resolve-tickets` |
| Lambdas WebSocket | `ufersa-resolve-connect`, `ufersa-resolve-disconnect`, `ufersa-resolve-message`, `ufersa-resolve-authorizer` |
| Lambda do agente | `ufersa-resolve-agent` |
| S3 | `luizeduardo-profile-2026.2`, prefixo `profiles/`; `tickets/` preparado para anexos |
| DNS | Route 53, registros de `www`, `api` e `chat` |
| Certificados | ACM, TLS 1.2 nos domínios personalizados das APIs |
| Logs | CloudWatch Logs |

O bucket mantém bloqueio de acesso público e ACLs desativadas. A existência do prefixo `tickets/` não significa que o upload de anexos esteja implementado.

### Reprodução em outra conta

Este repositório não contém infraestrutura como código completa nem todos os fontes do backend. Para uma instalação independente, é necessário recuperar ou implementar as Lambdas, definir as tabelas e índices do DynamoDB, provisionar Cognito, S3, APIs, autorizadores, permissões IAM, DNS e certificados. Configure os endpoints e callbacks do novo ambiente antes do deploy. Não reutilize credenciais de terceiros.

## Deploy

O frontend é publicado pelo AWS Amplify Hosting, integrado ao GitHub. O arquivo `amplify.yml` define:

- instalação com `npm ci`;
- build com `npm run build`;
- publicação do diretório `dist/`.

Antes de enviar uma alteração:

```bash
npm ci
npm run build
git status
git add <arquivos-alterados>
git commit -m "docs: descreve a alteração"
git push origin <sua-branch>
```

O fluxo atual utiliza a branch `main` para publicação. Para contribuições, prefira branches próprias e revisão antes de integrar. Alterações em Lambdas, API Gateway ou IAM não são publicadas automaticamente pelo build do frontend.

## Testes e diagnóstico

O `package.json` atual não define scripts automatizados de teste ou lint. Utilize o build e os testes manuais abaixo como verificação inicial, sem substituir futuros testes automatizados.

- Login, callback e logout do Cognito.
- Consulta e atualização de perfil, incluindo foto.
- Criação e consulta de chamado com uma conta comum.
- Atualização de status com administrador e tentativa negada com conta comum.
- Verificação de que um usuário não acessa chamados privados de outro.
- WebSocket com status `101 Switching Protocols` no DevTools e troca de mensagens.
- Teste de contexto do assistente em mensagens consecutivas e após reconexão, registrando o comportamento observado.
- Teste da ferramenta de horário do agente contra a referência [Hora Legal Brasileira / NTP.br](https://relogio.ntp.br/horacerta/glight.php), quando disponível.

### Diagnóstico de CORS

```bash
curl -i -X OPTIONS \
  'https://api.luizeduardo.zangado.web.ufersa.dev.br/gestao/tickets' \
  -H 'Origin: https://www.luizeduardo.zangado.web.ufersa.dev.br' \
  -H 'Access-Control-Request-Method: GET' \
  -H 'Access-Control-Request-Headers: authorization'
```

O resultado esperado é `204` com os cabeçalhos CORS correspondentes. Repita para `/profile` e para a origem sem `www`, quando aplicável.

| Sintoma | Verificação |
| --- | --- |
| Erro de CORS | Origem exata, API mapping, métodos e headers permitidos; requisição OPTIONS. |
| HTTP 401/403 | Expiração, tipo de JWT, emissor, audiência/client ID, escopos e grupos. |
| HTTP 404 | Caminho, stage e API mapping. |
| WebSocket não conecta | DNS, certificado, mapping, token e autorizador `$connect`. |
| IA demora ou falha | Logs da Lambda, timeout, cotas e disponibilidade do Gemini; HTTP 429/503. |
| Alteração não aparece | Branch, status do build Amplify e cache do navegador. |

## Segurança

- Não versione tokens JWT, refresh tokens, chaves Gemini ou credenciais AWS.
- Variáveis `VITE_*` são públicas no bundle; não coloque segredos nelas.
- Confira se `.env.local` está ignorado pelo Git antes de criar arquivos locais.
- Mantenha S3 privado; para anexos, utilize autorização no backend e URLs temporárias quando apropriado.
- Valide assinatura, emissor, expiração e audiência dos JWTs no servidor. Decodificar o payload não equivale a validar o token.
- Evite registrar tokens completos, especialmente a query string do WebSocket, em logs e evidências acadêmicas.
- Aplique menor privilégio às funções IAM e valide propriedade dos recursos e grupos administrativos no backend.
- Em uma implantação futura, revise os riscos de XSS e do armazenamento de tokens na `sessionStorage`.

## Roadmap

- [x] Frontend com autenticação Cognito e PKCE.
- [x] APIs HTTP de perfil e chamados integradas ao frontend.
- [x] Painel gerencial e atualização de status.
- [x] Foto de perfil e integração S3.
- [x] Domínios personalizados e integração WebSocket.
- [x] Assistente IA com recuperação de contexto demonstrada.
- [ ] Finalizar anexos de imagens nas solicitações, incluindo validação, armazenamento e visualização autorizada.
- [ ] Revisar a interface de perfil.
- [ ] Documentar integralmente o agente Strands, memória e ferramenta de horário.
- [ ] Versionar fontes do backend e infraestrutura como código, sem segredos.
- [ ] Adicionar testes automatizados e ambientes isolados de desenvolvimento.

Os itens futuros incluem tanto pendências identificadas quanto melhorias recomendadas para manutenção do projeto.

## Contribuição

1. Leia este README e os serviços relevantes em `src/services/`.
2. Crie uma branch a partir de `main` (`git switch -c feat/nome-da-funcionalidade`).
3. Preserve os contratos das APIs e a identidade visual da aplicação.
4. Execute o build e os testes manuais pertinentes.
5. Abra um pull request descrevendo alterações, testes, impactos na AWS e eventuais migrações.

Sugestões de prefixos de commits: `feat:`, `fix:`, `docs:`, `refactor:` e `test:`.

## Referências

- [React](https://react.dev/)
- [Vite](https://vite.dev/)
- [AWS Amplify](https://docs.aws.amazon.com/amplify/)
- [Amazon Cognito](https://docs.aws.amazon.com/cognito/)
- [API Gateway](https://docs.aws.amazon.com/apigateway/)
- [AWS Lambda](https://docs.aws.amazon.com/lambda/)
- [Gemini API](https://ai.google.dev/gemini-api/docs)
- [Strands Agents](https://strandsagents.com/)

## Autor e licença

Desenvolvido por **Luiz Eduardo de Almeida Rodrigues** — [LuizEdu-AR](https://github.com/LuizEdu-AR), no contexto acadêmico da UFERSA.

Não há arquivo `LICENSE` na estrutura consultada. Consulte o responsável pelo repositório antes de redistribuir ou reutilizar o código fora do projeto.
