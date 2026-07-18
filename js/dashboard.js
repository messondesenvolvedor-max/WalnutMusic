// ===========================
// ELEMENTOS DA PÁGINA
// ===========================

const arquivo = document.getElementById("arquivo");
const enviar = document.getElementById("enviar");
const lista = document.getElementById("listaMusicas");
const logout = document.getElementById("logout");

const player = document.getElementById("player");
const tituloAtual = document.getElementById("tituloAtual");
const statusMusica = document.getElementById("status");
const pesquisa = document.getElementById("pesquisa");
const menuInicio = document.getElementById("menuInicio");
const menuMusicas = document.getElementById("menuMusicas");
const menuFavoritas = document.getElementById("menuFavoritas");
const menuPlaylists = document.getElementById("menuPlaylists");
const menuUpload = document.getElementById("menuUpload");
const totalMusicas = document.getElementById("totalMusicas");
const totalFavoritas = document.getElementById("totalFavoritas");
const areaPlaylists = document.getElementById("areaPlaylists");
const listaPlaylists = document.getElementById("listaPlaylists");
const novaPlaylist = document.getElementById("novaPlaylist");
const tituloLista = document.getElementById("tituloLista");
const modalPlaylist = document.getElementById("modalPlaylist");
const nomePlaylist = document.getElementById("nomePlaylist");
const salvarPlaylist = document.getElementById("salvarPlaylist");
const cancelarPlaylist = document.getElementById("cancelarPlaylist");
const conteudoPlaylist = document.getElementById("conteudoPlaylist");
const nomePlaylistAtual = document.getElementById("nomePlaylistAtual");
const listaMusicasPlaylist = document.getElementById("listaMusicasPlaylist");
const adicionarMusicaPlaylist = document.getElementById("adicionarMusicaPlaylist");
const modalMusicas = document.getElementById("modalMusicas");
const listaAdicionarMusicas = document.getElementById("listaAdicionarMusicas");
const fecharModalMusicas = document.getElementById("fecharModalMusicas");
const voltarPlaylists = document.getElementById("voltarPlaylists");

let todasMusicas = [];
let favoritas = [];
let modoFavoritas = false;
let playlists = [];
let playlistAtual = null;
let musicasPlaylist = [];

// ===========================
// EVENTOS
// ===========================

logout.addEventListener("click", async () => {

    await supabase.auth.signOut();

    window.location.href = "login.html";

});

enviar.addEventListener("click", uploadMusica);

pesquisa.addEventListener("input", pesquisarMusicas);

menuInicio.addEventListener("click", () => {

    modoFavoritas = false;

    definirMenuAtivo(menuInicio);

    areaPlaylists.style.display = "none";

    tituloLista.style.display = "block";

    lista.style.display = "grid";

    renderizarMusicas(todasMusicas);

});

menuMusicas.addEventListener("click", () => {

    modoFavoritas = false;

    definirMenuAtivo(menuMusicas);

    areaPlaylists.style.display = "none";

    tituloLista.style.display = "block";

    lista.style.display = "grid";

    renderizarMusicas(todasMusicas);

});

menuFavoritas.addEventListener("click", () => {

    definirMenuAtivo(menuFavoritas);

    areaPlaylists.style.display = "none";

    tituloLista.style.display = "block";

    lista.style.display = "grid";

    mostrarFavoritas();

});

menuUpload.addEventListener("click", () => {

    definirMenuAtivo(menuUpload);

    document.querySelector(".upload").scrollIntoView({
        behavior: "smooth"
    });

});

menuPlaylists.addEventListener("click", async () => {

    definirMenuAtivo(menuPlaylists);

    tituloLista.style.display = "none";

    lista.style.display = "none";

    areaPlaylists.style.display = "block";

    await carregarPlaylists();

});

if (novaPlaylist) {

    novaPlaylist.addEventListener("click", () => {

        nomePlaylist.value = "";

        modalPlaylist.classList.add("ativo");

        nomePlaylist.focus();

    });

}
cancelarPlaylist.addEventListener("click", () => {

    modalPlaylist.classList.remove("ativo");

});
salvarPlaylist.addEventListener("click", criarPlaylist);
nomePlaylist.addEventListener("keydown", (e) => {

    if (e.key === "Enter") {

        criarPlaylist();

    }

});

modalPlaylist.addEventListener("click", (e) => {

    if (e.target === modalPlaylist) {

        modalPlaylist.classList.remove("ativo");

    }

});

adicionarMusicaPlaylist.addEventListener("click", abrirModalMusicas);

fecharModalMusicas.addEventListener("click", () => {

    modalMusicas.classList.remove("ativo");

});

modalMusicas.addEventListener("click", (e) => {

    if (e.target === modalMusicas) {

        modalMusicas.classList.remove("ativo");

    }

});
voltarPlaylists.addEventListener("click", () => {

    conteudoPlaylist.style.display = "none";

    listaPlaylists.style.display = "grid";

});


carregarMusicas();

// ===========================
// UPLOAD
// ===========================

async function uploadMusica() {

    if (!arquivo.files.length) {

        alert("Escolha uma música.");

        return;

    }

    const musica = arquivo.files[0];

    const { data: userData } = await supabase.auth.getUser();

    const usuario = userData.user;

    if (!usuario) {

        alert("Faça login novamente.");

        location.href = "login.html";

        return;

    }

    const nomeArquivo =
        `${usuario.id}/${Date.now()}_${musica.name}`;

    const { error: uploadError } =
        await supabase.storage
        .from("musicas")
        .upload(nomeArquivo, musica);

    if (uploadError) {

        alert(uploadError.message);

        return;

    }

    const { error: bancoError } =
        await supabase
        .from("musicas")
        .insert({

            usuario: usuario.id,

            nome: musica.name,

            arquivo: nomeArquivo,

            tamanho: musica.size

        });

    if (bancoError) {

        alert(bancoError.message);

        return;

    }

    alert("Upload concluído!");

    arquivo.value = "";

    carregarMusicas();

}

// ===========================
// CARREGAR MÚSICAS
// ===========================

async function carregarMusicas() {

    lista.innerHTML = "<p>Carregando...</p>";

    const { data: userData } =
        await supabase.auth.getUser();

    const usuario = userData.user;

    if (!usuario) {

        location.href = "login.html";

        return;

    }

    const { data: musicas, error } =
        await supabase
        .from("musicas")
        .select("*")
        .eq("usuario", usuario.id)
        .order("criado_em", {

            ascending: false

        });

    if (error) {

        lista.innerHTML =
            "<p>Erro ao carregar músicas.</p>";

        return;

    }

    todasMusicas = musicas;

    await carregarFavoritos();

    renderizarMusicas(todasMusicas);
    
    atualizarEstatisticas();

}

// ===========================
// CARREGAR PLAYLISTS
// ===========================

async function carregarPlaylists() {

    listaPlaylists.innerHTML = "<p>Carregando playlists...</p>";

    const { data: userData } = await supabase.auth.getUser();

    const usuario = userData.user;

    if (!usuario) {

        window.location.href = "login.html";

        return;

    }

    const { data, error } = await supabase
        .from("playlists")
        .select("*")
        .eq("usuario", usuario.id)
        .order("criado_em", { ascending: false });

    if (error) {

        listaPlaylists.innerHTML = "<p>Erro ao carregar playlists.</p>";

        return;

    }

    playlists = data;

    renderizarPlaylists();

}

// ===========================
// RENDERIZAR PLAYLISTS
// ===========================

function renderizarPlaylists() {

    listaPlaylists.innerHTML = "";

    if (playlists.length === 0) {

        listaPlaylists.innerHTML = `
            <p>
                Você ainda não possui playlists.
            </p>
        `;

        return;

    }

    playlists.forEach(playlist => {

        listaPlaylists.innerHTML += `

<div class="musica">

<div class="info">

<h3>📂 ${playlist.nome}</h3>

<p>Playlist criada por você</p>

<div class="acoes">

<button
class="btnPlay"
onclick="abrirPlaylist('${playlist.id}')">

Abrir

</button>

<button
class="btnExcluir"
onclick="excluirPlaylist('${playlist.id}')">

Excluir

</button>

</div>

</div>

</div>

`;

    });

}

// ===========================
// SALVAR PLAYLIST
// ===========================

async function criarPlaylist() {

    const nome = nomePlaylist.value.trim();

    if (nome === "") {

        alert("Digite um nome para a playlist.");

        return;

    }

    const { data: userData } = await supabase.auth.getUser();

    const usuario = userData.user;

    if (!usuario) {

        window.location.href = "login.html";

        return;

    }

    const { error } = await supabase
        .from("playlists")
        .insert({
            usuario: usuario.id,
            nome: nome
        });

    if (error) {

        alert(error.message);

        return;

    }

    modalPlaylist.classList.remove("ativo");

    nomePlaylist.value = "";

    await carregarPlaylists();

}

    const { data: userData } = await supabase.auth.getUser();

    const usuario = userData.user;

    if (!usuario) {

        window.location.href = "login.html";

        return;

    }

    const { error } = await supabase
        .from("playlists")
        .insert({
            usuario: usuario.id,
            nome: nome.trim()
        });

    if (error) {

        alert(error.message);

        return;

    }

    await carregarPlaylists();

}

// ===========================
// EXCLUIR PLAYLIST
// ===========================

async function excluirPlaylist(id) {

    const confirmar = confirm(
        "Deseja realmente excluir esta playlist?"
    );

    if (!confirmar) return;

    const { error } = await supabase
        .from("playlists")
        .delete()
        .eq("id", id);

    if (error) {

        alert(error.message);

        return;

    }

    await carregarPlaylists();

}

// ===========================
// ABRIR PLAYLIST
// ===========================

async function abrirPlaylist(id) {

    playlistAtual = playlists.find(p => p.id === id);

    if (!playlistAtual) return;

    listaPlaylists.style.display = "none";

    conteudoPlaylist.style.display = "block";

    nomePlaylistAtual.textContent = playlistAtual.nome;

    await carregarMusicasPlaylist();

}

// ===========================
// CARREGAR MÚSICAS DA PLAYLIST
// ===========================

async function carregarMusicasPlaylist() {

    listaMusicasPlaylist.innerHTML =
        "<p>Carregando...</p>";

    const { data, error } = await supabase
        .from("playlist_musicas")
        .select(`
            musica,
            musicas (
                id,
                nome,
                arquivo,
                tamanho
            )
        `)
        .eq("playlist", playlistAtual.id);

    if (error) {

        listaMusicasPlaylist.innerHTML =
            "<p>Erro ao carregar músicas.</p>";

        console.error(error);

        return;

    }

    musicasPlaylist = data;

    renderizarMusicasPlaylist();

}

// ===========================
// RENDERIZAR MÚSICAS DA PLAYLIST
// ===========================

function renderizarMusicasPlaylist() {

    listaMusicasPlaylist.innerHTML = "";

    if (musicasPlaylist.length === 0) {

        listaMusicasPlaylist.innerHTML = `
            <p>
                Esta playlist ainda não possui músicas.
            </p>
        `;

        return;

    }

    musicasPlaylist.forEach(item => {

        const musica = item.musicas;

        const url = supabase.storage
            .from("musicas")
            .getPublicUrl(musica.arquivo)
            .data.publicUrl;

        listaMusicasPlaylist.innerHTML += `

<div class="musica">

<div class="info">

<h3>${musica.nome}</h3>

<p>${(musica.tamanho / 1024 / 1024).toFixed(2)} MB</p>

<div class="acoes">

<button
class="btnPlay"
onclick="reproduzir('${musica.nome}','${url}')">

▶ Ouvir

</button>

<button
class="btnExcluir"
onclick="removerDaPlaylist('${item.id}')">

❌ Remover

</button>

</div>

</div>

</div>

`;

    });

}

// ===========================
// MODAL ADICIONAR MÚSICAS
// ===========================

async function abrirModalMusicas() {

    modalMusicas.classList.add("ativo");

    listaAdicionarMusicas.innerHTML = "";

    const idsExistentes = musicasPlaylist.map(item => item.musica);

    const disponiveis = todasMusicas.filter(musica =>
        !idsExistentes.includes(musica.id)
    );

    if (disponiveis.length === 0) {

        listaAdicionarMusicas.innerHTML = `
            <p>
                Todas as músicas da biblioteca já estão nesta playlist.
            </p>
        `;

        return;

    }

    disponiveis.forEach(musica => {

        listaAdicionarMusicas.innerHTML += `

<div class="musica">

<div class="info">

<h3>${musica.nome}</h3>

<p>${(musica.tamanho / 1024 / 1024).toFixed(2)} MB</p>

<div class="acoes">

<button
class="btnPlay"
onclick="adicionarNaPlaylist('${musica.id}')">

➕ Adicionar

</button>

</div>

</div>

</div>

`;

    });

}

// ===========================
// ADICIONAR À PLAYLIST
// ===========================

async function adicionarNaPlaylist(idMusica) {

    const { error } = await supabase
        .from("playlist_musicas")
        .insert({
            playlist: playlistAtual.id,
            musica: idMusica
        });

    if (error) {

        alert(error.message);

        return;

    }

    modalMusicas.classList.remove("ativo");

    await carregarMusicasPlaylist();

}

// ===========================
// REMOVER DA PLAYLIST
// ===========================

async function removerDaPlaylist(id) {

    const confirmar = confirm(
        "Deseja remover esta música da playlist?"
    );

    if (!confirmar) return;

    const { error } = await supabase
        .from("playlist_musicas")
        .delete()
        .eq("id", id);

    if (error) {

        alert(error.message);

        return;

    }

    await carregarMusicasPlaylist();

}

// ===========================
// CARREGAR FAVORITOS
// ===========================

async function carregarFavoritos() {

    const { data: userData } = await supabase.auth.getUser();

    const usuario = userData.user;

    if (!usuario) return;

    const { data, error } = await supabase
        .from("favoritos")
        .select("musica")
        .eq("usuario", usuario.id);

    if (error) {
        console.error(error);
        return;
    }

    favoritas = data.map(item => item.musica);

}

// ===========================
// PESQUISA
// ===========================

function pesquisarMusicas() {

    const texto = pesquisa.value
        .toLowerCase()
        .trim();

    const base = modoFavoritas
        ? todasMusicas.filter(musica =>
            favoritas.includes(musica.id)
        )
        : todasMusicas;

    const resultado = base.filter(musica =>
        musica.nome
            .toLowerCase()
            .includes(texto)
    );

    renderizarMusicas(resultado);

}

// ===========================
// MENU ATIVO
// ===========================

function definirMenuAtivo(menu){

    [
        menuInicio,
        menuMusicas,
        menuFavoritas,
        menuPlaylists,
        menuUpload
    ].forEach(item => item.classList.remove("ativo"));

    menu.classList.add("ativo");

}

// ===========================
// MOSTRAR FAVORITAS
// ===========================

function mostrarFavoritas() {

    modoFavoritas = true;

    const musicasFavoritas = todasMusicas.filter(musica =>
        favoritas.includes(musica.id)
    );

    renderizarMusicas(musicasFavoritas);

}

// ===========================
// ESTATÍSTICAS
// ===========================

function atualizarEstatisticas(){

    totalMusicas.textContent = todasMusicas.length;

    totalFavoritas.textContent = favoritas.length;

}

// ===========================
// RENDERIZAR MÚSICAS
// ===========================

function renderizarMusicas(musicas){

    lista.innerHTML = "";

    if(musicas.length === 0){

        lista.innerHTML = "<p>Nenhuma música encontrada.</p>";

        return;

    }

    musicas.forEach(musica=>{

        const url = supabase.storage
            .from("musicas")
            .getPublicUrl(musica.arquivo)
            .data.publicUrl;

        lista.innerHTML += `

<div class="musica">

<img
class="capa"
src="https://placehold.co/400x400/1f2937/FFFFFF?text=🎵"
alt="Capa">

<div class="info">

<h3>${musica.nome}</h3>

<p>${(musica.tamanho / 1024 / 1024).toFixed(2)} MB</p>

<div class="acoes">

<button
class="btnPlay"
onclick="reproduzir('${musica.nome}','${url}')">

▶ Ouvir

</button>

<button
class="btnFavorito"
onclick="favoritarMusica('${musica.id}')">

${favoritas.includes(musica.id) ? "❤️" : "🤍"}

</button>

<button
class="btnExcluir"
onclick="excluirMusica('${musica.id}','${musica.arquivo}')">

🗑 Excluir

</button>

</div>

</div>

</div>

`;

    });

}

// ===========================
// FAVORITOS
// ===========================

async function favoritarMusica(idMusica) {

    const { data: userData } = await supabase.auth.getUser();

    const usuario = userData.user;

    if (!usuario) return;

    if (favoritas.includes(idMusica)) {

        await supabase
            .from("favoritos")
            .delete()
            .eq("usuario", usuario.id)
            .eq("musica", idMusica);

    } else {

        await supabase
            .from("favoritos")
            .insert({
                usuario: usuario.id,
                musica: idMusica
            });

    }

    await carregarFavoritos();
    atualizarEstatisticas();

    if (modoFavoritas) {

        mostrarFavoritas();

    } else {

        renderizarMusicas(todasMusicas);

    }

}

// ===========================
// PLAYER FIXO
// ===========================

function reproduzir(nome, url){

    tituloAtual.textContent = nome;

    statusMusica.textContent = "Reproduzindo";

    player.src = url;

    player.play();

}

// ===========================
// EXCLUIR MÚSICA
// ===========================

async function excluirMusica(id, arquivoStorage){

    const confirmar = confirm(
        "Deseja realmente excluir esta música?"
    );

    if(!confirmar){

        return;

    }

    const { error: storageError } =
        await supabase.storage
        .from("musicas")
        .remove([arquivoStorage]);

    if(storageError){

        alert(storageError.message);

        return;

    }

    const { error: bancoError } =
        await supabase
        .from("musicas")
        .delete()
        .eq("id", id);

    if(bancoError){

        alert(bancoError.message);

        return;

    }

    if(player.src.includes(arquivoStorage)){

        player.pause();

        player.src = "";

        tituloAtual.textContent = "Nenhuma música";

        statusMusica.textContent = "Escolha uma música";

    }

    carregarMusicas();

}

// ===========================
// PLAYER
// ===========================

player.addEventListener("play", ()=>{

    statusMusica.textContent = "Reproduzindo";

});

player.addEventListener("pause", ()=>{

    statusMusica.textContent = "Pausado";

});

player.addEventListener("ended", ()=>{

    statusMusica.textContent = "Finalizada";

});