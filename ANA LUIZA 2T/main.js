/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Lógica JavaScript Pura (Vanilla JS) para a Academia Gunner
 * Esta folha de scripts controla toda a interatividade do site:
 * - Agendamento de aulas experimentais com salvamento local.
 * - Formulário de contato com envio simulado e exibição de feedback.
 * - Loja de Suplementos e Acessórios com carrinho de compras completo, reativo e salvo no localStorage.
 * - Gerenciamento do Menu Lateral do Carrinho (abrir, fechar, somar itens, deletar itens).
 * - Identificação automática da página ativa na barra de navegação para adicionar relevo visual.
 */

// Garante que todo o código só execute após a estrutura HTML estar complemente desenhada e carregada na tela
document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // --- MÓDULO DE AGENDAMENTO (agenda.html) ---
    // ==========================================
    
    // Localiza o formulário de agendamento na página por meio do seu ID único
    const formAgenda = document.getElementById('formAgenda');
    
    // Só adiciona a lógica caso o elemento de fato exista na página atual
    if (formAgenda) {
        // Escuta o evento de "submit" (quando o usuário clica no botão para enviar o formulário)
        formAgenda.addEventListener('submit', (e) => {
            // Cancela o comportamento padrão de atualizar a página ao enviar o formulário
            e.preventDefault();
            
            // Reúne todos os dados inseridos nos campos de texto e seleção utilizando FormData
            const formData = new FormData(formAgenda);
            
            // Constrói um objeto JavaScript estruturado com as informações preenchidas
            const agendamento = {
                id: Date.now(), // Gera um ID numérico único baseado no milissegundo atual
                nome: formData.get('nome'),
                email: formData.get('email'),
                telefone: formData.get('telefone'),
                modalidade: formData.get('modalidade'),
                data: formData.get('data'),
                horario: formData.get('horario'),
                dataCriacao: new Date().toISOString() // Grava o instante exato da reserva
            };

            // Bloco de controle para salvar com segurança as informações no armazenamento do navegador (LocalStorage)
            try {
                // Recupera agendamentos já salvos ou cria uma lista vazia caso seja o primeiro
                const agendamentosExistentes = JSON.parse(localStorage.getItem('agendamentos_gunner') || '[]');
                
                // Insere o novo agendamento no fim da lista
                agendamentosExistentes.push(agendamento);
                
                // Atualiza o local storage convertendo a lista para o formato de string JSON
                localStorage.setItem('agendamentos_gunner', JSON.stringify(agendamentosExistentes));

                // Esconde temporariamente o formulário para dar lugar à mensagem de feedback positivo
                formAgenda.classList.add('hidden');
                
                // Localiza o elemento visual de resposta de sucesso
                const feedback = document.getElementById('feedbackMessage');
                if (feedback) {
                    // Remove a classe de ocultação e adiciona estilos css específicos para sucesso
                    feedback.classList.remove('hidden');
                    feedback.classList.add('feedback-success');
                    
                    // Altera o HTML interno substituindo-o pelo sumário do agendamento concluído
                    feedback.innerHTML = `
                        <strong>Sucesso!</strong> Agendamento realizado para <strong>${agendamento.nome}</strong>.<br>
                        Modalidade: ${agendamento.modalidade} | Data: ${agendamento.data} às ${agendamento.horario}.
                        <br><br>
                        <button onclick="location.reload()" class="btn-reload">Agendar outro</button>
                    `;
                }
                
                // Imprime feedback técnico no console do navegador para fins de depuração
                console.log('Agendamento salvo localmente:', agendamento);
            } catch (error) {
                // Emite um alerta nativo caso o espaço do navegador esteja corrompido ou cheio
                alert('Erro ao salvar agendamento. Verifique o armazenamento do navegador.');
            }
        });
    }

    // ==========================================
    // --- MÓDULO DE CONTATO (contatos.html) ---
    // ==========================================
    
    // Captura o formulário de mensagens da aba de contatos
    const formContato = document.getElementById('formContato');
    
    // Condicional para verificar a presença do formulário na página ativa
    if (formContato) {
        // Dispara uma resposta personalizada quando o usuário envia uma mensagem de ajuda
        formContato.addEventListener('submit', (e) => {
            // Evita o recarregamento indesejado da página
            e.preventDefault();
            
            // Localiza a caixa de aviso de feedback de contato
            const feedback = document.getElementById('feedbackContato');
            if (feedback) {
                // Exibe a mensagem de sucesso modificando a folha de classes operacionais
                feedback.classList.remove('hidden');
                feedback.classList.add('feedback-success');
                
                // Limpa todos os campos de entrada de forma rápida e elegante
                formContato.reset();
                
                // Configura um temporizador automático para sumir com o banner após 5 segundos
                setTimeout(() => {
                    feedback.classList.add('hidden');
                }, 5000);
            }
            
            console.log('Formulário de contato enviado (simulação)');
        });
    }

    // ==================================================
    // --- MÓDULO DA LOJA E CARRINHO (Catalogo & Loja) ---
    // ==================================================
    
    // Catálogo estático contendo todas as peças de suplementação e acessórios vendidas pela academia
    const produtos = [
        { id: 1, nome: "Whey Protein 100% Pure (900g)", preco: 189.90, img: "img/whey.jpg" },
        { id: 2, nome: "Creatina Pura Dark Lab (150g)", preco: 99.00, img: "img/creatina.jpg" },
        { id: 3, nome: "Luvas de Boxe Gorilla", preco: 145.00, img: "img/luvas.jpg" },
        { id: 4, nome: "Garrafa Térmica Stanley", preco: 175.00, img: "img/garrafa.jpg" },
        { id: 5, nome: "Camiseta Dry Fit Feminina", preco: 59.90, img: "img/camiseta.jpg" },
        { id: 6, nome: "Cinturão Lombar Odin", preco: 120.00, img: "img/cinturao.jpg" }
    ];

    // Carrega itens que já estavam no carrinho em sessões passadas ou inicia um novo vetor vazio
    let carrinho = JSON.parse(localStorage.getItem('carrinho_gunner') || '[]');

    // Mapeamento sequencial de todos os elementos HTML ativos na loja para manipulação dinâmica
    const produtosGrid = document.getElementById('produtosGrid'); // Container onde os cards serão gerados
    const carrinhoItens = document.getElementById('carrinhoItens'); // Lista interna temporária do menu lateral
    const carrinhoTotal = document.getElementById('carrinhoTotal'); // Texto que exibe a soma ponderada dos preços
    const cartCount = document.getElementById('cartCount'); // Badge numérico do header indicando o fluxo de itens
    const carrinhoMenu = document.getElementById('carrinhoMenu'); // Caixa deslizante que serve de menu do carrinho
    const cartTrigger = document.getElementById('cartTrigger'); // Ícone de sacola/carrinho no topo do menu de navegação
    const closeCart = document.getElementById('closeCart'); // Botão com "X" para fechar o carrinho lateral
    const btnFinalizar = document.getElementById('btnFinalizar'); // Botão de encerramento do funil de compras

    // --- Renderização Dinâmica dos Cards na Vitrine da Loja ---
    if (produtosGrid) {
        // Reconstrói a estrutura interna injetando o HTML de cada card de produto cadastrado no catálogo de dados
        produtosGrid.innerHTML = produtos.map(p => `
            <div class="produto-card">
                <img src="${p.img}" alt="${p.nome}" class="produto-img">
                <div class="produto-info">
                    <h3 class="produto-titulo">${p.nome}</h3>
                    <p class="produto-preco">R$ ${p.preco.toFixed(2).replace('.', ',')}</p>
                    <button class="btn-add-carrinho" data-id="${p.id}">
                        <i class="fa-solid fa-cart-plus"></i> Adicionar
                    </button>
                </div>
            </div>
        `).join('');

        // Varre os botões recém-criados adicionando a escuta de clique para incluir o respectivo item na lista
        produtosGrid.querySelectorAll('.btn-add-carrinho').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.getAttribute('data-id'));
                // Procura o objeto correspondente no vetor cadastral original
                const produto = produtos.find(p => p.id === id);
                adicionarAoCarrinho(produto);
            });
        });
    }

    // --- Função para incluir um novo suplemento/acessório na sacola ---
    function adicionarAoCarrinho(produto) {
        // Associa um cartId dinâmico em milissegundos para viabilizar múltiplos itens idênticos sem colisões de remoção
        carrinho.push({ ...produto, cartId: Date.now() });
        // Sincroniza e redesenha a interface do carrinho
        atualizarCarrinho();
        // Dispara o deslocamento visual do menu deslizante
        abrirCarrinho();
    }

    // --- Função interna para remover do vetor do carrinho pelo ID temporal ---
    function removerDoCarrinho(cartId) {
        // Redefine a lista eliminando o registro selecionado
        carrinho = carrinho.filter(item => item.cartId !== cartId);
        // Atualiza a representação no navegador
        atualizarCarrinho();
    }

    // --- Atualização Central e Sincronização de Estado ---
    function atualizarCarrinho() {
        // Salva imediatamente o estado atualizado no localStorage
        localStorage.setItem('carrinho_gunner', JSON.stringify(carrinho));
        
        // Atualiza o pequeno círculo contador indicando a quantia de roupas/suplementos
        if (cartCount) {
            cartCount.innerText = carrinho.length;
        }

        // Desenha a lista de compras atualizada no painel lateral
        if (carrinhoItens) {
            if (carrinho.length === 0) {
                // Caso não haja itens, exibe a classe de vazio limpa e responsiva
                carrinhoItens.innerHTML = '<p class="cart-empty-msg">O seu carrinho está vazio.</p>';
            } else {
                // Mapeia os dados do carrinho gerando componentes isolados com botão de exclusão
                carrinhoItens.innerHTML = carrinho.map(item => `
                    <div class="item-carrinho">
                        <div class="item-carrinho-info">
                            <p class="item-carrinho-nome">${item.nome}</p>
                            <p class="item-carrinho-preco">R$ ${item.preco.toFixed(2).replace('.', ',')}</p>
                        </div>
                        <button class="btn-remove-item" onclick="removerDoCarrinhoJS(${item.cartId})">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                `).join('');
            }

            // Calcula a soma dos custos de todos os objetos no carrinho
            const total = carrinho.reduce((acc, item) => acc + item.preco, 0);
            // Formata o número para o padrão monetário brasileiro
            carrinhoTotal.innerText = `R$ ${total.toFixed(2).replace('.', ',')}`;
        }
    }

    // Expõe a exclusão no objeto "window" para que as tags dinâmicas usem onclick com sucesso
    window.removerDoCarrinhoJS = (cartId) => {
        removerDoCarrinho(cartId);
    };

    // --- Abre o painel lateral do carrinho ---
    function abrirCarrinho() {
        if (carrinhoMenu) carrinhoMenu.classList.add('active'); // O CSS cuida de transladar a div para dentro do campo visual
    }

    // --- Oculta o painel lateral do carrinho ---
    function fecharCarrinho() {
        if (carrinhoMenu) carrinhoMenu.classList.remove('active'); // Retorna a div para as margens externas invisíveis
    }

    // Atribui gatilhos visuais para cliques nas respectivas chamadas de controle
    if (cartTrigger) cartTrigger.addEventListener('click', abrirCarrinho);
    if (closeCart) closeCart.addEventListener('click', fecharCarrinho);

    // --- Finalização Simbólica de Compra ---
    if (btnFinalizar) {
        btnFinalizar.addEventListener('click', () => {
            if (carrinho.length === 0) {
                alert('Seu carrinho está vazio!');
                return;
            }
            // Emite notificação de sucesso padrão do funil de conversão
            alert('Compra finalizada com sucesso! (Simulação)');
            // Limpa o carrinho
            carrinho = [];
            atualizarCarrinho();
            fecharCarrinho();
        });
    }

    // Renderiza inicialmente a quantidade correta no contador do menu ao abrir qualquer página do portal
    atualizarCarrinho();

    // ==========================================
    // --- ESTILO DINÂMICO DE NAVEGAÇÃO ---
    // ==========================================
    
    // Captura os elementos de link localizados no menu princial do Header superior
    const links = document.querySelectorAll('.list-itens a');
    
    // Descobre o nome do arquivo da página web atual sendo exibida
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    
    // Varre cada link e adiciona realce de cor amarela na página correspondente
    links.forEach(link => {
        const linkPath = link.getAttribute('href');
        if (linkPath === currentPath) {
            link.classList.add('active-link'); // Aplica a classe active-link definida no CSS unificado
        }
    });

});
