# Meu Site - Login Seguro

Projeto web com login, painel administrativo e persistência de usuários usando backend.

## Funcionalidades

- **Login protegido** com backend
- **Persistência real de usuários** no Supabase
- **Painel admin** para criar, editar e remover contas
- **Controle de acesso** ao menu por usuário
- **Design responsivo e moderno**

## Como rodar localmente

Antes de começar, instale o Node.js e o NPM no seu computador.

1. Abra o terminal na pasta do projeto:
   ```bash
   cd "c:\Users\Guh\Desktop\aprendendo"
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Crie um arquivo `.env` na pasta do projeto com as variáveis abaixo (ou copie de `.env.example`).
4. Inicie o servidor:
   ```bash
   npm start
   ```
5. Acesse no navegador:
   ```
   http://localhost:3000
   ```

## Usuário inicial local

O servidor cria automaticamente o usuário administrador `Guh006` com a senha `Odrigues06@` quando não há um admin existente.

## Configuração de ambiente local

Crie um arquivo `.env` com:
```ini
INITIAL_ADMIN_USERNAME=Guh006
INITIAL_ADMIN_PASSWORD=Odrigues06@
JWT_SECRET=uma_senha_secreta_local
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```

## Inicialização do banco de dados

Este projeto não cria automaticamente usuários padrão. Depois de configurar o Supabase, crie um usuário administrador manualmente no painel ou com o SQL abaixo:

```sql
insert into users (username, password, canAccessMenu, manageUsers)
values ('admin', '$2a$10$PASTE_HASH_AQUI', true, true);
```

> O valor `password` deve ser um hash bcrypt. Para gerar um hash seguro, use uma ferramenta confiável ou um script local.

## Estrutura do projeto

```
/
├── index.html      # Página principal
├── styles.css      # Estilos CSS
├── script.js       # Frontend com chamadas à API
├── server.js       # Backend Express com Supabase
├── users.json      # Arquivo legado não usado em produção
├── package.json    # Dependências e scripts
└── README.md       # Documentação
```

## Publicar online

Para deixar online em Vercel com persistência verdadeira, use **Supabase** como banco de dados.

> Atenção: o modo local usa `users.json` e serve apenas para testes no seu computador. Para que as alterações do admin fiquem salvas e visíveis para todos, você precisa publicar no Vercel e conectar o projeto ao Supabase.

## Publicar online

Para deixar online em Vercel com persistência verdadeira, use **Supabase** como banco de dados.

> Atenção: o modo local usa `users.json` e serve apenas para testes no seu computador. Para que as alterações do admin fiquem salvas e visíveis para todos, você precisa publicar no Vercel e conectar o projeto ao Supabase.

### Passo 1: Preparar o repositório Git

1. Instale o Git se não tiver: https://git-scm.com
2. No terminal, dentro da pasta do projeto:
   ```bash
   cd c:\Users\Guh\Desktop\aprendendo
   git init
   git add .
   git commit -m "Initial commit"
   ```

### Passo 2: Criar conta no GitHub

1. Acesse: https://github.com
2. Crie uma conta gratuita
3. Clique em **"New repository"**
4. Nome: `aprendendo-site` (ou qualquer nome)
5. **Não marque** "Add a README file"
6. Clique em **"Create repository"**

### Passo 3: Enviar código para GitHub

No terminal:
```bash
git remote add origin https://github.com/SEU_USERNAME/aprendendo-site.git
git push -u origin main
```

> Substitua `SEU_USERNAME` pelo seu nome de usuário do GitHub

### Passo 4: Criar conta no Vercel

1. Acesse: https://vercel.com
2. Faça login com GitHub
3. Clique em **"New Project"**
4. Selecione o repositório `aprendendo-site`

### Passo 5: Configurar variáveis de ambiente no Vercel

Na seção **"Environment Variables"**, adicione:

- `SUPABASE_URL` = `COLE_AQUI_SEU_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` = `COLE_AQUI_SUA_SERVICE_ROLE_KEY`
- `JWT_SECRET` = `supersecretlocal` (ou uma senha forte)
- `INITIAL_ADMIN_USERNAME` = `Guh006`
- `INITIAL_ADMIN_PASSWORD` = `Odrigues06@`

### Passo 6: Fazer deploy

1. Clique em **"Deploy"**
2. Aguarde (2-3 minutos)
3. Quando terminar, clique na URL gerada
4. Faça login com `Guh006` / `Odrigues06@`

### Pronto!

Agora seu site está online e visível para todos. Os usuários criados no admin ficam salvos permanentemente no Supabase.

---

## Se tiver problemas

- **Erro no deploy**: Verifique se todas as variáveis de ambiente estão configuradas
- **Login não funciona**: Confirme se o Supabase tem a tabela `users` criada
- **Site não carrega**: Aguarde alguns minutos após o deploy

---

## Atualizar o site

Quando fizer mudanças no código:

```bash
git add .
git commit -m "Minha atualização"
git push
```

O Vercel vai fazer deploy automático!

### Observação importante

- O `server.js` agora usa Supabase e JWT para autenticar e criar usuários com hash de senha.
- Isso significa que seus dados do admin ficam realmente salvos no banco do Supabase.
- O Vercel não mantém `users.json` de forma confiável; por isso não usamos esse arquivo em produção.

## Observações

- O backend agora é seguro e compatível com Vercel.
- Se quiser, posso criar também o script SQL exato de criação da tabela no Supabase.
