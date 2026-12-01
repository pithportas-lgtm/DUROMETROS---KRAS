/* ============================================================
   NAVEGAÇÃO — DURÔMETROS KRAS
   Arquivo: navegacao.js na RAIZ de "PAG PRODUTOS - DUR"
   Calcula a profundidade da pasta atual automaticamente:
   funciona em 540/Leeb, em PORTÁTIL/Live/UCI ou em qualquer
   outra combinação, sem precisar mexer nos caminhos.
   ============================================================ */

var KRAS_DUROMETRO = [
  { path: '540/Leeb',           chave: '540-LEEB',  nome: '540 Leeb',    sub: 'Entrada Leeb' },
  { path: '540/UCI',            chave: '540-UCI',   nome: '540 UCI',     sub: 'Entrada UCI' },
  { path: '550/Leeb',           chave: 'LEEB',      nome: '550 Leeb',    sub: 'Rebote dinâmico' },
  { path: '550/UCI',            chave: 'UCI',       nome: '550 UCI',     sub: 'Impedância ultrassônica' },
  { path: '550/Rockwel',        chave: 'ROCKWELL',  nome: '550 Rockwell',sub: 'Indentação direta' },
  { path: 'PORTÁTIL/Bambino',   chave: 'BAMBINO-2', nome: 'Bambino 2',   sub: 'Leeb de bolso' },
  { path: 'PORTÁTIL/Live/Leeb', chave: 'LIVE-LEEB', nome: 'Live Leeb D', sub: 'Rebote sem fios' },
  { path: 'PORTÁTIL/Live/UCI',  chave: 'LIVE-UCI',  nome: 'Live UCI',    sub: 'Ultrassônico sem fios' }
];

(function () {
  'use strict';

  /* ---------- Segmentos da URL atual, sem o arquivo ---------- */
  function segmentosDaPagina() {
    var partes = window.location.pathname.split('/').filter(function (p) { return p !== ''; });
    if (partes.length && partes[partes.length - 1].indexOf('.') !== -1) {
      partes.pop();
    }
    return partes.map(function (p) { return decodeURIComponent(p); });
  }

  /* ---------- Descobre qual item da lista corresponde à página ---------- */
  function modeloAtual() {
    var url = segmentosDaPagina().join('/').toLowerCase();
    var achado = null;
    var maior = -1;

    for (var i = 0; i < KRAS_DUROMETRO.length; i++) {
      var alvo = KRAS_DUROMETRO[i].path.toLowerCase();
      if (url === alvo || url.slice(-(alvo.length + 1)) === '/' + alvo) {
        var tamanho = alvo.split('/').length;
        if (tamanho > maior) { achado = KRAS_DUROMETRO[i]; maior = tamanho; }
      }
    }
    return achado;
  }

  /* ---------- Caminho relativo entre duas pastas do projeto ---------- */
  function linkPara(alvo) {
    var atual = modeloAtual();
    if (!atual) return null;

    var de = atual.path.split('/');
    var para = alvo.path.split('/');
    var i = 0;
    while (i < de.length && i < para.length &&
           de[i].toLowerCase() === para[i].toLowerCase()) {
      i++;
    }

    var partes = [];
    for (var k = 0; k < de.length - i; k++) { partes.push('..'); }
    var caminho = partes.concat(para.slice(i)).join('/') + '/index.html';

    return encodeURI(caminho);
  }

  /* ---------- Marca o item ativo ---------- */
  function marcarAtivo() {
    var atual = modeloAtual();
    if (!atual) return;

    var alvos = document.querySelectorAll('[data-metodo]');
    for (var i = 0; i < alvos.length; i++) {
      var valor = (alvos[i].getAttribute('data-metodo') || '').toUpperCase();
      if (valor === atual.chave.toUpperCase()) {
        alvos[i].classList.add('is-active');
        alvos[i].setAttribute('aria-current', 'page');
      }
    }
  }

  /* ---------- Reescreve todos os links de navegação ---------- */
  function corrigirLinks() {
    var atual = modeloAtual();
    if (!atual) return;

    var alvos = document.querySelectorAll('[data-metodo]');
    for (var i = 0; i < alvos.length; i++) {
      var chave = (alvos[i].getAttribute('data-metodo') || '').toUpperCase();
      for (var j = 0; j < KRAS_DUROMETRO.length; j++) {
        if (KRAS_DUROMETRO[j].chave.toUpperCase() === chave) {
          var href = linkPara(KRAS_DUROMETRO[j]);
          if (href) { alvos[i].setAttribute('href', href); }
          break;
        }
      }
    }
  }

  /* ---------- Monta as abas, se o contêiner existir e estiver vazio ---------- */
  function montarAbas() {
    var alvo = document.getElementById('kras-metodos');
    if (!alvo || alvo.children.length > 0) return;

    var atual = modeloAtual();
    var html = '';
    for (var i = 0; i < KRAS_DUROMETRO.length; i++) {
      var m = KRAS_DUROMETRO[i];
      var ativo = (atual && m.chave === atual.chave) ? ' is-active' : '';
      html += '<a class="method-tab' + ativo + '" data-metodo="' + m.chave + '"' +
              ' href="' + linkPara(m) + '"><strong>' + m.nome +
              '</strong><span>' + m.sub + '</span></a>';
    }
    alvo.innerHTML = html;
  }

  /* ---------- Monta o page-changer, se o contêiner existir e estiver vazio ---------- */
  function montarPageChanger() {
    var alvo = document.getElementById('kras-navegacao');
    if (!alvo || alvo.children.length > 0) return;

    var atual = modeloAtual();
    var html = '<p>Navegue pelos durômetros</p><div class="page-changer-links">';
    for (var i = 0; i < KRAS_DUROMETRO.length; i++) {
      var m = KRAS_DUROMETRO[i];
      var ativo = (atual && m.chave === atual.chave) ? ' is-active' : '';
      html += '<a class="btn btn-outline btn-lg' + ativo + '" data-metodo="' + m.chave +
              '" href="' + linkPara(m) + '">' + m.nome.toUpperCase() + '</a>';
    }
    html += '</div>';
    alvo.innerHTML = html;
  }

  /* ---------- Inicializa ---------- */
  function iniciar() {
    montarAbas();
    montarPageChanger();
    corrigirLinks();
    marcarAtivo();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();