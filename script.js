var currentUser = null;
var users = [
    { username: "admin", password: "admin123", canAccessMenu: true, manageUsers: true },
    { username: "guh", password: "1234", canAccessMenu: true, manageUsers: false }
];

var loginPanel = document.getElementById("loginPanel");
var mainPanel = document.getElementById("mainPanel");
var loginUser = document.getElementById("loginUser");
var loginPassword = document.getElementById("loginPassword");
var loginStatus = document.getElementById("loginStatus");
var logoutBtn = document.getElementById("logoutBtn");
var titulo = document.getElementById("titulo");
var descricao = document.getElementById("descricao");
var menu = document.getElementById("menu");
var menuToggle = document.getElementById("menuToggle");
var menuContent = document.getElementById("menuContent");
var adminPanel = document.getElementById("adminPanel");
var newUserLogin = document.getElementById("newUserLogin");
var newUserPassword = document.getElementById("newUserPassword");
var newUserMenuAccess = document.getElementById("newUserMenuAccess");
var newUserManageUsers = document.getElementById("newUserManageUsers");
var addUserButton = document.getElementById("addUserButton");
var adminStatus = document.getElementById("adminStatus");
var userList = document.getElementById("userList");

function renderUserList() {
    userList.innerHTML = users
        .map(function (user, index) {
            var label = user.manageUsers ? "Admin" : "Usuário";
            var menuAccess = user.canAccessMenu ? "Sim" : "Não";
            return "<div class='user-card'>" +
                "<div><strong>" + user.username + "</strong><p>Menu: " + menuAccess + " • " + label + "</p></div>" +
                "<div class='user-actions'>" +
                "<button class='edit-btn' data-index='" + index + "'><i class='fas fa-edit'></i> Editar</button>" +
                "<button class='delete-btn' data-index='" + index + "'><i class='fas fa-trash'></i> Remover</button>" +
                "</div>" +
                "</div>";
        })
        .join("");
}

function updateUIForUser() {
    menuContent.style.display = "none";
    if (!currentUser) {
        loginPanel.style.display = "block";
        mainPanel.style.display = "none";
        fetchLoginFocus();
        return;
    }

    loginPanel.style.display = "none";
    mainPanel.style.display = "block";
    titulo.innerHTML = "<i class='fas fa-user-circle'></i> Bem-vindo, " + currentUser.username + "!";
    descricao.textContent = currentUser.canAccessMenu ? "Abra o menu para navegar pelas opções." : "Você não tem permissão para acessar o menu.";
    menuToggle.style.display = currentUser.canAccessMenu ? "inline-flex" : "none";
    adminPanel.style.display = currentUser.manageUsers ? "block" : "none";
    if (currentUser.manageUsers) {
        renderUserList();
    }
}

function fetchLoginFocus() {
    loginUser.focus();
}

function login() {
    var username = loginUser.value.trim();
    var password = loginPassword.value.trim();
    var matchingUser = users.find(function (user) {
        return user.username === username && user.password === password;
    });

    if (!matchingUser) {
        loginStatus.textContent = "Usuário ou senha incorretos.";
        loginStatus.style.color = "#d23c3c";
        return;
    }

    currentUser = matchingUser;
    loginStatus.textContent = "";
    loginUser.value = "";
    loginPassword.value = "";
    updateUIForUser();
}

function logout() {
    currentUser = null;
    menu.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", false);
    menu.setAttribute("aria-hidden", true);
    menuToggle.innerHTML = "<i class='fas fa-bars'></i> Menu";
    loginStatus.textContent = "";
    adminStatus.textContent = "";
    loginUser.value = "";
    loginPassword.value = "";
    updateUIForUser();
}

function addUser() {
    var username = newUserLogin.value.trim();
    var password = newUserPassword.value.trim();
    var canAccessMenu = newUserMenuAccess.checked;
    var manageUsers = newUserManageUsers.checked;

    if (!username || !password) {
        adminStatus.textContent = "Informe usuário e senha para criar a conta.";
        adminStatus.style.color = "#d23c3c";
        return;
    }

    if (users.some(function (user) { return user.username === username; })) {
        adminStatus.textContent = "Este usuário já existe.";
        adminStatus.style.color = "#d23c3c";
        return;
    }

    users.push({ username: username, password: password, canAccessMenu: canAccessMenu, manageUsers: manageUsers });
    newUserLogin.value = "";
    newUserPassword.value = "";
    newUserMenuAccess.checked = true;
    newUserManageUsers.checked = false;
    adminStatus.textContent = "Usuário adicionado com sucesso.";
    adminStatus.style.color = "#2f7a31";
    renderUserList();
}

function editUser(index) {
    var user = users[index];
    var newMenuAccess = confirm("Permitir acesso ao menu para " + user.username + "? (Atualmente: " + (user.canAccessMenu ? "Sim" : "Não") + ")");
    var newManageUsers = confirm("Permitir gerenciar usuários para " + user.username + "? (Atualmente: " + (user.manageUsers ? "Sim" : "Não") + ")");

    user.canAccessMenu = newMenuAccess;
    user.manageUsers = newManageUsers;
    adminStatus.textContent = "Permissões de " + user.username + " atualizadas.";
    adminStatus.style.color = "#2f7a31";
    renderUserList();
}

function deleteUser(index) {
    var user = users[index];
    if (confirm("Tem certeza que deseja remover o usuário " + user.username + "?")) {
        users.splice(index, 1);
        adminStatus.textContent = "Usuário " + user.username + " removido.";
        adminStatus.style.color = "#d23c3c";
        renderUserList();
    }
}

document.getElementById("loginButton").addEventListener("click", login);
loginPassword.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        login();
    }
});
document.getElementById("loginUser").addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        login();
    }
});
logoutBtn.addEventListener("click", logout);
addUserButton.addEventListener("click", addUser);

menuToggle.addEventListener("click", function () {
    var isOpen = menu.classList.toggle("menu-open");
    menuToggle.setAttribute("aria-expanded", isOpen);
    menu.setAttribute("aria-hidden", !isOpen);
    menuToggle.innerHTML = isOpen ? "<i class='fas fa-times'></i> Fechar menu" : "<i class='fas fa-bars'></i> Menu";
});

document.querySelectorAll(".menu-item").forEach(function (item) {
    item.addEventListener("click", function () {
        menu.classList.remove("menu-open");
        menuToggle.setAttribute("aria-expanded", false);
        menu.setAttribute("aria-hidden", true);
        menuToggle.innerHTML = "<i class='fas fa-bars'></i> Menu";

        var section = item.dataset.section;
        if (section === "inicio") {
            menuContent.innerHTML = "<h2><i class='fas fa-home'></i> Início</h2><p>Aqui está o começo da sua jornada. Seja bem-vindo ao site interativo!</p>";
        } else if (section === "sobre") {
            menuContent.innerHTML = "<h2><i class='fas fa-info-circle'></i> Sobre</h2><p>Eu criei este login para proteger o menu e mostrar permissões por usuário.</p>";
        } else if (section === "servicos") {
            menuContent.innerHTML = "<h2><i class='fas fa-cogs'></i> Serviços</h2><p>Design moderno, interação rápida e experiência personalizada para quem visita o site.</p>";
        } else if (section === "projetos") {
            menuContent.innerHTML = "<h2><i class='fas fa-project-diagram'></i> Projetos</h2><p>Veja ideias, animações e páginas criativas que podem ser feitas com HTML, CSS e JavaScript.</p>";
        } else if (section === "contato") {
            menuContent.innerHTML = "<h2><i class='fas fa-envelope'></i> Contato</h2><p>Escolha uma forma de entrar em contato comigo:</p><ul class='contact-list'><li><i class='fab fa-instagram'></i> Instagram: <a href='https://instagram.com/guh._mello' target='_blank'>@guh._mello</a></li><li><i class='fab fa-whatsapp'></i> WhatsApp: <a href='https://wa.me/5544998910963' target='_blank'>+55 44 99891-0963</a></li></ul>";
        }
        menuContent.style.display = "block";
    });
});

// Event delegation for edit and delete buttons
userList.addEventListener("click", function (event) {
    if (event.target.classList.contains("edit-btn") || event.target.closest(".edit-btn")) {
        var index = event.target.dataset.index || event.target.closest(".edit-btn").dataset.index;
        editUser(parseInt(index));
    } else if (event.target.classList.contains("delete-btn") || event.target.closest(".delete-btn")) {
        var index = event.target.dataset.index || event.target.closest(".delete-btn").dataset.index;
        deleteUser(parseInt(index));
    }
});

window.addEventListener("DOMContentLoaded", function () {
    updateUIForUser();
    fetchLoginFocus();
});