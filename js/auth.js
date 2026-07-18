// =====================
// CADASTRO
// =====================

const btnCadastro = document.getElementById("btnCadastro");

if(btnCadastro){

    btnCadastro.addEventListener("click", async ()=>{

        const nome = document.getElementById("nome").value.trim();

        const email = document.getElementById("email").value.trim();

        const senha = document.getElementById("senha").value;

        const confirmarSenha = document.getElementById("confirmarSenha").value;

        if(nome === ""){

            alert("Digite seu nome.");

            return;

        }

        if(email === ""){

            alert("Digite seu e-mail.");

            return;

        }

        if(senha.length < 6){

            alert("A senha deve possuir pelo menos 6 caracteres.");

            return;

        }

        if(senha !== confirmarSenha){

            alert("As senhas não coincidem.");

            return;

        }

        const { error } = await supabase.auth.signUp({

            email,

            password: senha,

            options:{
                data:{
                    nome:nome
                }
            }

        });

        if(error){

            alert(error.message);

            return;

        }

        alert("Conta criada com sucesso!");

        window.location.href="login.html";

    });

}



// =====================
// LOGIN
// =====================

const btnLogin = document.getElementById("btnLogin");

if(btnLogin){

    btnLogin.addEventListener("click", async ()=>{

        const email = document.getElementById("email").value;

        const senha = document.getElementById("senha").value;

        const { error } = await supabase.auth.signInWithPassword({

            email,

            password:senha

        });

        if(error){

            alert(error.message);

            return;

        }

        window.location.href="dashboard.html";

    });

}