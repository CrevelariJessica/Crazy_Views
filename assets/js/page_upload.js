// 1. Expondo as funções para o escopo Global (essencial para o SPA)
window.validateYear = function() {
    const inputYear = document.getElementById('txt_ReleaseYe');
    const messageErro = document.getElementById('ErrorMensageYearRelease');
    
    if (!inputYear || !messageErro) return true;

    inputYear.classList.remove('style_error');
    messageErro.style.display = 'none';
    messageErro.textContent = '';

    const yearEntered = parseInt(inputYear.value);
    const MINIMUM = 1920;
    const MAXIMUM = new Date().getFullYear();

    if(isNaN(yearEntered) || inputYear.value.trim() === ''){
        inputYear.classList.add('style_error');
        messageErro.textContent = `O campo não pode estar vazio.`;
        messageErro.style.display = 'block';
        inputYear.focus();
        return false;
    }

    if (yearEntered < MINIMUM || yearEntered > MAXIMUM){
        inputYear.classList.add('style_error');
        messageErro.textContent = `Ano de lançamento inválido.`;
        messageErro.style.display = 'block';
        inputYear.focus();
        return false;
    }
    return true;
}

window.maskNunberOnly = function(input, maxLength){
    let value = input.value;
    value = value.replace(/\D/g, ''); 
    if (value.length > maxLength){
        value = value.substring(0, maxLength);        
    }
    input.value = value;
}

window.validateinitialUploadForm = function() {
    return window.validateYear();
}

// Função para inicializar os cliques de ajuda (chamada pelo upload.js)
//window.initHelpButtons = function() {
//    const closeAllHelpMessages = () => {
//        document.querySelectorAll('.id_Cont_Help').forEach(container => {
//            container.classList.remove('show-help');
//        });
//    }
//    
//    const botoesAjuda = document.querySelectorAll('.btn-help');
//    botoesAjuda.forEach(botao => {
//        // Remove ouvintes antigos para não duplicar cliques no SPA
//        botao.replaceWith(botao.cloneNode(true));
//    });
//
//    // Re-seleciona após o clone para adicionar o evento limpo
//    document.querySelectorAll('.btn-help').forEach(botao => {
//        botao.addEventListener('click', function() {
//            const targetId = botao.getAttribute('data-target-id');
//            const spanAlvo = document.getElementById(targetId);
//            const contemMensagem = spanAlvo ? spanAlvo.closest('.id_Cont_Help') : null;
//
//            const isCurrentlyVisible = contemMensagem && contemMensagem.classList.contains('show-help');
//
//            closeAllHelpMessages();
//
//            if (!isCurrentlyVisible && contemMensagem) {
//                contemMensagem.classList.add('show-help');
//            }
//        });
//    });
//}

console.log("page_update.js carregado e funções globais exportadas.");