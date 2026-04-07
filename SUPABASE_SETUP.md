# Setup Supabase - Passo a Passo

## 1. Criar conta no Supabase

1. Acesse: https://supabase.com
2. Clique em **"Sign Up"** (ou faça login se já tiver conta)
3. Use email e crie uma senha
4. Confirme o email

## 2. Criar um novo projeto

1. No dashboard, clique em **"New Project"**
2. Escolha um nome (ex: `aprendendo-site`)
3. Defina uma senha de banco de dados (anote essa senha)
4. Escolha região mais próxima (ex: `South America - São Paulo`)
5. Clique em **"Create new project"**
6. Aguarde (pode levar 2-3 minutos)

## 3. Copiar as chaves

Quando o projeto estiver pronto:

1. No painel esquerdo, clique em **"Project Settings"** (engrenagem/gear icon)
2. Clique em **"API"**
3. Copie:
   - **Project URL** → `SUPABASE_URL`
   - **Project API Key (service_role)** → `SUPABASE_SERVICE_ROLE_KEY`

## 4. Criar a tabela de usuários

1. No painel esquerdo, clique em **"SQL Editor"**
2. Clique em **"New Query"**
3. Cole o SQL abaixo exatamente como está:

```sql
create table users (
  id uuid default uuid_generate_v4() primary key,
  username text not null unique,
  password text not null,
  canAccessMenu boolean not null default true,
  manageUsers boolean not null default false,
  created_at timestamp with time zone default timezone('utc', now())
);

-- Criar um índice para buscas rápidas
create index on users (username);

-- Alterar as permissões para permitir inserts
alter table users enable row level security;
```

4. Clique em **"Run"** (botão azul no canto direito)
5. Espere aparecer "Success"

## 5. Adicionar o primeiro admin

1. No SQL Editor, crie uma **nova query**
2. Cole exatamente isto:

```sql
insert into users (username, password, canAccessMenu, manageUsers)
values ('Guh006', '$2a$10$TZ9fF.2yyIqr5jZtYOyN7utamLzUu.pIB5bQw9vg8Xfr3jQfF8KT.', true, true);
```

3. Clique em **"Run"**
4. Espere "Success"

> **Nota:** Este é o hash bcrypt da senha `Odrigues06@`. Ele já está gerado e pronto para usar.

## 6. Configurar no projeto local

1. Abra o arquivo `c:\Users\Guh\Desktop\aprendendo\.env`
2. Substitua os campos vazios:

```
SUPABASE_URL=https://XXX.supabase.co
SUPABASE_SERVICE_ROLE_KEY=cole_aqui_a_chave
JWT_SECRET=supersecretlocal
INITIAL_ADMIN_USERNAME=Guh006
INITIAL_ADMIN_PASSWORD=Odrigues06@
```

Onde:
- `SUPABASE_URL` = Project URL do passo 3
- `SUPABASE_SERVICE_ROLE_KEY` = API Key (service_role) do passo 3

## 7. Testar localmente

1. Abra o Terminal na pasta `c:\Users\Guh\Desktop\aprendendo`
2. Execute:
   ```
   npm install
   npm start
   ```
3. Acesse: `http://localhost:3000`
4. Faça login:
   - Usuário: `Guh006`
   - Senha: `Odrigues06@`
5. Crie novos usuários pelo painel admin
6. Feche e relogue → os usuários continuarão salvos no Supabase ✓

## 8. Deploy no Vercel (público)

Depois que tudo funcionar localmente:

1. Acesse: https://vercel.com
2. Faça login com GitHub ou crie conta
3. Clique em **"New Project"**
4. Conecte seu repositório Git
5. Na seção **"Environment Variables"**, adicione:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY` 
   - `JWT_SECRET=supersecretlocal` (ou outra senha forte)
   - `INITIAL_ADMIN_USERNAME=Guh006`
   - `INITIAL_ADMIN_PASSWORD=Odrigues06@`
6. Clique em **"Deploy"**
7. Após terminar, acesse a URL do seu site (ex: `https://aprendendo-site.vercel.app`)

## Pronto!

Agora seu site estará:
- ✓ Online e visível para todos
- ✓ Com login seguro (`Guh006` / `Odrigues06@`)
- ✓ Persistência real: usuários criados ficam salvos
- ✓ Dados compartilhados entre todos que acessarem

---

## Se tiver dúvidas

- Mensagem de erro no Supabase? Cole exatamente como está o SQL
- Servidor não conecta? Verifica se `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` estão preenchidos no `.env`
- Deploy no Vercel falha? Confirma que as variáveis estão configuradas lá também
