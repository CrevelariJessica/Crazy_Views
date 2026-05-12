/**
 * Módulo de Busca de Dados (API Consumer)
 * Focado apenas em buscar dados e gerenciar o estado do Banner.
 */

var dadosEdicaoBanner = { id: null, edicao: null, paginas: [] };

// 1. PONTO DE ENTRADA: Carrega tudo sobre o título
async function carregarDadosTitulo() {
    const urlParams = new URLSearchParams(window.location.search);
    const idTitulo = urlParams.get('id');

    if (!idTitulo) {
        console.error("ID do Título não encontrado na URL.");
        return;
    }

    try {
        const response = await fetch(`php/api_title.php?id=${idTitulo}`);
        const data = await response.json();

        if (data.error) throw new Error(data.error);
        
        // Preenche os textos fixos do topo
        renderizarInformacoesTopo(data); 
        
        // Busca os dados do Banner e a Lista de Edições em paralelo
        await Promise.all([
            carregarDadosBanner(idTitulo),
            carregarEdicoes(idTitulo, 0, 10, false)
        ]);

    } catch (error) {
        console.error('Erro ao carregar dados do título:', error);
    }
}

// 2. Preenche os campos de texto do HTML
function renderizarInformacoesTopo(data) {
    const elementos = {
        'tituloPrincipal': data.titulo,
        'tituloOriginal': data.original,
        'editoraNome': data.editora_nome,
        'generoNome': data.genero_nome,
        'anoLancamento': data.ano_lancamento
    };

    for (const [id, valor] of Object.entries(elementos)) {
        const el = document.getElementById(id);
        if (el) el.textContent = valor;
    }
    
    // Campo hidden para formulários de upload
    const hiddenId = document.getElementById('id_titulo_hidden');
    if (hiddenId) hiddenId.value = data.id;
}

// 3. Busca edições e envia para o EdtRender (edt_render.js)
async function carregarEdicoes(idTitulo, offset = 0, limite = 10, anexar = false) { 
    try {
        const urlApiEd = `php/api_editions.php?id=${idTitulo}&offset=${offset}&limite=${limite}`;        
        const response = await fetch(urlApiEd);
        const data = await response.json();

        if (data.status === 'sucesso') {
            // Usa exclusivamente o componente centralizador de renderização
            EdtRender.renderList(data.edicoes, 'EditionList', anexar);
        }
    } catch (error) {
        console.error('Erro ao buscar edições:', error);
    }
}

// 4. Gerencia o Banner e a Imagem Lateral
async function carregarDadosBanner(idTitulo) {
    const urlApi = `php/api_banner.php?id=${idTitulo}`;
    const divBannerFundo = document.getElementById('bannerBackground');
    const imgBanner = document.getElementById('HQImage');

    try {
        const response = await fetch(urlApi);
        const data = await response.json();

        if (data.status === 'sucesso' && data.banner_data) {
            const bannerData = data.banner_data; 
            const listaPaginas = bannerData.paginas_string 
                ? bannerData.paginas_string.split(',').map(p => p.trim()).filter(p => p.length > 0)
                : [];
                
            dadosEdicaoBanner.id = bannerData.id_edicao;
            dadosEdicaoBanner.edicao = bannerData.edicao;
            dadosEdicaoBanner.paginas = listaPaginas;

            // Capa Lateral
            if (imgBanner) {
            // Removi o "../" e coloquei o caminho relativo correto
            imgBanner.src = bannerData.caminho_capa ? ${bannerData.caminho_capa}` : 'assets/img/placeholder.jpg';
            imgBanner.style.display = 'flex';
        }
        
            // Fundo Aleatório do Banner
            if (listaPaginas.length > 0 && divBannerFundo) {
                const urlPagAleat = `${listaPaginas[Math.floor(Math.random() * listaPaginas.length)]}`;
                const randomPos = `${Math.floor(Math.random() * 70) + 10}% ${Math.floor(Math.random() * 70) + 10}%`;
                
                divBannerFundo.style.backgroundImage = `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url('${urlPagAleat}')`;
                divBannerFundo.style.backgroundPosition = randomPos;
            }
        }
    } catch (error) {
        console.error('Erro no Banner:', error);
    }
}