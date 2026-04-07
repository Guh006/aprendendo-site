# Deploy no Vercel - Guia Rápido

## ✅ Pré-requisitos

- Projeto funcionando localmente
- Conta no GitHub
- Conta no Vercel (gratuita)

## 📋 Passos

### 1. Preparar Git
```bash
cd c:\Users\Guh\Desktop\aprendendo
git init
git add .
git commit -m "Initial commit"
```

### 2. Criar repositório no GitHub
1. Acesse https://github.com
2. **New repository**
3. Nome: `aprendendo-site`
4. **Não marque** "Add a README file"
5. **Create repository**

### 3. Enviar código
```bash
git remote add origin https://github.com/SEU_USERNAME/aprendendo-site.git
git push -u origin main
```

### 4. Deploy no Vercel
1. Acesse https://vercel.com
2. **Login com GitHub**
3. **New Project**
4. Selecione `aprendendo-site`
5. **Environment Variables**:
   - `SUPABASE_URL` = `COLE_AQUI_SEU_SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY` = `COLE_AQUI_SUA_SERVICE_ROLE_KEY`
   - `JWT_SECRET` = `supersecretlocal`
   - `INITIAL_ADMIN_USERNAME` = `Guh006`
   - `INITIAL_ADMIN_PASSWORD` = `Odrigues06@`
6. **Deploy**

### 5. Acessar
- URL gerada pelo Vercel
- Login: `Guh006` / `Odrigues06@`

## 🔄 Atualizações futuras

```bash
git add .
git commit -m "Atualização"
git push
```

O Vercel faz deploy automático!

## 🚨 Problemas comuns

- **Variáveis não configuradas**: Deploy falha
- **Tabela não existe**: Login não funciona
- **Git não instalado**: Use https://git-scm.com

## 📞 Suporte

Se der erro, me envie a mensagem completa do Vercel.