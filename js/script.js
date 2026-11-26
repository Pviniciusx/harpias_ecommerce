const CHAVE_CARRINHO = "bewater-carrinho";
const CHAVE_CONTAS = "bewater-contas";
const CHAVE_PRODUTOS_ADMIN = "bewater_produtos_cadastrados";
const CHAVE_CUPOM = "bewater_cupom_ativo";
const QUANTIDADE_REPETICOES = 120000;

let carrinho = [];
let cupomAtivo = localStorage.getItem(CHAVE_CUPOM) || "";

/* =========================================================================
   1. TOAST FLUTUANTE & FEEDBACK FLUIDO EM TODAS AS PÁGINAS
========================================================================= */
function exibirToastOceano(mensagem) {
    let toast = document.querySelector("#ocean-toast-global");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "ocean-toast-global";
        toast.className = "ocean-toast";
        toast.setAttribute("role", "status");
        toast.setAttribute("aria-live", "polite");
        document.body.appendChild(toast);
    }

    toast.textContent = "🦈 " + mensagem;
    toast.classList.add("is-visible");

    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
        toast.classList.remove("is-visible");
    }, 3200);
}

function mostrarMensagemCarrinho(mensagem) {
    const feedback = document.querySelector("#mensagem-carrinho");
    if (feedback) {
        feedback.textContent = mensagem;
    }
    exibirToastOceano(mensagem);
}

function atualizarContadorNavbar() {
    const totalItens = carrinho.reduce(function (soma, item) {
        return soma + (Number(item.quantidade) || 0);
    }, 0);

    document.querySelectorAll("[data-contador-carrinho-nav]").forEach(function (badge) {
        badge.textContent = totalItens;
    });
}

function carregarCarrinho() {
    try {
        const carrinhoSalvo = JSON.parse(localStorage.getItem(CHAVE_CARRINHO) || "[]");
        if (!Array.isArray(carrinhoSalvo)) {
            throw new Error("O carrinho salvo não pôde ser lido.");
        }
        return carrinhoSalvo;
    } catch (erro) {
        mostrarMensagemCarrinho("Não foi possível carregar o carrinho salvo.");
        return [];
    }
}

function salvarCarrinho() {
    try {
        localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(carrinho));
        atualizarContadorNavbar();
        return true;
    } catch (erro) {
        mostrarMensagemCarrinho("Não foi possível salvar o carrinho neste navegador.");
        return false;
    }
}

function formatarPreco(preco) {
    return Number(preco).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function criarBotaoCarrinho(rotulo, acao, idProduto, texto) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.dataset.acaoCarrinho = acao;
    botao.dataset.id = idProduto;
    botao.setAttribute("aria-label", rotulo);
    botao.textContent = texto;
    return botao;
}

function mostrarCarrinho() {
    atualizarContadorNavbar();

    const listaCarrinho = document.querySelector("#itens-carrinho");
    if (!listaCarrinho) {
        return;
    }

    let quantidadeTotal = 0;
    let valorSubtotal = 0;

    listaCarrinho.replaceChildren();

    carrinho.forEach(function (produto) {
        quantidadeTotal += produto.quantidade;
        valorSubtotal += produto.preco * produto.quantidade;

        const linha = document.createElement("li");
        linha.className = "cart-item";

        const imagem = document.createElement("img");
        imagem.src = produto.imagem || "imagens/garrafa1.png";
        imagem.alt = produto.nome;
        imagem.onerror = function () {
            this.onerror = null;
            this.src = "imagens/garrafa1.png";
        };

        const detalhes = document.createElement("div");
        detalhes.className = "cart-item-details";

        const nome = document.createElement("h3");
        nome.textContent = produto.nome;

        const preco = document.createElement("p");
        preco.textContent = formatarPreco(produto.preco) + " cada";

        const botoes = document.createElement("div");
        botoes.className = "quantity-controls";
        botoes.setAttribute("aria-label", "Quantidade de " + produto.nome);

        const botaoDiminuir = criarBotaoCarrinho("Diminuir quantidade de " + produto.nome, "diminuir", produto.id, "-");
        const quantidade = document.createElement("span");
        quantidade.textContent = produto.quantidade;
        const botaoAumentar = criarBotaoCarrinho("Aumentar quantidade de " + produto.nome, "aumentar", produto.id, "+");
        const botaoRemover = criarBotaoCarrinho("Remover " + produto.nome, "remover", produto.id, "Remover");
        botaoRemover.className = "remove-cart-item";

        botoes.append(botaoDiminuir, quantidade, botaoAumentar, botaoRemover);
        detalhes.append(nome, preco, botoes);
        linha.append(imagem, detalhes);
        listaCarrinho.appendChild(linha);
    });

    const valorFinal = cupomAtivo === "BEWATER10" ? valorSubtotal * 0.9 : valorSubtotal;

    document.querySelector("#quantidade-carrinho").textContent = "(" + quantidadeTotal + ")";
    document.querySelector("#total-carrinho").textContent =
        cupomAtivo === "BEWATER10" && valorSubtotal > 0
            ? formatarPreco(valorFinal) + " (-10% BEWATER10)"
            : formatarPreco(valorFinal);
    document.querySelector("#carrinho-vazio").hidden = carrinho.length > 0;
    document.querySelector("#limpar-carrinho").disabled = carrinho.length === 0;

    const inputCupom = document.querySelector("#input-cupom");
    if (inputCupom && cupomAtivo) {
        inputCupom.value = cupomAtivo;
    }
}

function adicionarProduto(botao) {
    const idProduto = botao.dataset.id;
    const produtoExistente = carrinho.find(function (produto) {
        return produto.id === idProduto;
    });

    if (produtoExistente) {
        produtoExistente.quantidade += 1;
    } else {
        carrinho.push({
            id: idProduto,
            nome: botao.dataset.nome,
            preco: Number(botao.dataset.preco),
            imagem: botao.dataset.imagem,
            quantidade: 1
        });
    }

    if (salvarCarrinho()) {
        mostrarMensagemCarrinho(botao.dataset.nome + " adicionado ao seu arsenal!");
    }
    mostrarCarrinho();
}

// Carrega o carrinho e ativa os botões estáticos
carrinho = carregarCarrinho();
atualizarContadorNavbar();

document.querySelectorAll("[data-adicionar-ao-carrinho]").forEach(function (botao) {
    botao.addEventListener("click", function () {
        adicionarProduto(botao);
    });
});

// Copiar cupom na barra superior
document.querySelectorAll("[data-copiar-cupom]").forEach(function (botaoCupom) {
    botaoCupom.addEventListener("click", function () {
        const codigo = botaoCupom.dataset.copiarCupom || "BEWATER10";
        cupomAtivo = codigo;
        localStorage.setItem(CHAVE_CUPOM, codigo);
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(codigo).catch(function () {});
        }
        exibirToastOceano("Cupom " + codigo + " copiado e ativado automaticamente (10% OFF)!");
        mostrarCarrinho();
    });
});

const listaCarrinho = document.querySelector("#itens-carrinho");
if (listaCarrinho) {
    listaCarrinho.addEventListener("click", function (evento) {
        const botao = evento.target.closest("[data-acao-carrinho]");
        if (!botao) return;

        const produto = carrinho.find(function (produtoCarrinho) {
            return produtoCarrinho.id === botao.dataset.id;
        });
        if (!produto) return;

        if (botao.dataset.acaoCarrinho === "aumentar") {
            produto.quantidade += 1;
        } else if (botao.dataset.acaoCarrinho === "diminuir") {
            produto.quantidade -= 1;
            if (produto.quantidade === 0) {
                carrinho = carrinho.filter(function (produtoCarrinho) {
                    return produtoCarrinho.id !== produto.id;
                });
            }
        } else {
            carrinho = carrinho.filter(function (produtoCarrinho) {
                return produtoCarrinho.id !== produto.id;
            });
        }

        salvarCarrinho();
        mostrarCarrinho();
    });

    document.querySelector("#limpar-carrinho").addEventListener("click", function () {
        carrinho = [];
        if (salvarCarrinho()) {
            mostrarMensagemCarrinho("Carrinho limpo.");
        }
        mostrarCarrinho();
    });

    const btnAplicarCupom = document.querySelector("#btn-aplicar-cupom");
    const inputCupom = document.querySelector("#input-cupom");
    if (btnAplicarCupom && inputCupom) {
        btnAplicarCupom.addEventListener("click", function () {
            const digitado = inputCupom.value.trim().toUpperCase();
            if (digitado === "BEWATER10") {
                cupomAtivo = "BEWATER10";
                localStorage.setItem(CHAVE_CUPOM, cupomAtivo);
                mostrarMensagemCarrinho("Cupom BEWATER10 aplicado: 10% de desconto ativado!");
            } else if (digitado === "") {
                cupomAtivo = "";
                localStorage.removeItem(CHAVE_CUPOM);
                mostrarMensagemCarrinho("Cupom removido.");
            } else {
                mostrarMensagemCarrinho("Cupom inválido. Experimente usar BEWATER10.");
            }
            mostrarCarrinho();
        });
    }

    const btnFinalizarPedido = document.querySelector("#finalizar-pedido");
    if (btnFinalizarPedido) {
        btnFinalizarPedido.addEventListener("click", function () {
            if (carrinho.length === 0) {
                mostrarMensagemCarrinho("Adicione pelo menos um equipamento antes de finalizar o pedido.");
                return;
            }
            mostrarMensagemCarrinho("Pedido registrado com sucesso! Prepare-se para dominar o fluxo.");
            carrinho = [];
            salvarCarrinho();
            mostrarCarrinho();
        });
    }

    mostrarCarrinho();
}

/* =========================================================================
   2. SINCRONIZAÇÃO DA TELA INICIAL (Index.html) E CATÁLOGO (Produtos.html)
========================================================================= */
function simplificarCategoria(categoriaCompleta) {
    const texto = String(categoriaCompleta || "Hidratação");
    if (texto.includes("Movimento")) return "Movimento";
    if (texto.includes("Equilíbrio")) return "Equilíbrio";
    if (texto.includes("Acessórios")) return "Acessórios";
    return "Hidratação";
}

function carregarProdutosDoAdminNaLoja() {
    const produtosAdmin = JSON.parse(localStorage.getItem(CHAVE_PRODUTOS_ADMIN) || "[]");
    if (produtosAdmin.length === 0) return;

    // 1. Atualiza a vitrine da TELA INICIAL (Index.html)
    const gradeInicial = document.querySelector(".featured-product-grid");
    if (gradeInicial) {
        gradeInicial.innerHTML = "";

        produtosAdmin.forEach(function (item) {
            const fotoProduto = item.imagem || "imagens/garrafa1.png";

            const cardDestaque = document.createElement("a");
            cardDestaque.className = "featured-product-card";
            cardDestaque.href = `Produtos.html#${item.sku}`;
            cardDestaque.innerHTML = `
                <img src="${fotoProduto}" alt="${item.nome}" onerror="this.onerror=null;this.src='imagens/garrafa1.png';">
                <span>${item.categoria}</span>
                <h3>${item.nome}</h3>
                <p>R$ ${item.preco} — ${item.peso} (${item.quantidade} un. em estoque)</p>
            `;

            gradeInicial.appendChild(cardDestaque);
        });
    }

    // 2. Atualiza a vitrine da PÁGINA DE PRODUTOS (Produtos.html)
    const gradeCatalogo = document.querySelector(".catalog-grid");
    if (gradeCatalogo) {
        gradeCatalogo.innerHTML = "";

        produtosAdmin.forEach(function (item) {
            const precoNumerico = String(item.preco).replace(/\./g, "").replace(",", ".");
            const fotoProduto = item.imagem || "imagens/garrafa1.png";
            const catCurta = simplificarCategoria(item.categoria);

            const card = document.createElement("article");
            card.className = "catalog-card";
            card.id = item.sku;
            card.dataset.categoriaCard = catCurta;
            card.innerHTML = `
                <a class="catalog-image" href="Index.html#contato">
                    <img src="${fotoProduto}" alt="${item.nome}" onerror="this.onerror=null;this.src='imagens/garrafa1.png';">
                    <span class="catalog-badge">${catCurta}</span>
                </a>
                <div class="catalog-card-content">
                    <p class="product-category">${item.categoria} • SKU: ${item.sku}</p>
                    <h2>${item.nome}</h2>
                    <p class="product-description">Capacidade/Peso: ${item.peso} | Estoque disponível: ${item.quantidade} un.</p>
                    <ul class="product-tags">
                        <li>Fornecedor: ${item.fornecedor}</li>
                        <li>Lote: ${item.lote}</li>
                    </ul>
                    <p class="product-price">R$ ${item.preco}</p>
                    <button class="product-cta" type="button"
                        data-adicionar-ao-carrinho
                        data-id="${item.sku}"
                        data-nome="${item.nome}"
                        data-preco="${precoNumerico}"
                        data-imagem="${fotoProduto}">
                        Adicionar ao carrinho
                    </button>
                </div>
            `;

            const botaoCarrinho = card.querySelector("[data-adicionar-ao-carrinho]");
            botaoCarrinho.addEventListener("click", function () {
                adicionarProduto(botaoCarrinho);
            });

            gradeCatalogo.appendChild(card);
        });
    }
}

carregarProdutosDoAdminNaLoja();

/* =========================================================================
   3. FILTRO DE CATEGORIAS NO CATÁLOGO (Produtos.html)
========================================================================= */
const botoesFiltroCatalogo = document.querySelectorAll("[data-filtro-catalogo]");
if (botoesFiltroCatalogo.length > 0) {
    botoesFiltroCatalogo.forEach(function (botao) {
        botao.addEventListener("click", function () {
            const filtro = botao.dataset.filtroCatalogo;
            botoesFiltroCatalogo.forEach(b => b.classList.remove("is-active"));
            botao.classList.add("is-active");

            document.querySelectorAll(".catalog-card").forEach(function (card) {
                const cat = card.dataset.categoriaCard || "";
                const mostrar = filtro === "todos" || cat.toLowerCase().includes(filtro.toLowerCase());
                card.hidden = !mostrar;
            });
        });
    });
}

/* =========================================================================
   4. CARROSSEL OCEÂNICO INTERATIVO (Index.html)
========================================================================= */
const carrosselEl = document.querySelector("#carrossel-bewater");
if (carrosselEl) {
    const slides = Array.from(carrosselEl.querySelectorAll(".carousel-slide"));
    const dots = Array.from(carrosselEl.querySelectorAll(".carousel-dot"));
    const btnAnt = document.querySelector("#carrossel-anterior");
    const btnProx = document.querySelector("#carrossel-proximo");
    let slideAtual = 0;
    let intervaloCarrossel = null;

    function mostrarSlide(indice) {
        slideAtual = (indice + slides.length) % slides.length;
        slides.forEach((slide, i) => slide.classList.toggle("is-active", i === slideAtual));
        dots.forEach((dot, i) => dot.classList.toggle("is-active", i === slideAtual));
    }

    function iniciarAutoPlay() {
        pararAutoPlay();
        intervaloCarrossel = setInterval(function () {
            mostrarSlide(slideAtual + 1);
        }, 5500);
    }

    function pararAutoPlay() {
        if (intervaloCarrossel) clearInterval(intervaloCarrossel);
    }

    if (btnAnt) btnAnt.addEventListener("click", () => { mostrarSlide(slideAtual - 1); iniciarAutoPlay(); });
    if (btnProx) btnProx.addEventListener("click", () => { mostrarSlide(slideAtual + 1); iniciarAutoPlay(); });

    dots.forEach(function (dot) {
        dot.addEventListener("click", function () {
            mostrarSlide(Number(dot.dataset.irSlide));
            iniciarAutoPlay();
        });
    });

    carrosselEl.addEventListener("mouseenter", pararAutoPlay);
    carrosselEl.addEventListener("mouseleave", iniciarAutoPlay);
    iniciarAutoPlay();
}

/* =========================================================================
   5. FORMULÁRIO DE CONTATO FLUIDO & REVEAL ON SCROLL
========================================================================= */
const formContato = document.querySelector("#form-contato");
if (formContato) {
    formContato.addEventListener("submit", function (evento) {
        evento.preventDefault();
        const nomeContato = formContato.querySelector("#name").value.trim();
        const feedbackContato = document.querySelector("#contato-feedback");
        const msg = "Mensagem recebida, " + (nomeContato || "predador") + "! Nossa tripulação responderá em breve.";
        if (feedbackContato) feedbackContato.textContent = msg;
        exibirToastOceano(msg);
        formContato.reset();
    });
}

const elementosReveal = document.querySelectorAll(".reveal-on-scroll");
if ("IntersectionObserver" in window && elementosReveal.length > 0) {
    const observador = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
            if (entrada.isIntersecting) {
                entrada.target.classList.add("is-revealed");
                observador.unobserve(entrada.target);
            }
        });
    }, { threshold: 0.12 });

    elementosReveal.forEach(el => observador.observe(el));
} else {
    elementosReveal.forEach(el => el.classList.add("is-revealed"));
}

/* =========================================================================
   6. LOGIN E CADASTRO DE CONTA (Cadastro.html)
========================================================================= */
function mostrarFeedbackConta(formulario, mensagem) {
    formulario.querySelector(".form-feedback").textContent = mensagem;
}

function deixarEmailMinusculo(email) {
    return email.trim().toLowerCase();
}

function emailEhValido(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function senhaEhValida(senha) {
    return [...senha].length >= 8 &&
        /\p{L}/u.test(senha) &&
        /\p{N}/u.test(senha) &&
        /[^\p{L}\p{N}\s]/u.test(senha) &&
        !/\s/u.test(senha);
}

function carregarContas() {
    const contasSalvas = JSON.parse(localStorage.getItem(CHAVE_CONTAS) || "[]");
    if (!Array.isArray(contasSalvas)) {
        throw new Error("Os dados de conta salvos não puderam ser lidos.");
    }
    return contasSalvas;
}

function transformarParaHexadecimal(bytes) {
    return Array.from(bytes, function (byte) {
        return byte.toString(16).padStart(2, "0");
    }).join("");
}

async function criarSenhaProtegida(senha, sal) {
    const chave = await window.crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(senha),
        "PBKDF2",
        false,
        ["deriveBits"]
    );

    const codigo = await window.crypto.subtle.deriveBits({
        name: "PBKDF2",
        salt: sal,
        iterations: QUANTIDADE_REPETICOES,
        hash: "SHA-256"
    }, chave, 256);

    return transformarParaHexadecimal(new Uint8Array(codigo));
}

function transformarHexadecimalEmBytes(hexadecimal) {
    return Uint8Array.from(hexadecimal.match(/.{2}/g), function (byte) {
        return parseInt(byte, 16);
    });
}

const formularioCadastro = document.querySelector("#formulario-cadastro");
const formularioLogin = document.querySelector("#formulario-login");

if (formularioCadastro && formularioLogin) {
    const campoNome = formularioCadastro.querySelector("#cadastro-nome");
    const camposEmail = [
        formularioCadastro.querySelector("#cadastro-email"),
        formularioLogin.querySelector("#login-email")
    ];
    const camposSenha = [
        formularioCadastro.querySelector("#cadastro-senha"),
        formularioLogin.querySelector("#login-senha")
    ];

    camposEmail.forEach(campo => campo.addEventListener("input", () => campo.setCustomValidity("")));
    camposSenha.forEach(campo => campo.addEventListener("input", () => campo.setCustomValidity("")));
    campoNome.addEventListener("input", () => campoNome.setCustomValidity(""));

    formularioCadastro.addEventListener("submit", async function (evento) {
        evento.preventDefault();

        const nome = campoNome.value.trim();
        const campoEmailCadastro = formularioCadastro.querySelector("#cadastro-email");
        const campoSenhaCadastro = formularioCadastro.querySelector("#cadastro-senha");
        const email = deixarEmailMinusculo(campoEmailCadastro.value);

        campoNome.setCustomValidity([...nome].length >= 2 ? "" : "Informe seu nome completo.");
        campoEmailCadastro.setCustomValidity(emailEhValido(email) ? "" : "Informe um e-mail válido.");
        campoSenhaCadastro.setCustomValidity(senhaEhValida(campoSenhaCadastro.value)
            ? ""
            : "Use pelo menos 8 caracteres, com letras, números e símbolos, sem espaços.");

        if (!formularioCadastro.reportValidity()) return;

        try {
            const contas = carregarContas();
            if (contas.some(conta => conta.email === email)) {
                mostrarFeedbackConta(formularioCadastro, "Já existe um cadastro com este e-mail neste navegador.");
                return;
            }

            const sal = window.crypto.getRandomValues(new Uint8Array(16));
            contas.push({
                nome: nome,
                email: email,
                sal: transformarParaHexadecimal(sal),
                codigo: await criarSenhaProtegida(campoSenhaCadastro.value, sal)
            });

            localStorage.setItem(CHAVE_CONTAS, JSON.stringify(contas));
            mostrarFeedbackConta(formularioCadastro, "Cadastro concluído, " + nome + "! Você já pode entrar.");
            exibirToastOceano("Bem-vindo ao cardume de elite, " + nome + "!");
            formularioCadastro.reset();
        } catch (erro) {
            mostrarFeedbackConta(formularioCadastro, "Não foi possível salvar o cadastro neste navegador.");
        }
    });

    formularioLogin.addEventListener("submit", async function (evento) {
        evento.preventDefault();

        const campoEmailLogin = formularioLogin.querySelector("#login-email");
        const campoSenhaLogin = formularioLogin.querySelector("#login-senha");
        const email = deixarEmailMinusculo(campoEmailLogin.value);

        campoEmailLogin.setCustomValidity(emailEhValido(email) ? "" : "Informe um e-mail válido.");
        campoSenhaLogin.setCustomValidity(senhaEhValida(campoSenhaLogin.value)
            ? ""
            : "Use pelo menos 8 caracteres, com letras, números e símbolos, sem espaços.");

        if (!formularioLogin.reportValidity()) return;

        try {
            const conta = carregarContas().find(contaSalva => contaSalva.email === email);
            if (!conta) {
                mostrarFeedbackConta(formularioLogin, "E-mail ou senha incorretos.");
                return;
            }

            const codigoSenha = await criarSenhaProtegida(campoSenhaLogin.value, transformarHexadecimalEmBytes(conta.sal));
            if (codigoSenha !== conta.codigo) {
                mostrarFeedbackConta(formularioLogin, "E-mail ou senha incorretos.");
                return;
            }

            mostrarFeedbackConta(formularioLogin, "Login realizado com sucesso! Abrindo Comando Admin...");
            campoSenhaLogin.value = "";

            setTimeout(function () {
                window.location.href = "Admin.html";
            }, 800);
        } catch (erro) {
            mostrarFeedbackConta(formularioLogin, "Não foi possível validar o login neste navegador.");
        }
    });
}
