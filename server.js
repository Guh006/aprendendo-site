const express = require("express");
const cors = require("cors");
const { createClient } = require("@supabase/supabase-js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
const JWT_SECRET = process.env.JWT_SECRET || "change_this_secret_in_production";
const INITIAL_ADMIN_USERNAME = process.env.INITIAL_ADMIN_USERNAME;
const INITIAL_ADMIN_PASSWORD = process.env.INITIAL_ADMIN_PASSWORD;
const USE_SUPABASE = Boolean(SUPABASE_URL && SUPABASE_KEY);
const LOCAL_USERS_PATH = path.join(__dirname, "users.json");

const supabase = USE_SUPABASE
  ? createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: false }
    })
  : null;

function normalizeDbUser(user) {
  if (!user) return null;

  return {
    username: user.username,
    password: user.password,
    canAccessMenu:
      user.canAccessMenu ??
      user.canaccessmenu ??
      user.can_access_menu ??
      false,
    manageUsers:
      user.manageUsers ??
      user.manageusers ??
      user.manage_users ??
      false
  };
}

function sanitizeUser(user) {
  return {
    username: user.username,
    canAccessMenu: user.canAccessMenu,
    manageUsers: user.manageUsers
  };
}

function createToken(user) {
  return jwt.sign(
    {
      username: user.username,
      canAccessMenu: user.canAccessMenu,
      manageUsers: user.manageUsers
    },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.replace("Bearer ", "");

  if (!token) {
    return res.status(401).json({ error: "Token não fornecido." });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Token inválido." });
  }
}

function loadLocalUsers() {
  try {
    if (!fs.existsSync(LOCAL_USERS_PATH)) {
      return [];
    }

    const content = fs.readFileSync(LOCAL_USERS_PATH, "utf8");
    const users = JSON.parse(content || "[]");
    return Array.isArray(users) ? users : [];
  } catch {
    return [];
  }
}

function saveLocalUsers(users) {
  fs.writeFileSync(LOCAL_USERS_PATH, JSON.stringify(users, null, 2), "utf8");
}

function isBcryptHash(value) {
  return typeof value === "string" && value.startsWith("$2a$");
}

async function comparePasswords(password, storedPassword) {
  if (isBcryptHash(storedPassword)) {
    return bcrypt.compare(password, storedPassword);
  }

  return password === storedPassword;
}

async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

async function findLocalUser(username) {
  const users = loadLocalUsers();
  return users.find(user => user.username === username) || null;
}

async function listLocalUsers() {
  const users = loadLocalUsers();
  return users.map(user => ({
    username: user.username,
    canAccessMenu: Boolean(user.canAccessMenu),
    manageUsers: Boolean(user.manageUsers)
  }));
}

async function createLocalUser(user) {
  const users = loadLocalUsers();
  if (users.some(existing => existing.username === user.username)) {
    throw new Error("Este usuário já existe.");
  }

  const newUser = {
    username: user.username,
    password: await hashPassword(user.password),
    canAccessMenu: Boolean(user.canAccessMenu),
    manageUsers: Boolean(user.manageUsers)
  };

  users.push(newUser);
  saveLocalUsers(users);
  return newUser;
}

async function updateLocalUser(username, payload) {
  const users = loadLocalUsers();
  const index = users.findIndex(user => user.username === username);
  if (index === -1) {
    throw new Error("Usuário não encontrado.");
  }

  if (typeof payload.password === "string" && payload.password.trim().length > 0) {
    users[index].password = await hashPassword(payload.password.trim());
  }
  if (typeof payload.canAccessMenu === "boolean") {
    users[index].canAccessMenu = payload.canAccessMenu;
  }
  if (typeof payload.manageUsers === "boolean") {
    users[index].manageUsers = payload.manageUsers;
  }

  saveLocalUsers(users);
}

async function deleteLocalUser(username) {
  const users = loadLocalUsers();
  const filtered = users.filter(user => user.username !== username);
  saveLocalUsers(filtered);
}

async function findUser(username) {
  if (USE_SUPABASE) {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .ilike("username", username)
      .single();

    if (error) {
      if (error.code === "PGRST116" || error.message?.includes("No rows found")) {
        return null;
      }
      throw new Error(error.message);
    }

    return normalizeDbUser(data);
  }

  return findLocalUser(username);
}

async function listUsers() {
  if (USE_SUPABASE) {
    const { data, error } = await supabase
      .from("users")
      .select("*");

    if (error) {
      throw new Error(error.message);
    }

    return data.map(normalizeDbUser);
  }

  return listLocalUsers();
}

async function createUser(user) {
  if (USE_SUPABASE) {
    let passwordValue = user.password;
    if (!isBcryptHash(passwordValue)) {
      passwordValue = await hashPassword(passwordValue);
    }

    const insertPayload = {
      username: user.username,
      password: passwordValue,
      canaccessmenu: Boolean(user.canAccessMenu),
      manageusers: Boolean(user.manageUsers)
    };

    const { error } = await supabase.from("users").insert([insertPayload]);
    if (error) {
      throw new Error(error.message);
    }
    return normalizeDbUser(insertPayload);
  }

  return createLocalUser(user);
}

async function updateUser(username, payload) {
  if (USE_SUPABASE) {
    const updatePayload = { ...payload };
    if (typeof updatePayload.password === "undefined") {
      delete updatePayload.password;
    }
    if (typeof updatePayload.password === "string" && updatePayload.password.trim().length > 0) {
      updatePayload.password = await hashPassword(updatePayload.password.trim());
    }
    if (typeof updatePayload.canAccessMenu !== "undefined") {
      updatePayload.canaccessmenu = Boolean(updatePayload.canAccessMenu);
      delete updatePayload.canAccessMenu;
    }
    if (typeof updatePayload.manageUsers !== "undefined") {
      updatePayload.manageusers = Boolean(updatePayload.manageUsers);
      delete updatePayload.manageUsers;
    }

    const { error } = await supabase
      .from("users")
      .update(updatePayload)
      .eq("username", username);

    if (error) {
      throw new Error(error.message);
    }
    return;
  }

  return updateLocalUser(username, payload);
}

async function deleteUser(username) {
  if (USE_SUPABASE) {
    const { error } = await supabase.from("users").delete().eq("username", username);
    if (error) {
      throw new Error(error.message);
    }
    return;
  }

  return deleteLocalUser(username);
}

async function ensureInitialAdmin() {
  if (!INITIAL_ADMIN_USERNAME || !INITIAL_ADMIN_PASSWORD) {
    return;
  }

  const existing = await findUser(INITIAL_ADMIN_USERNAME);
  if (!existing) {
    await createUser({
      username: INITIAL_ADMIN_USERNAME,
      password: INITIAL_ADMIN_PASSWORD,
      canAccessMenu: true,
      manageUsers: true
    });
    console.log(`Admin inicial criado: ${INITIAL_ADMIN_USERNAME}`);
    return;
  }

  const correctHash = await hashPassword(INITIAL_ADMIN_PASSWORD);
  if (existing.password !== correctHash) {
    await updateUser(INITIAL_ADMIN_USERNAME, {
      password: INITIAL_ADMIN_PASSWORD
    });
    console.log(`Senha do admin ${INITIAL_ADMIN_USERNAME} corrigida.`);
  }
}

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.post("/api/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Usuário e senha são necessários." });
  }

  try {
    const user = await findUser(username);
    if (!user) {
      return res.status(401).json({ error: "Usuário ou senha incorretos." });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ error: "Usuário ou senha incorretos." });
    }

    const token = createToken(user);
    return res.json({ user: sanitizeUser(user), token });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.get("/api/users", verifyToken, async (req, res) => {
  if (!req.user.manageUsers) {
    return res.status(403).json({ error: "Acesso negado." });
  }

  try {
    const users = await listUsers();
    res.json(users.map(sanitizeUser));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/users", verifyToken, async (req, res) => {
  if (!req.user.manageUsers) {
    return res.status(403).json({ error: "Acesso negado." });
  }

  const { username, password, canAccessMenu, manageUsers } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Usuário e senha são obrigatórios." });
  }

  try {
    const existing = await findUser(username);
    if (existing) {
      return res.status(409).json({ error: "Este usuário já existe." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      username,
      password: hashedPassword,
      canAccessMenu: Boolean(canAccessMenu),
      manageUsers: Boolean(manageUsers)
    };

    await createUser(newUser);
    res.status(201).json(sanitizeUser(newUser));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/users/:username", verifyToken, async (req, res) => {
  if (!req.user.manageUsers) {
    return res.status(403).json({ error: "Acesso negado." });
  }

  const { username } = req.params;
  const { password, canAccessMenu, manageUsers } = req.body;

  try {
    const updates = {};
    if (typeof password === "string" && password.trim().length > 0) {
      updates.password = await bcrypt.hash(password.trim(), 10);
    }
    if (typeof canAccessMenu === "boolean") {
      updates.canAccessMenu = canAccessMenu;
    }
    if (typeof manageUsers === "boolean") {
      updates.manageUsers = manageUsers;
    }

    await updateUser(username, updates);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/users/:username", verifyToken, async (req, res) => {
  if (!req.user.manageUsers) {
    return res.status(403).json({ error: "Acesso negado." });
  }

  try {
    await deleteUser(req.params.username);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Rota catch-all para servir o index.html (SPA)
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

async function startServer() {
  try {
    await ensureInitialAdmin();
    app.listen(PORT, () => {
      console.log(`Servidor iniciado em http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Falha ao iniciar o servidor:", error.message);
    process.exit(1);
  }
}

startServer();
