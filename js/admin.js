// Chave para salvar os itens no navegador (mantém os dados em tempo de execução e sincroniza com a loja)
const CHAVE_STORAGE = "bewater_produtos_cadastrados";
const CHAVE_CONTAS = "bewater-contas";

// Lista inicial com os produtos padrão da BeWater (incluindo o Filtro Portátil)
const DADOS_INICIAIS = [
    {
        sku: "BW-001",
        nome: "Garrafa SejaÁgua",
        categoria: "Hidratação",
        preco: "89,90",
        quantidade: "42",
        peso: "750ml",
        lote: "10/10/2026",
        fornecedor: "AcquaVessel Polímeros Ltda",
        cnpj: "12.345.678/0001-95",
        telefone: "(11) 98765-4321",
        cep: "01310-100",
        imagem: "imagens/garrafa1.png"
    },
    {
        sku: "BW-002",
        nome: "Camiseta SejaÁgua",
        categoria: "Movimento (Vestuário)",
        preco: "129,90",
        quantidade: "20",
        peso: "220g",
        lote: "15/10/2026",
        fornecedor: "Fluxo Têxtil Esportivo S.A.",
        cnpj: "98.765.432/0001-10",
        telefone: "(11) 91234-5678",
        cep: "04538-132",
        imagem: "imagens/camiseta1.png"
    },
    {
        sku: "BW-003",
        nome: "Eletrólitos SejaÁgua",
        categoria: "Equilíbrio (Suplementos)",
        preco: "59,90",
        quantidade: "35",
        peso: "300g",
        lote: "20/10/2026",
        fornecedor: "BioMineral Labs Ltda",
        cnpj: "45.123.789/0001-55",
        telefone: "(19) 93456-7890",
        cep: "13015-000",
        imagem: "imagens/eletrolito1.png"
    },
    {
        sku: "BW-004",
        nome: "Filtro Portátil SejaÁgua",
        categoria: "Acessórios",
        preco: "149,90",
        quantidade: "12",
        peso: "180g",
        lote: "28/10/2026",
        fornecedor: "HydroTech Expedições Ltda",
        cnpj: "33.444.555/0001-22",
        telefone: "(11) 97777-8888",
        cep: "05424-000",
        imagem: "imagens/carrossel3.png"
    }
];

let listaProdutos = [];
let imagemAtualBase64 = ""; // Armazena a imagem selecionada no formulário
let indicePendenteExclusao = null;

// Elementos das abas (Requisito 1 + Nova Aba de Inteligência)
const btnAbaCadastrar = document.getElementById("btn-aba-cadastrar");
const btnAbaListar = document.getElementById("btn-aba-listar");
const btnAbaMetricas = document.getElementById("btn-aba-metricas");
const telaCadastrar = document.getElementById("tela-cadastrar");
const telaListar = document.getElementById("tela-listar");
const telaMetricas = document.getElementById("tela-metricas");

// Elementos do formulário
const formProduto = document.getElementById("form-produto");
const campoIndiceEdicao = document.getElementById("campo-indice-edicao");
const tituloFormulario = document.getElementById("titulo-formulario");
const btnSalvar = document.getElementById("btn-salvar");
const btnCancelar = document.getElementById("btn-cancelar");
const inputImagem = document.getElementById("imagem");
const previewImagem = document.getElementById("preview-imagem");

/* =========================================================================
   CONVERSÃO E FORMATAÇÃO AUXILIAR
========================================================================= */
function precoParaNumero(precoStr) {
    if (!precoStr) return 0;
    const limpo = String(precoStr).replace(/\./g, "").replace(",", ".");
    return Number(limpo) || 0;
}

function formatarMoeda(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

/* =========================================================================
   REQUISITO 1: Alternar entre as telas do Dashboard
========================================================================= */
function abrirTelaCadastrar() {
    telaCadastrar.hidden = false;
    telaListar.hidden = true;
    if (telaMetricas) telaMetricas.hidden = true;
    btnAbaCadastrar.classList.add("active");
    btnAbaListar.classList.remove("active");
    if (btnAbaMetricas) btnAbaMetricas.classList.remove("active");
}

function abrirTelaListar() {
    telaCadastrar.hidden = true;
    telaListar.hidden = false;
    if (telaMetricas) telaMetricas.hidden = true;
    btnAbaCadastrar.classList.remove("active");
    btnAbaListar.classList.add("active");
    if (btnAbaMetricas) btnAbaMetricas.classList.remove("active");
    renderizarTabela();
}

function abrirTelaMetricas() {
    if (!telaMetricas) return;
    telaCadastrar.hidden = true;
    telaListar.hidden = true;
    telaMetricas.hidden = false;
    btnAbaCadastrar.classList.remove("active");
    btnAbaListar.classList.remove("active");
    btnAbaMetricas.classList.add("active");
    renderizarMetricas();
}

btnAbaCadastrar.addEventListener("click", abrirTelaCadastrar);
btnAbaListar.addEventListener("click", abrirTelaListar);
if (btnAbaMetricas) {
    btnAbaMetricas.addEventListener("click", abrirTelaMetricas);
}

/* =========================================================================
   ATUALIZAÇÃO DE KPIs EM TEMPO REAL NO TOPO DO DASHBOARD
========================================================================= */
function atualizarKPIs() {
    const totalSkus = listaProdutos.length;
    let totalUnidades = 0;
    let valorTotalEstoque = 0;
    let estoqueBaixoCount = 0;

    listaProdutos.forEach(function (item) {
        const qtd = Number(item.quantidade) || 0;
        const preco = precoParaNumero(item.preco);
        totalUnidades += qtd;
        valorTotalEstoque += qtd * preco;
        if (qtd < 15) {
            estoqueBaixoCount += 1;
        }
    });

    const elSkus = document.getElementById("kpi-total-skus");
    const elUnidades = document.getElementById("kpi-total-unidades");
    const elValor = document.getElementById("kpi-valor-estoque");
    const elBaixo = document.getElementById("kpi-estoque-baixo");
    const contador = document.getElementById("contador-itens");

    if (elSkus) elSkus.textContent = totalSkus;
    if (elUnidades) elUnidades.textContent = totalUnidades;
    if (elValor) elValor.textContent = formatarMoeda(valorTotalEstoque);
    if (elBaixo) elBaixo.textContent = estoqueBaixoCount;
    if (contador) contador.textContent = totalSkus;
}

/* =========================================================================
   GERADOR DE SKU AUTOMÁTICO & GALERIA RÁPIDA DE IMAGENS
========================================================================= */
const btnGerarSku = document.getElementById("btn-gerar-sku");
if (btnGerarSku) {
    btnGerarSku.addEventListener("click", function () {
        let maiorNumero = 0;
        listaProdutos.forEach(function (item) {
            const match = String(item.sku).match(/(\d+)/);
            if (match) {
                const num = parseInt(match[1], 10);
                if (num > maiorNumero) maiorNumero = num;
            }
        });
        const proximoSku = "BW-" + String(maiorNumero + 1).padStart(3, "0");
        const inputSku = document.getElementById("sku");
        inputSku.value = proximoSku;
        validarCampo("sku", true, "");
    });
}

document.querySelectorAll("[data-preset-img]").forEach(function (botaoPreset) {
    botaoPreset.addEventListener("click", function () {
        imagemAtualBase64 = botaoPreset.dataset.presetImg;
        previewImagem.src = imagemAtualBase64;
        previewImagem.hidden = false;
        validarCampo("imagem", true, "");
    });
});

/* =========================================================================
   TRATAMENTO DE UPLOAD DE IMAGEM (Redimensiona para caber no localStorage)
========================================================================= */
inputImagem.addEventListener("change", function (evento) {
    const arquivo = evento.target.files[0];
    if (!arquivo) return;

    const leitor = new FileReader();
    leitor.onload = function (e) {
        const img = new Image();
        img.onload = function () {
            const canvas = document.createElement("canvas");
            const larguraMax = 400;
            const escala = Math.min(1, larguraMax / img.width);
            canvas.width = img.width * escala;
            canvas.height = img.height * escala;

            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

            imagemAtualBase64 = canvas.toDataURL("image/jpeg", 0.82);
            previewImagem.src = imagemAtualBase64;
            previewImagem.hidden = false;
            validarCampo("imagem", true, "");
        };
        img.src = e.target.result;
    };
    leitor.readAsDataURL(arquivo);
});

/* =========================================================================
   REQUISITO 3 (Parte A): Aplicação de Máscaras durante a digitação
========================================================================= */
document.getElementById("sku").addEventListener("input", function (e) {
    e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "");
});

document.getElementById("preco").addEventListener("input", function (e) {
    let valor = e.target.value.replace(/\D/g, "");
    if (valor === "") {
        e.target.value = "";
        return;
    }
    valor = (Number(valor) / 100).toFixed(2);
    e.target.value = valor.replace(".", ",");
});

document.getElementById("lote").addEventListener("input", function (e) {
    e.target.value = e.target.value
        .replace(/\D/g, "")
        .replace(/(\d{2})(\d)/, "$1/$2")
        .replace(/(\d{2})(\d)/, "$1/$2")
        .slice(0, 10);
});

document.getElementById("cnpj").addEventListener("input", function (e) {
    e.target.value = e.target.value
        .replace(/\D/g, "")
        .replace(/^(\d{2})(\d)/, "$1.$2")
        .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
        .replace(/\.(\d{3})(\d)/, ".$1/$2")
        .replace(/(\d{4})(\d)/, "$1-$2")
        .slice(0, 18);
});

document.getElementById("telefone").addEventListener("input", function (e) {
    e.target.value = e.target.value
        .replace(/\D/g, "")
        .replace(/^(\d{2})(\d)/g, "($1) $2")
        .replace(/(\d{4,5})(\d{4})$/, "$1-$2")
        .slice(0, 15);
});

document.getElementById("cep").addEventListener("input", function (e) {
    e.target.value = e.target.value
        .replace(/\D/g, "")
        .replace(/^(\d{5})(\d)/, "$1-$2")
        .slice(0, 9);
});

/* =========================================================================
   REQUISITO 3 (Parte B): Validação de campos obrigatórios ao clicar em Cadastrar
========================================================================= */
function validarCampo(idCampo, condicaoValida, mensagemErro) {
    const campo = document.getElementById(idCampo);
    const spanErro = document.getElementById("erro-" + idCampo);

    if (!condicaoValida) {
        campo.classList.add("campo-invalido");
        spanErro.textContent = mensagemErro;
        return false;
    } else {
        campo.classList.remove("campo-invalido");
        spanErro.textContent = "";
        return true;
    }
}

function mostrarMensagem(texto, tipoErro = false) {
    const divMensagem = document.getElementById("mensagem-sistema");
    divMensagem.textContent = texto;
    divMensagem.className = tipoErro ? "alerta alerta-erro" : "alerta alerta-sucesso";
    divMensagem.hidden = false;

    clearTimeout(divMensagem._timer);
    divMensagem._timer = setTimeout(function () {
        divMensagem.hidden = true;
    }, 3800);
}

formProduto.addEventListener("submit", function (evento) {
    evento.preventDefault();

    const sku = document.getElementById("sku").value.trim();
    const nome = document.getElementById("nome").value.trim();
    const categoria = document.getElementById("categoria").value;
    const preco = document.getElementById("preco").value.trim();
    const quantidade = document.getElementById("quantidade").value.trim();
    const peso = document.getElementById("peso").value.trim();
    const lote = document.getElementById("lote").value.trim();
    const fornecedor = document.getElementById("fornecedor").value.trim();
    const cnpj = document.getElementById("cnpj").value.trim();
    const telefone = document.getElementById("telefone").value.trim();
    const cep = document.getElementById("cep").value.trim();

    let formValido = true;
    formValido = validarCampo("sku", sku.length >= 3, "Informe o código SKU (mín. 3 caracteres).") && formValido;
    formValido = validarCampo("nome", nome.length >= 3, "Informe o nome do produto.") && formValido;
    formValido = validarCampo("categoria", categoria !== "", "Selecione uma categoria.") && formValido;
    formValido = validarCampo("preco", preco !== "" && preco !== "0,00", "Informe um preço válido.") && formValido;
    formValido = validarCampo("quantidade", quantidade !== "" && Number(quantidade) > 0, "Informe uma quantidade maior que 0.") && formValido;
    formValido = validarCampo("peso", peso.length >= 2, "Informe o peso ou volume.") && formValido;
    formValido = validarCampo("lote", lote.length === 10, "Informe a data completa (DD/MM/AAAA).") && formValido;
    formValido = validarCampo("fornecedor", fornecedor.length >= 3, "Informe o nome do fornecedor.") && formValido;
    formValido = validarCampo("cnpj", cnpj.length === 18, "Preencha o CNPJ completo (14 dígitos).") && formValido;
    formValido = validarCampo("telefone", telefone.length >= 14, "Preencha o telefone com DDD.") && formValido;
    formValido = validarCampo("cep", cep.length === 9, "Preencha o CEP completo (00000-000).") && formValido;
    formValido = validarCampo("imagem", imagemAtualBase64 !== "", "Selecione uma imagem ou escolha da galeria.") && formValido;

    if (!formValido) {
        mostrarMensagem("Por favor, preencha corretamente todos os campos obrigatórios destacados.", true);
        return;
    }

    const itemProjeto = {
        sku,
        nome,
        categoria,
        preco,
        quantidade,
        peso,
        lote,
        fornecedor,
        cnpj,
        telefone,
        cep,
        imagem: imagemAtualBase64
    };

    const indiceEdicao = campoIndiceEdicao.value;

    if (indiceEdicao === "") {
        listaProdutos.push(itemProjeto);
        mostrarMensagem("Equipamento cadastrado com sucesso no arsenal BeWater!");
    } else {
        listaProdutos[Number(indiceEdicao)] = itemProjeto;
        mostrarMensagem("Dados do equipamento alterados com sucesso!");
    }

    salvarNoNavegador();
    limparFormulario();
    abrirTelaListar();
});

/* =========================================================================
   REQUISITO 4: Listar os dados em tempo de execução com Busca, Filtro, Ordenação, Editar e Excluir
========================================================================= */
function renderizarTabela() {
    const tbody = document.getElementById("corpo-tabela");
    atualizarKPIs();

    const termoBusca = (document.getElementById("busca-tabela")?.value || "").trim().toLowerCase();
    const filtroCat = document.getElementById("filtro-categoria-tabela")?.value || "todas";
    const filtroEst = document.getElementById("filtro-estoque-tabela")?.value || "todos";
    const ordem = document.getElementById("ordenar-tabela")?.value || "padrao";

    tbody.innerHTML = "";

    const itensMapeados = listaProdutos.map(function (item, indexOriginal) {
        return { item, indexOriginal };
    }).filter(function (par) {
        const it = par.item;
        const qtd = Number(it.quantidade) || 0;

        const bateBusca = !termoBusca ||
            it.nome.toLowerCase().includes(termoBusca) ||
            it.sku.toLowerCase().includes(termoBusca) ||
            it.fornecedor.toLowerCase().includes(termoBusca) ||
            it.cnpj.toLowerCase().includes(termoBusca);

        const bateCategoria = filtroCat === "todas" || it.categoria === filtroCat;
        const bateEstoque =
            filtroEst === "todos" ||
            (filtroEst === "baixo" && qtd < 15) ||
            (filtroEst === "normal" && qtd >= 15);

        return bateBusca && bateCategoria && bateEstoque;
    });

    if (ordem === "nome-asc") {
        itensMapeados.sort((a, b) => a.item.nome.localeCompare(b.item.nome, "pt-BR"));
    } else if (ordem === "preco-desc") {
        itensMapeados.sort((a, b) => precoParaNumero(b.item.preco) - precoParaNumero(a.item.preco));
    } else if (ordem === "preco-asc") {
        itensMapeados.sort((a, b) => precoParaNumero(a.item.preco) - precoParaNumero(b.item.preco));
    } else if (ordem === "estoque-asc") {
        itensMapeados.sort((a, b) => Number(a.item.quantidade) - Number(b.item.quantidade));
    } else if (ordem === "estoque-desc") {
        itensMapeados.sort((a, b) => Number(b.item.quantidade) - Number(a.item.quantidade));
    }

    if (itensMapeados.length === 0) {
        tbody.innerHTML = '<tr><td colspan="11">Nenhum equipamento encontrado para os filtros aplicados.</td></tr>';
        return;
    }

    itensMapeados.forEach(function (par) {
        const item = par.item;
        const index = par.indexOriginal;
        const foto = item.imagem || "imagens/garrafa1.png";
        const qtdNum = Number(item.quantidade) || 0;
        const classeEstoque = qtdNum < 15 ? "badge-estoque badge-estoque-baixo" : "badge-estoque badge-estoque-ok";

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><img src="${foto}" alt="${item.nome}" class="thumb-tabela" onerror="this.onerror=null;this.src='imagens/garrafa1.png';"></td>
            <td><strong>${item.sku}</strong></td>
            <td><strong>${item.nome}</strong></td>
            <td>${item.categoria}</td>
            <td>R$ ${item.preco}</td>
            <td>
                <div class="estoque-inline">
                    <button type="button" class="btn-estoque-step" onclick="ajustarEstoqueRapido(${index}, -1)" title="Reduzir 1 unidade">-</button>
                    <span class="${classeEstoque}">${qtdNum} un.</span>
                    <button type="button" class="btn-estoque-step" onclick="ajustarEstoqueRapido(${index}, 1)" title="Adicionar 1 unidade">+</button>
                </div>
            </td>
            <td>${item.peso}</td>
            <td>${item.lote}</td>
            <td>${item.fornecedor}<br><small>${item.cnpj}</small></td>
            <td>${item.telefone}<br><small>CEP: ${item.cep}</small></td>
            <td>
                <div class="acoes-celula">
                    <button type="button" class="btn-editar" onclick="carregarParaEdicao(${index})">Editar</button>
                    <button type="button" class="btn-duplicar" onclick="duplicarItem(${index})" title="Duplicar para novo SKU">Duplicar</button>
                    <button type="button" class="btn-excluir" onclick="confirmarExclusao(${index})">Excluir</button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Eventos de busca, filtro e ordenação
["busca-tabela", "filtro-categoria-tabela", "filtro-estoque-tabela", "ordenar-tabela"].forEach(function (idElemento) {
    const el = document.getElementById(idElemento);
    if (el) {
        el.addEventListener("input", renderizarTabela);
        el.addEventListener("change", renderizarTabela);
    }
});

// Ajuste rápido de estoque direto na tabela
window.ajustarEstoqueRapido = function (index, delta) {
    const item = listaProdutos[index];
    if (!item) return;
    const novaQtd = Math.max(0, (Number(item.quantidade) || 0) + delta);
    item.quantidade = String(novaQtd);
    salvarNoNavegador();
    renderizarTabela();
};

// Duplicar produto para facilitar cadastro de variações
window.duplicarItem = function (index) {
    const item = listaProdutos[index];
    if (!item) return;

    campoIndiceEdicao.value = "";
    document.getElementById("sku").value = item.sku + "-V2";
    document.getElementById("nome").value = item.nome + " (Edição Especial)";
    document.getElementById("categoria").value = item.categoria;
    document.getElementById("preco").value = item.preco;
    document.getElementById("quantidade").value = item.quantidade;
    document.getElementById("peso").value = item.peso;
    document.getElementById("lote").value = item.lote;
    document.getElementById("fornecedor").value = item.fornecedor;
    document.getElementById("cnpj").value = item.cnpj;
    document.getElementById("telefone").value = item.telefone;
    document.getElementById("cep").value = item.cep;

    imagemAtualBase64 = item.imagem || "imagens/garrafa1.png";
    previewImagem.src = imagemAtualBase64;
    previewImagem.hidden = false;

    tituloFormulario.textContent = "Cadastrar Variação Duplicada";
    btnSalvar.textContent = "Cadastrar Variação";
    btnCancelar.hidden = false;

    abrirTelaCadastrar();
    mostrarMensagem("Dados copiados! Ajuste o SKU ou o nome e clique em Cadastrar.");
};

/* =========================================================================
   REQUISITO 5: Ao clicar em Editar, carregar a tela de cadastro com os dados
========================================================================= */
window.carregarParaEdicao = function (index) {
    const item = listaProdutos[index];

    campoIndiceEdicao.value = index;
    document.getElementById("sku").value = item.sku;
    document.getElementById("nome").value = item.nome;
    document.getElementById("categoria").value = item.categoria;
    document.getElementById("preco").value = item.preco;
    document.getElementById("quantidade").value = item.quantidade;
    document.getElementById("peso").value = item.peso;
    document.getElementById("lote").value = item.lote;
    document.getElementById("fornecedor").value = item.fornecedor;
    document.getElementById("cnpj").value = item.cnpj;
    document.getElementById("telefone").value = item.telefone;
    document.getElementById("cep").value = item.cep;

    imagemAtualBase64 = item.imagem || "imagens/garrafa1.png";
    previewImagem.src = imagemAtualBase64;
    previewImagem.hidden = false;

    tituloFormulario.textContent = "Editar Item: " + item.nome;
    btnSalvar.textContent = "Salvar Alteração";
    btnCancelar.hidden = false;

    abrirTelaCadastrar();
};

/* =========================================================================
   REQUISITO 6: Ao clicar em Excluir, confirmar a deleção
========================================================================= */
const modalExclusao = document.getElementById("modal-exclusao");
const modalTexto = document.getElementById("modal-texto");
const btnModalCancelar = document.getElementById("btn-modal-cancelar");
const btnModalConfirmar = document.getElementById("btn-modal-confirmar");

window.confirmarExclusao = function (index) {
    const item = listaProdutos[index];
    if (!item) return;

    if (modalExclusao && modalTexto) {
        indicePendenteExclusao = index;
        modalTexto.textContent = `Deseja realmente EXCLUIR o registro "${item.nome}" (SKU: ${item.sku}) do sistema?`;
        modalExclusao.hidden = false;
        return;
    }

    const confirmou = window.confirm(`Deseja realmente EXCLUIR o registro "${item.nome}" (SKU: ${item.sku})?`);
    if (confirmou) {
        listaProdutos.splice(index, 1);
        salvarNoNavegador();
        renderizarTabela();
        mostrarMensagem(`O item "${item.nome}" foi excluído.`);
    }
};

if (btnModalCancelar && btnModalConfirmar && modalExclusao) {
    btnModalCancelar.addEventListener("click", function () {
        indicePendenteExclusao = null;
        modalExclusao.hidden = true;
    });

    btnModalConfirmar.addEventListener("click", function () {
        if (indicePendenteExclusao !== null && listaProdutos[indicePendenteExclusao]) {
            const removido = listaProdutos[indicePendenteExclusao];
            listaProdutos.splice(indicePendenteExclusao, 1);
            salvarNoNavegador();
            renderizarTabela();
            mostrarMensagem(`O item "${removido.nome}" foi excluído com sucesso.`);
        }
        indicePendenteExclusao = null;
        modalExclusao.hidden = true;
    });
}

/* =========================================================================
   NOVO RECURSO: EXPORTAÇÃO CSV / JSON E RESTAURAÇÃO DE FÁBRICA
========================================================================= */
const btnExportarCsv = document.getElementById("btn-exportar-csv");
if (btnExportarCsv) {
    btnExportarCsv.addEventListener("click", function () {
        const cabecalho = ["SKU", "Nome", "Categoria", "Preco", "Quantidade", "Peso", "Lote", "Fornecedor", "CNPJ", "Telefone", "CEP"];
        const linhas = listaProdutos.map(p => [
            p.sku, p.nome, p.categoria, p.preco, p.quantidade, p.peso, p.lote, p.fornecedor, p.cnpj, p.telefone, p.cep
        ].map(v => `"${String(v || "").replace(/"/g, '""')}"`).join(";"));

        const csvConteudo = "\uFEFF" + [cabecalho.join(";"), ...linhas].join("\n");
        const blob = new Blob([csvConteudo], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "estoque-bewater-darkmar.csv";
        link.click();
        URL.revokeObjectURL(url);
        mostrarMensagem("Relatório CSV exportado com sucesso!");
    });
}

const btnExportarJson = document.getElementById("btn-exportar-json");
if (btnExportarJson) {
    btnExportarJson.addEventListener("click", function () {
        const blob = new Blob([JSON.stringify(listaProdutos, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "backup-bewater-produtos.json";
        link.click();
        URL.revokeObjectURL(url);
        mostrarMensagem("Backup JSON gerado com sucesso!");
    });
}

const btnRestaurarPadrao = document.getElementById("btn-restaurar-padrao");
if (btnRestaurarPadrao) {
    btnRestaurarPadrao.addEventListener("click", function () {
        listaProdutos = [...DADOS_INICIAIS];
        salvarNoNavegador();
        renderizarTabela();
        mostrarMensagem("Arsenal padrão restaurado com os 4 equipamentos oficiais BeWater!");
    });
}

/* =========================================================================
   NOVO RECURSO: PAINEL DE INTELIGÊNCIA & MÉTRICAS
========================================================================= */
function renderizarMetricas() {
    atualizarKPIs();

    // 1. Gráfico de Valor por Categoria
    const containerGrafico = document.getElementById("grafico-categorias");
    if (containerGrafico) {
        const mapaCat = {};
        let totalGeral = 0;

        listaProdutos.forEach(function (item) {
            const val = (Number(item.quantidade) || 0) * precoParaNumero(item.preco);
            mapaCat[item.categoria] = (mapaCat[item.categoria] || 0) + val;
            totalGeral += val;
        });

        containerGrafico.innerHTML = "";
        Object.keys(mapaCat).forEach(function (cat) {
            const valorCat = mapaCat[cat];
            const pct = totalGeral > 0 ? Math.round((valorCat / totalGeral) * 100) : 0;

            const div = document.createElement("div");
            div.className = "bar-row";
            div.innerHTML = `
                <div class="bar-head">
                    <strong>${cat}</strong>
                    <span>${formatarMoeda(valorCat)} (${pct}%)</span>
                </div>
                <div class="bar-track">
                    <div class="bar-fill" style="width: ${pct}%"></div>
                </div>
            `;
            containerGrafico.appendChild(div);
        });
    }

    // 2. Radar de Reposição
    const listaAlertas = document.getElementById("lista-alertas-estoque");
    if (listaAlertas) {
        listaAlertas.innerHTML = "";
        const criticos = listaProdutos.filter(item => Number(item.quantidade) < 25);

        if (criticos.length === 0) {
            listaAlertas.innerHTML = `<li class="alert-stock-item"><span>Todos os equipamentos estão com estoque elevado.</span><span class="badge-estoque badge-estoque-ok">100% OK</span></li>`;
        } else {
            criticos.forEach(function (item) {
                const li = document.createElement("li");
                li.className = "alert-stock-item";
                li.innerHTML = `
                    <div>
                        <strong>${item.nome}</strong> <small>(${item.sku})</small><br>
                        <small>Fornecedor: ${item.fornecedor}</small>
                    </div>
                    <span class="badge-estoque badge-estoque-baixo">${item.quantidade} un.</span>
                `;
                listaAlertas.appendChild(li);
            });
        }
    }

    // 3. Contas Cadastradas no Navegador
    const listaContasEl = document.getElementById("lista-contas-admin");
    if (listaContasEl) {
        listaContasEl.innerHTML = "";
        const contas = JSON.parse(localStorage.getItem(CHAVE_CONTAS) || "[]");
        if (contas.length === 0) {
            listaContasEl.innerHTML = `<li class="account-admin-item"><span>Nenhuma conta registrada ainda em Cadastro.html.</span></li>`;
        } else {
            contas.forEach(function (conta) {
                const li = document.createElement("li");
                li.className = "account-admin-item";
                li.innerHTML = `
                    <div>
                        <strong>${conta.nome || "Membro BeWater"}</strong><br>
                        <small>${conta.email}</small>
                    </div>
                    <span class="badge-estoque badge-estoque-ok">PBKDF2 Ativo</span>
                `;
                listaContasEl.appendChild(li);
            });
        }
    }
}

/* =========================================================================
   Funções Auxiliares de Persistência
========================================================================= */
function limparFormulario() {
    formProduto.reset();
    campoIndiceEdicao.value = "";
    imagemAtualBase64 = "";
    previewImagem.src = "";
    previewImagem.hidden = true;

    tituloFormulario.textContent = "Cadastrar Novo Item do Projeto";
    btnSalvar.textContent = "Cadastrar Equipamento";
    btnCancelar.hidden = true;

    document.querySelectorAll(".erro").forEach(el => el.textContent = "");
    document.querySelectorAll(".campo-invalido").forEach(el => el.classList.remove("campo-invalido"));
}

btnCancelar.addEventListener("click", limparFormulario);

function salvarNoNavegador() {
    try {
        localStorage.setItem(CHAVE_STORAGE, JSON.stringify(listaProdutos));
        atualizarKPIs();
    } catch (e) {
        mostrarMensagem("Erro ao salvar: a imagem escolhida é muito pesada.", true);
    }
}

function inicializarSistema() {
    const dadosSalvos = localStorage.getItem(CHAVE_STORAGE);
    if (dadosSalvos) {
        listaProdutos = JSON.parse(dadosSalvos);
        // Garante que o 4º item (Filtro Portátil) esteja disponível caso a lista antiga tivesse só os 3 iniciais
        if (listaProdutos.length === 3 && !listaProdutos.some(p => p.sku === "BW-004")) {
            listaProdutos.push(DADOS_INICIAIS[3]);
            salvarNoNavegador();
        }
    } else {
        listaProdutos = [...DADOS_INICIAIS];
        salvarNoNavegador();
    }
    renderizarTabela();
}

inicializarSistema();
