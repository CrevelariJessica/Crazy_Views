{
    const PATH_API = window.PATH_API || 'php/api_title_list.php';
    
    let currentPage = 1;
    const titlesPerPage = 20; 
    let totalTitulosEncontrados = 0;

    function renderizarCards(titulos, containerId, appendResults = false) {
        const containerCards = document.getElementById(containerId);
        if (!containerCards) return;

        if (!appendResults) containerCards.innerHTML = ''; 

        const placeholderUrl = '/hq_app/assets/img/placeholder.jpg'; 
        const DB_PATH_PREFIX = '/hq_app/'; 
        
        titulos.forEach(titulo => {
            const isFavorito = titulo.is_favorito == 1;
            
            const collorHeartInit = isFavorito ? '#F4D35E' : '#FCFCFC';
            const textFavorite = isFavorito ? 'Remover Favorito' : 'Favoritar';
//            const favoritoClass = isFavorito ? 'fas' : 'far';
//            const corFavorito = isFavorito ? '#F4D35E' : '#FCFCFC';
            
            const cardWrapper = document.createElement('div');
            cardWrapper.classList.add('card_lib');

            const rawCapaUrl = titulo.url_capa;
            const finalCapaUrl = rawCapaUrl ? DB_PATH_PREFIX + rawCapaUrl : placeholderUrl;
            
            cardWrapper.innerHTML = `
                <div class="holder-card-title">
            
                    <div class="book">
                        <div class="lib_cardInfo">
                            <a href="view/templateUpdate.html?id=${titulo.id_titulo}" 
                               class="lib_cardT" 
                               onclick="event.preventDefault(); window.navegarParaDetalhes(${titulo.id_titulo})">
                                <h3>${titulo.titulo}</h3>
                            </a>
                            <p class="lib_cardO">${titulo.original || 'N/A'}</p>
            
                            <div class="lib_cardIn">
                                <p class="lib_cardE">Ano: ${titulo.lancamento || 'N/A'}</p>
                                <p class="lib_cardE">Edições: ${titulo.edicoes_por_titulo || '0'}</p>
                            </div>
                            <p class="lib_cardE">Gênero: ${titulo.genero || 'N/A'}</p>
                        </div>
            
                <div class="cover">
                        <div class="lib_cardImag">
                            <img src="${finalCapaUrl}" 
                                 alt="Capa de ${titulo.titulo}" 
                                 class="card_capa_img"
                                 onerror="this.onerror=null; this.src='${placeholderUrl}';">
                        </div>
                    </div>
                </div>
            
            <ul class="example-2">
                <li class="icon-content">
                    <a data-social="favorite" 
                       data-tooltip="${textFavorite}" 
                       href="javascript:void(0)" 
                       onclick="event.preventDefault(); toggleFavorito(${titulo.id_titulo}, this)">
                        <svg viewBox="0 0 24 24" style="color: ${collorHeartInit};">
                            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"></path>
                        </svg>
                    </a>
                    <div class="tooltip">${textFavorite}</div>
                </li>

                <li class="icon-content">
                    <a data-social="edit" 
                       data-tooltip="Editar" 
                       href="javascript:void(0)" 
                       onclick="event.preventDefault(); abrirModalEdicao(${titulo.id_titulo})">
                        <svg viewBox="0 0 24 24">
                            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"></path>
                        </svg>
                    </a>
                    <div class="tooltip">Editar</div>
                </li>

                <li class="icon-content">
                    <a data-social="delete" 
                       data-tooltip="Deletar" 
                       href="javascript:void(0)" 
                       onclick="event.preventDefault(); mostrarModalConfirmacao(${titulo.id_titulo})">
                        <svg viewBox="0 0 24 24">
                            <path d="M15 4V3H9v1H4v2h1v13c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V6h1V4h-5zM9 5h6v1H9V5zm8 14H7V6h10v13zM9 8h2v9H9V8zm4 0h2v9h2V8z"></path>
                        </svg>
                    </a>
                    <div class="tooltip">Deletar</div>
                </li>
            </ul>
        </div>
        
            `;
            containerCards.appendChild(cardWrapper);
        });
    }

    // --- FUNÇÕES DE CARGA E NAVEGAÇÃO ---

    /**
     * Função para navegar para a página de edições do título sem recarregar o navegador
     */
    window.navegarParaDetalhes = (id) => {
        const path = `view/templateUpdate.html?id=${id}`;
        if (typeof window.carregarConteudo === 'function') {
            window.carregarConteudo(path);
        } else {
            // Caso a função carregarConteudo não exista, ele faz a troca via hash ou direta
            console.error("Função carregarConteudo não encontrada no global_scripts.js");
            window.location.search = `?id=${id}`; 
        }
    };

    async function carregarListaTitulos(rawQueryParams = '', appendResults = false) {
        const containerCards = document.getElementById('lib_List');
        const feedbackMsg = document.getElementById('feedback_message');
        const totalTitulosDisplay = document.getElementById('pageTitleDisplay');
        
        if (!appendResults) {
            currentPage = 1;
            if (containerCards) containerCards.innerHTML = '';
        }

        let url = `${PATH_API}?${rawQueryParams}`;
        const isFavoritesMode = rawQueryParams.includes('mode=favorites');
        const titleText = isFavoritesMode ? 'Favoritos' : 'Títulos Enviados';

        if (!isFavoritesMode) {
            if (!rawQueryParams.includes('mode=')) url += (url.includes('?') ? '&' : '?') + 'mode=all';
            url += `&page=${currentPage}&limit=${titlesPerPage}`;
        }

        if (feedbackMsg) {
            feedbackMsg.textContent = appendResults ? 'Carregando mais...' : 'Carregando títulos...';
            feedbackMsg.style.display = 'block';
        }
        
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`Erro HTTP: ${response.status}`);

            const data = await response.json();
            const titulos = data.titulos || [];
            totalTitulosEncontrados = data.total_registros || 0;

            if (data.status === 'sucesso') {
                if (totalTitulosDisplay) {
                    totalTitulosDisplay.textContent = `${titleText} (${totalTitulosEncontrados})`;
                }

                renderizarCards(titulos, 'lib_List', appendResults);

                if (feedbackMsg) {
                    if (titulos.length === 0 && !appendResults) {
                        feedbackMsg.textContent = isFavoritesMode 
                            ? "Você ainda não possui favoritos." 
                            : "Nenhum título encontrado.";
                        feedbackMsg.style.display = 'block';
                    } else {
                        feedbackMsg.style.display = 'none';
                    }
                }

                updatePaginationUI(totalTitulosEncontrados, isFavoritesMode);
            }
        } catch(error) {
            console.error('Erro na lista:', error);
            if (feedbackMsg) {
                feedbackMsg.style.display = 'block';
                feedbackMsg.textContent = 'Erro ao carregar dados.';
            }
        }
    }

    function updatePaginationUI(totalResultados, isFavoritesMode) {
        const paginationContainer = document.getElementById('pagination-controls');
        if (!paginationContainer) return;

        if (isFavoritesMode) {
            paginationContainer.innerHTML = '';
            return;
        }
        
        const loadedCount = currentPage * titlesPerPage;
        const hasMore = loadedCount < totalResultados;
        paginationContainer.innerHTML = '';
        
        if (hasMore) {
            const btn = document.createElement('button');
            btn.className = 'load-more-btn mt-4 bg-blue-500 text-white font-bold py-2 px-4 rounded-lg';
            btn.textContent = `Carregar Mais (${totalResultados - loadedCount} restantes)`;
            btn.onclick = () => {
                currentPage++;
                carregarListaTitulos(window.location.search.substring(1), true);
            };
            paginationContainer.appendChild(btn);
        }
    }

    window.carregarListaTitulos = carregarListaTitulos;

    window.titleListCleanup = () => {
        console.log("Limpando title_list...");
        const paginationContainer = document.getElementById('pagination-controls');
        if (paginationContainer) paginationContainer.innerHTML = '';
        delete window.carregarListaTitulos;
        delete window.navegarParaDetalhes;
        delete window.titleListCleanup;
    };
}