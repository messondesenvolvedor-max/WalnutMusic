document.addEventListener("DOMContentLoaded", () => {

    const entrar = document.getElementById("btnEntrar");
    const criarConta = document.getElementById("btnCriarConta");
    const comecar = document.getElementById("btnComecar");

    if (entrar) {
        entrar.addEventListener("click", () => {
            window.location.href = "login.html";
        });
    }

    if (criarConta) {
        criarConta.addEventListener("click", () => {
            window.location.href = "cadastro.html";
        });
    }

    if (comecar) {
        comecar.addEventListener("click", () => {
            window.location.href = "login.html";
        });
    }

});