// Módulo 02 • Agenda, Calendário, Tarefas e Prazos

window.AbaAgenda = {
  visaoAtiva: 'calendario', // 'calendario' | 'lista'
  ano: new Date().getFullYear(),
  mes: new Date().getMonth(), // 0-11
  filtroPrazo: 'todos', // 'todos' | 'hoje' | 'semana' | 'mes' | 'atrasadas' | 'concluidas'
  filtroPrioridade: 'todas',
  filtroTexto: '',
  filtroClienteId: '',
  editandoTarefaId: null,

  nomesMeses: [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ],
  diasSemana: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],

  render() {
    const container = document.getElementById('tab-agenda');
    if (!container) return;

    const tarefas = Store.state.tarefas || [];
    const propostas = Store.state.propostas || [];

    // Estatísticas rápidas
    const hojeStr = this.getDataHojeFormatada();
    const pendentes = tarefas.filter((t) => t.status !== 'CONCLUIDA');
    const concluidas = tarefas.filter((t) => t.status === 'CONCLUIDA');
    const atrasadas = pendentes.filter((t) => t.dataPrazo && t.dataPrazo < hojeStr);
    const tarefasHoje = pendentes.filter((t) => t.dataPrazo === hojeStr);

    const propostasAprovadas = propostas.filter((p) => (p.status || '').toLowerCase() === 'aprovada');

    container.innerHTML = `
      <!-- Cabeçalho Principal -->
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <div class="flex items-center gap-2 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-1">
            <i data-lucide="calendar" class="w-4 h-4"></i>
            <span>Módulo 02 • Gestão de Tempo & Prazos</span>
          </div>
          <h1 class="text-2xl font-bold text-slate-900">Agenda & Tarefas</h1>
          <p class="text-sm text-slate-500 mt-0.5">Controle central de datas de eventos, afazeres, prazos e compromissos com clientes.</p>
        </div>

        <div class="flex items-center gap-2 flex-wrap">
          <!-- Alternador de Visão (Calendário x Lista) -->
          <div class="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
            <button
              type="button"
              onclick="AbaAgenda.alternarVisao('calendario')"
              class="px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                this.visaoAtiva === 'calendario'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }"
            >
              <i data-lucide="calendar-days" class="w-3.5 h-3.5"></i>
              <span>Calendário</span>
            </button>
            <button
              type="button"
              onclick="AbaAgenda.alternarVisao('lista')"
              class="px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                this.visaoAtiva === 'lista'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }"
            >
              <i data-lucide="check-square" class="w-3.5 h-3.5"></i>
              <span>Lista de Tarefas</span>
              ${pendentes.length > 0 ? `<span class="px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-800 text-[10px]">${pendentes.length}</span>` : ''}
            </button>
          </div>

          <!-- Botão Nova Tarefa -->
          <button
            type="button"
            onclick="AbaAgenda.abrirModalTarefa()"
            class="btn-primary"
          >
            <i data-lucide="plus-circle" class="w-4 h-4"></i>
            <span>Nova Tarefa</span>
          </button>
        </div>
      </div>

      <!-- Cards de Resumo Operacional -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div class="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs flex items-center gap-3">
          <div class="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <i data-lucide="clock" class="w-5 h-5"></i>
          </div>
          <div>
            <div class="text-xs font-semibold text-slate-500">Para Hoje</div>
            <div class="text-lg font-bold text-slate-800">${tarefasHoje.length}</div>
          </div>
        </div>

        <div class="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs flex items-center gap-3">
          <div class="w-10 h-10 rounded-lg ${atrasadas.length > 0 ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-400'} flex items-center justify-center shrink-0">
            <i data-lucide="alert-circle" class="w-5 h-5"></i>
          </div>
          <div>
            <div class="text-xs font-semibold ${atrasadas.length > 0 ? 'text-rose-600 font-bold' : 'text-slate-500'}">Atrasadas</div>
            <div class="text-lg font-bold ${atrasadas.length > 0 ? 'text-rose-600' : 'text-slate-800'}">${atrasadas.length}</div>
          </div>
        </div>

        <div class="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs flex items-center gap-3">
          <div class="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <i data-lucide="list-todo" class="w-5 h-5"></i>
          </div>
          <div>
            <div class="text-xs font-semibold text-slate-500">Pendentes</div>
            <div class="text-lg font-bold text-slate-800">${pendentes.length}</div>
          </div>
        </div>

        <div class="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs flex items-center gap-3">
          <div class="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <i data-lucide="party-popper" class="w-5 h-5"></i>
          </div>
          <div>
            <div class="text-xs font-semibold text-slate-500">Eventos Aprovados</div>
            <div class="text-lg font-bold text-emerald-700">${propostasAprovadas.length}</div>
          </div>
        </div>
      </div>

      <!-- Conteúdo da Visão Ativa -->
      ${this.visaoAtiva === 'calendario' ? this.renderSecaoCalendario() : this.renderSecaoListaTarefas()}
    `;

    if (window.lucide) window.lucide.createIcons();
  },

  getDataHojeFormatada() {
    const d = new Date();
    const ano = d.getFullYear();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  },

  alternarVisao(visao) {
    this.visaoAtiva = visao;
    this.render();
  },

  navegarMes(delta) {
    let novoMes = this.mes + delta;
    let novoAno = this.ano;
    if (novoMes < 0) {
      novoMes = 11;
      novoAno -= 1;
    } else if (novoMes > 11) {
      novoMes = 0;
      novoAno += 1;
    }
    this.mes = novoMes;
    this.ano = novoAno;
    this.render();
  },

  irParaHoje() {
    const agora = new Date();
    this.ano = agora.getFullYear();
    this.mes = agora.getMonth();
    this.render();
  },

  /**
   * ==========================================
   * VISÃO 1: CALENDÁRIO MENSAL
   * ==========================================
   */
  renderSecaoCalendario() {
    const ano = this.ano;
    const mes = this.mes;

    // Primeiro dia da semana (0=Dom, 6=Sáb) e total de dias do mês
    const primeiroDiaIndex = new Date(ano, mes, 1).getDay();
    const totalDiasMes = new Date(ano, mes + 1, 0).getDate();
    const totalDiasMesAnterior = new Date(ano, mes, 0).getDate();

    const hojeStr = this.getDataHojeFormatada();
    const propostas = Store.state.propostas || [];
    const tarefas = Store.state.tarefas || [];

    // Mapear eventos e tarefas por dia 'YYYY-MM-DD'
    const itensPorDia = {};

    propostas.forEach((p) => {
      if (p.dataEvento) {
        // Normaliza data caso venha YYYY-MM-DD ou formato DD/MM/YYYY
        let dStr = p.dataEvento;
        if (/^\d{2}\/\d{2}\/\d{4}$/.test(dStr)) {
          const parts = dStr.split('/');
          dStr = `${parts[2]}-${parts[1]}-${parts[0]}`;
        }
        if (!itensPorDia[dStr]) itensPorDia[dStr] = { eventos: [], tarefas: [] };
        itensPorDia[dStr].eventos.push(p);
      }
    });

    tarefas.forEach((t) => {
      if (t.dataPrazo) {
        if (!itensPorDia[t.dataPrazo]) itensPorDia[t.dataPrazo] = { eventos: [], tarefas: [] };
        itensPorDia[t.dataPrazo].tarefas.push(t);
      }
    });

    // Legenda de Cores
    const legendaHtml = `
      <div class="flex items-center gap-3 flex-wrap text-xs text-slate-600 mb-4 bg-white p-3 rounded-xl border border-slate-200">
        <span class="font-bold text-slate-700">Legenda:</span>
        <span class="inline-flex items-center gap-1.5">
          <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-2xs"></span>
          <span>Evento Aprovado</span>
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-2xs"></span>
          <span>Em Negociação</span>
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-2xs"></span>
          <span>Realizada</span>
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-2xs"></span>
          <span>Em Aberto</span>
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-2xs"></span>
          <span>Tarefa / Prazo</span>
        </span>
      </div>
    `;

    // Cabeçalho da Grade (Dom a Sáb)
    const headersHtml = this.diasSemana
      .map(
        (dia, idx) => `
        <div class="text-center py-2 text-xs font-bold uppercase tracking-wider ${
          idx === 0 || idx === 6 ? 'text-blue-600 bg-blue-50/50' : 'text-slate-600 bg-slate-50'
        }">
          ${dia}
        </div>
      `
      )
      .join('');

    // Células dos dias
    let celulasHtml = '';

    // Dias do mês anterior para completar a primeira semana
    for (let i = primeiroDiaIndex - 1; i >= 0; i--) {
      const diaNum = totalDiasMesAnterior - i;
      celulasHtml += `
        <div class="min-h-[105px] p-1.5 bg-slate-50/60 border-b border-r border-slate-100 text-slate-300 select-none">
          <span class="text-xs font-semibold">${diaNum}</span>
        </div>
      `;
    }

    // Dias do mês atual
    for (let dia = 1; dia <= totalDiasMes; dia++) {
      const diaPad = String(dia).padStart(2, '0');
      const mesPad = String(mes + 1).padStart(2, '0');
      const dataIso = `${ano}-${mesPad}-${diaPad}`;
      const isHoje = dataIso === hojeStr;

      const itens = itensPorDia[dataIso] || { eventos: [], tarefas: [] };
      const eventosDia = itens.eventos;
      const tarefasDia = itens.tarefas;

      // Pills de eventos
      const eventosChipsHtml = eventosDia
        .map((p) => {
          const st = (p.status || 'Em Aberto').toLowerCase();
          let classePill = 'bg-blue-50 text-blue-800 border-blue-200';
          let dotCor = 'bg-blue-500';

          if (st === 'aprovada') {
            classePill = 'bg-emerald-50 text-emerald-900 border-emerald-300 font-bold shadow-2xs ring-1 ring-emerald-400/40';
            dotCor = 'bg-emerald-500';
          } else if (st === 'em negociação' || st === 'em negociacao') {
            classePill = 'bg-amber-50 text-amber-900 border-amber-300';
            dotCor = 'bg-amber-500';
          } else if (st === 'realizada') {
            classePill = 'bg-indigo-50 text-indigo-900 border-indigo-300';
            dotCor = 'bg-indigo-500';
          } else if (st === 'cancelada') {
            classePill = 'bg-rose-50 text-rose-800 border-rose-200 line-through opacity-75';
            dotCor = 'bg-rose-500';
          }

          const titulo = `${p.codigo || 'PROP'} • ${p.nomeEvento || 'Evento'}`;
          return `
            <div
              onclick="AbaAgenda.abrirModalDetalhesEvento('${p.id}')"
              class="group/pill cursor-pointer px-1.5 py-1 rounded-md text-[11px] leading-tight border ${classePill} flex items-center gap-1.5 truncate transition-all hover:scale-[1.02] hover:shadow-xs mb-1"
              title="${titulo} (${p.status || 'Status'})"
            >
              <span class="w-1.5 h-1.5 rounded-full ${dotCor} shrink-0"></span>
              <span class="truncate font-medium">${p.nomeEvento || p.codigo}</span>
            </div>
          `;
        })
        .join('');

      // Pills de tarefas
      const tarefasChipsHtml = tarefasDia
        .map((t) => {
          const concluida = t.status === 'CONCLUIDA';
          let corPrioridade = 'border-blue-200 text-blue-800 bg-blue-50/70';
          let iconeCor = 'text-blue-500';

          if (t.prioridade === 'ALTA') {
            corPrioridade = 'border-rose-200 text-rose-800 bg-rose-50/80';
            iconeCor = 'text-rose-500';
          } else if (t.prioridade === 'MEDIA') {
            corPrioridade = 'border-amber-200 text-amber-800 bg-amber-50/80';
            iconeCor = 'text-amber-500';
          }

          if (concluida) {
            corPrioridade = 'border-slate-200 text-slate-400 bg-slate-50 line-through opacity-65';
            iconeCor = 'text-emerald-500';
          }

          return `
            <div
              onclick="AbaAgenda.abrirModalTarefa('${t.id}')"
              class="group/tar cursor-pointer px-1.5 py-1 rounded-md text-[11px] leading-tight border ${corPrioridade} flex items-center justify-between gap-1 truncate transition-all hover:scale-[1.02] hover:shadow-xs mb-1"
              title="${t.titulo}${t.horaPrazo ? ' às ' + t.horaPrazo : ''} (${t.status})"
            >
              <div class="flex items-center gap-1 min-w-0 truncate">
                <i data-lucide="${concluida ? 'check-circle-2' : 'clock'}" class="w-3 h-3 ${iconeCor} shrink-0"></i>
                <span class="truncate font-normal">${t.horaPrazo ? t.horaPrazo + ' ' : ''}${t.titulo}</span>
              </div>
            </div>
          `;
        })
        .join('');

      celulasHtml += `
        <div class="min-h-[115px] p-2 bg-white border-b border-r border-slate-200 flex flex-col justify-between group transition-colors hover:bg-slate-50/60 ${
          isHoje ? 'bg-blue-50/30 ring-2 ring-blue-500 ring-inset rounded-sm' : ''
        }">
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <span class="text-xs font-bold ${
                isHoje
                  ? 'w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center -ml-1 -mt-1 shadow-2xs'
                  : 'text-slate-700'
              }">
                ${dia}
              </span>
              <button
                type="button"
                onclick="AbaAgenda.abrirModalTarefa(null, '${dataIso}')"
                class="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded text-slate-400 hover:text-blue-600 hover:bg-blue-50"
                title="Adicionar tarefa neste dia"
              >
                <i data-lucide="plus" class="w-3.5 h-3.5"></i>
              </button>
            </div>

            <!-- Listagem de Eventos e Tarefas do Dia -->
            <div class="space-y-0.5">
              ${eventosChipsHtml}
              ${tarefasChipsHtml}
            </div>
          </div>

          ${
            eventosDia.length === 0 && tarefasDia.length === 0
              ? `<div class="h-1"></div>`
              : ''
          }
        </div>
      `;
    }

    // Dias restantes para preencher a última linha da semana
    const totalCelulasAteAgora = primeiroDiaIndex + totalDiasMes;
    const diasFaltandoFim = totalCelulasAteAgora % 7 === 0 ? 0 : 7 - (totalCelulasAteAgora % 7);
    for (let j = 1; j <= diasFaltandoFim; j++) {
      celulasHtml += `
        <div class="min-h-[105px] p-1.5 bg-slate-50/60 border-b border-r border-slate-100 text-slate-300 select-none">
          <span class="text-xs font-semibold">${j}</span>
        </div>
      `;
    }

    return `
      <!-- Barra de Controle do Mês -->
      <div class="bg-white border border-slate-200 rounded-xl p-4 mb-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <button
            type="button"
            onclick="AbaAgenda.navegarMes(-1)"
            class="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-all"
            title="Mês Anterior"
          >
            <i data-lucide="chevron-left" class="w-4 h-4"></i>
          </button>
          <button
            type="button"
            onclick="AbaAgenda.irParaHoje()"
            class="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-all"
            title="Ir para o mês atual"
          >
            Hoje
          </button>
          <button
            type="button"
            onclick="AbaAgenda.navegarMes(1)"
            class="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-all"
            title="Próximo Mês"
          >
            <i data-lucide="chevron-right" class="w-4 h-4"></i>
          </button>
          <span class="text-lg font-bold text-slate-900 ml-2">
            ${this.nomesMeses[mes]} <span class="text-slate-400 font-normal">${ano}</span>
          </span>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            onclick="AbaAgenda.alternarVisao('lista')"
            class="btn-secondary text-xs"
          >
            <i data-lucide="list" class="w-3.5 h-3.5"></i>
            <span>Ver em Lista</span>
          </button>
        </div>
      </div>

      ${legendaHtml}

      <!-- Grid Calendário -->
      <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden mb-8">
        <div class="grid grid-cols-7 border-b border-slate-200">
          ${headersHtml}
        </div>
        <div class="grid grid-cols-7 border-l border-t border-slate-200">
          ${celulasHtml}
        </div>
      </div>
    `;
  },

  /**
   * ==========================================
   * VISÃO 2: PAINEL GERAL DE TAREFAS
   * ==========================================
   */
  renderSecaoListaTarefas() {
    const tarefas = this.getTarefasFiltradas();
    const hojeStr = this.getDataHojeFormatada();

    // Contadores para os filtros
    const todasTarefas = Store.state.tarefas || [];
    const countTotal = todasTarefas.length;
    const countPendentes = todasTarefas.filter((t) => t.status !== 'CONCLUIDA').length;
    const countConcluidas = todasTarefas.filter((t) => t.status === 'CONCLUIDA').length;
    const countHoje = todasTarefas.filter((t) => t.status !== 'CONCLUIDA' && t.dataPrazo === hojeStr).length;
    const countAtrasadas = todasTarefas.filter((t) => t.status !== 'CONCLUIDA' && t.dataPrazo && t.dataPrazo < hojeStr).length;

    // Calcular semana (próximos 7 dias)
    const seteDiasDepois = new Date();
    seteDiasDepois.setDate(seteDiasDepois.getDate() + 7);
    const limiteSemanaStr = seteDiasDepois.toISOString().split('T')[0];
    const countSemana = todasTarefas.filter(
      (t) => t.status !== 'CONCLUIDA' && t.dataPrazo && t.dataPrazo >= hojeStr && t.dataPrazo <= limiteSemanaStr
    ).length;

    const clientes = Store.state.clientes || [];

    return `
      <!-- Barra de Filtros & Busca -->
      <div class="bg-white border border-slate-200 rounded-xl p-4 mb-5 shadow-sm space-y-4">
        <!-- Pílulas de Filtro de Prazo -->
        <div class="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onclick="AbaAgenda.setFiltroPrazo('todos')"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              this.filtroPrazo === 'todos'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }"
          >
            <span>Todas</span>
            <span class="px-1.5 py-0.2 rounded-full text-[10px] ${this.filtroPrazo === 'todos' ? 'bg-blue-700 text-white' : 'bg-slate-200 text-slate-700'}">${countPendentes}</span>
          </button>

          <button
            type="button"
            onclick="AbaAgenda.setFiltroPrazo('hoje')"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              this.filtroPrazo === 'hoje'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
            }"
          >
            <i data-lucide="sun" class="w-3.5 h-3.5"></i>
            <span>Tarefas de Hoje</span>
            <span class="px-1.5 py-0.2 rounded-full text-[10px] ${this.filtroPrazo === 'hoje' ? 'bg-amber-700 text-white' : 'bg-amber-200 text-amber-900'}">${countHoje}</span>
          </button>

          <button
            type="button"
            onclick="AbaAgenda.setFiltroPrazo('semana')"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              this.filtroPrazo === 'semana'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }"
          >
            <i data-lucide="calendar" class="w-3.5 h-3.5"></i>
            <span>Esta Semana</span>
            <span class="px-1.5 py-0.2 rounded-full text-[10px] ${this.filtroPrazo === 'semana' ? 'bg-blue-700 text-white' : 'bg-slate-200 text-slate-700'}">${countSemana}</span>
          </button>

          <button
            type="button"
            onclick="AbaAgenda.setFiltroPrazo('mes')"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              this.filtroPrazo === 'mes'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }"
          >
            <i data-lucide="calendar-range" class="w-3.5 h-3.5"></i>
            <span>Este Mês</span>
          </button>

          <button
            type="button"
            onclick="AbaAgenda.setFiltroPrazo('atrasadas')"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              this.filtroPrazo === 'atrasadas'
                ? 'bg-rose-600 text-white shadow-xs'
                : countAtrasadas > 0
                ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 font-bold'
                : 'bg-slate-100 text-slate-400'
            }"
          >
            <i data-lucide="alert-triangle" class="w-3.5 h-3.5"></i>
            <span>Atrasadas</span>
            ${countAtrasadas > 0 ? `<span class="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-200 text-rose-900">${countAtrasadas}</span>` : ''}
          </button>

          <button
            type="button"
            onclick="AbaAgenda.setFiltroPrazo('concluidas')"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              this.filtroPrazo === 'concluidas'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }"
          >
            <i data-lucide="check-check" class="w-3.5 h-3.5"></i>
            <span>Concluídas</span>
            <span class="px-1.5 py-0.2 rounded-full text-[10px] ${this.filtroPrazo === 'concluidas' ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-700'}">${countConcluidas}</span>
          </button>
        </div>

        <!-- Campos de Busca e Filtros Secundários -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
          <div class="relative">
            <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
            <input
              type="text"
              placeholder="Buscar por título, descrição..."
              value="${this.filtroTexto}"
              oninput="AbaAgenda.setFiltroTexto(this.value)"
              class="input-minimal pl-9 text-xs"
            />
          </div>

          <div>
            <select
              onchange="AbaAgenda.setFiltroCliente(this.value)"
              class="input-minimal text-xs"
            >
              <option value="">Filtrar por Cliente (Todos)</option>
              ${clientes.map((c) => `<option value="${c.id}" ${this.filtroClienteId === c.id ? 'selected' : ''}>${c.nome}</option>`).join('')}
            </select>
          </div>

          <div>
            <select
              onchange="AbaAgenda.setFiltroPrioridade(this.value)"
              class="input-minimal text-xs"
            >
              <option value="todas" ${this.filtroPrioridade === 'todas' ? 'selected' : ''}>Prioridade (Todas)</option>
              <option value="ALTA" ${this.filtroPrioridade === 'ALTA' ? 'selected' : ''}>Alta Prioridade</option>
              <option value="MEDIA" ${this.filtroPrioridade === 'MEDIA' ? 'selected' : ''}>Média Prioridade</option>
              <option value="BAIXA" ${this.filtroPrioridade === 'BAIXA' ? 'selected' : ''}>Baixa Prioridade</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Lista de Tarefas -->
      <div id="agenda-lista-tarefas-container" class="space-y-2.5">
        ${this.renderListaCardsTarefas(tarefas, hojeStr)}
      </div>
    `;
  },

  renderListaCardsTarefas(tarefas, hojeStr) {
    if (!tarefas || tarefas.length === 0) {
      return `
        <div class="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
          <div class="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <i data-lucide="check-circle" class="w-6 h-6"></i>
          </div>
          <h3 class="text-base font-bold text-slate-800">Nenhuma tarefa encontrada</h3>
          <p class="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Não há tarefas registradas com os filtros selecionados. Crie uma nova tarefa para começar a planejar seu evento!
          </p>
          <button
            type="button"
            onclick="AbaAgenda.abrirModalTarefa()"
            class="btn-primary mt-4 text-xs"
          >
            <i data-lucide="plus" class="w-3.5 h-3.5"></i>
            <span>Criar Primeira Tarefa</span>
          </button>
        </div>
      `;
    }

    return tarefas
      .map((t) => {
        const concluida = t.status === 'CONCLUIDA';
        const atrasada = !concluida && t.dataPrazo && t.dataPrazo < hojeStr;
        const eHoje = !concluida && t.dataPrazo === hojeStr;

        // Badge de data/prazo
        let badgePrazoHtml = '';
        if (concluida) {
          badgePrazoHtml = `
            <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              <i data-lucide="check" class="w-3 h-3"></i>
              <span>Concluída</span>
            </span>
          `;
        } else if (atrasada) {
          badgePrazoHtml = `
            <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 animate-pulse">
              <i data-lucide="alert-circle" class="w-3 h-3"></i>
              <span>Atrasada (${this.formatarDataBr(t.dataPrazo)})</span>
            </span>
          `;
        } else if (eHoje) {
          badgePrazoHtml = `
            <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-300">
              <i data-lucide="sun" class="w-3 h-3"></i>
              <span>Vence Hoje${t.horaPrazo ? ' às ' + t.horaPrazo : ''}</span>
            </span>
          `;
        } else {
          badgePrazoHtml = `
            <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
              <i data-lucide="calendar" class="w-3 h-3 text-slate-500"></i>
              <span>${this.formatarDataBr(t.dataPrazo)}${t.horaPrazo ? ' • ' + t.horaPrazo : ''}</span>
            </span>
          `;
        }

        // Prioridade
        let prioridadeHtml = '';
        if (t.prioridade === 'ALTA') {
          prioridadeHtml = `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">Alta</span>`;
        } else if (t.prioridade === 'MEDIA') {
          prioridadeHtml = `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">Média</span>`;
        } else {
          prioridadeHtml = `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">Baixa</span>`;
        }

        return `
          <div class="bg-white border ${
            atrasada ? 'border-rose-200 ring-1 ring-rose-200' : 'border-slate-200'
          } rounded-xl p-4 shadow-2xs transition-all hover:shadow-xs flex items-start justify-between gap-3 ${
          concluida ? 'bg-slate-50/70 opacity-75' : ''
        }">
            <div class="flex items-start gap-3 min-w-0 flex-1">
              <!-- Checkbox de Conclusão Rápida -->
              <button
                type="button"
                onclick="AbaAgenda.toggleConclusaoTarefa('${t.id}')"
                class="mt-0.5 w-5 h-5 rounded border ${
                  concluida
                    ? 'bg-emerald-600 border-emerald-600 text-white flex items-center justify-center'
                    : 'border-slate-300 hover:border-blue-500 bg-white'
                } transition-all shrink-0 cursor-pointer"
                title="${concluida ? 'Reabrir tarefa' : 'Concluir tarefa'}"
              >
                ${concluida ? `<i data-lucide="check" class="w-3.5 h-3.5"></i>` : ''}
              </button>

              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2 flex-wrap mb-1">
                  <h4 class="text-sm font-bold text-slate-900 ${concluida ? 'line-through text-slate-500' : ''}">
                    ${t.titulo}
                  </h4>
                  ${prioridadeHtml}
                  ${badgePrazoHtml}
                </div>

                ${
                  t.descricao
                    ? `<p class="text-xs text-slate-600 mb-2 leading-relaxed whitespace-pre-line">${t.descricao}</p>`
                    : ''
                }

                <!-- Metadados de Cliente e Proposta -->
                <div class="flex items-center gap-3 flex-wrap text-xs text-slate-500 pt-1 border-t border-slate-100">
                  ${
                    t.clienteNome
                      ? `
                    <span class="inline-flex items-center gap-1 font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                      <i data-lucide="user" class="w-3 h-3 text-blue-600"></i>
                      <span>${t.clienteNome}</span>
                    </span>
                  `
                      : ''
                  }
                  ${
                    t.propostaCodigo
                      ? `
                    <span class="inline-flex items-center gap-1 font-medium text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                      <i data-lucide="file-text" class="w-3 h-3"></i>
                      <span>${t.propostaCodigo}</span>
                    </span>
                  `
                      : ''
                  }
                </div>
              </div>
            </div>

            <!-- Ações -->
            <div class="flex items-center gap-1 shrink-0 ml-2">
              <button
                type="button"
                onclick="AbaAgenda.abrirModalTarefa('${t.id}')"
                class="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
                title="Editar Tarefa"
              >
                <i data-lucide="pencil" class="w-4 h-4"></i>
              </button>
              <button
                type="button"
                onclick="AbaAgenda.confirmarExclusaoTarefa('${t.id}')"
                class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all"
                title="Excluir Tarefa"
              >
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
          </div>
        `;
      })
      .join('');
  },

  getTarefasFiltradas() {
    let lista = [...(Store.state.tarefas || [])];
    const hojeStr = this.getDataHojeFormatada();

    // Filtro por prazo
    if (this.filtroPrazo === 'hoje') {
      lista = lista.filter((t) => t.status !== 'CONCLUIDA' && t.dataPrazo === hojeStr);
    } else if (this.filtroPrazo === 'semana') {
      const limite = new Date();
      limite.setDate(limite.getDate() + 7);
      const limiteStr = limite.toISOString().split('T')[0];
      lista = lista.filter((t) => t.status !== 'CONCLUIDA' && t.dataPrazo && t.dataPrazo >= hojeStr && t.dataPrazo <= limiteStr);
    } else if (this.filtroPrazo === 'mes') {
      const mesStr = `${this.ano}-${String(this.mes + 1).padStart(2, '0')}`;
      lista = lista.filter((t) => t.status !== 'CONCLUIDA' && t.dataPrazo && t.dataPrazo.startsWith(mesStr));
    } else if (this.filtroPrazo === 'atrasadas') {
      lista = lista.filter((t) => t.status !== 'CONCLUIDA' && t.dataPrazo && t.dataPrazo < hojeStr);
    } else if (this.filtroPrazo === 'concluidas') {
      lista = lista.filter((t) => t.status === 'CONCLUIDA');
    } else if (this.filtroPrazo === 'todos') {
      lista = lista.filter((t) => t.status !== 'CONCLUIDA');
    }

    // Filtro por Cliente
    if (this.filtroClienteId) {
      lista = lista.filter((t) => t.clienteId === this.filtroClienteId);
    }

    // Filtro por Prioridade
    if (this.filtroPrioridade && this.filtroPrioridade !== 'todas') {
      lista = lista.filter((t) => t.prioridade === this.filtroPrioridade);
    }

    // Filtro Textual
    if (this.filtroTexto) {
      const termo = this.filtroTexto.toLowerCase().trim();
      lista = lista.filter(
        (t) =>
          (t.titulo || '').toLowerCase().includes(termo) ||
          (t.descricao || '').toLowerCase().includes(termo) ||
          (t.clienteNome || '').toLowerCase().includes(termo) ||
          (t.propostaCodigo || '').toLowerCase().includes(termo)
      );
    }

    // Ordenação: mais próximas primeiro; atrasadas no topo; concluídas ao final
    lista.sort((a, b) => {
      if (a.status === 'CONCLUIDA' && b.status !== 'CONCLUIDA') return 1;
      if (a.status !== 'CONCLUIDA' && b.status === 'CONCLUIDA') return -1;

      const dataA = (a.dataPrazo || '9999-99-99') + ' ' + (a.horaPrazo || '00:00');
      const dataB = (b.dataPrazo || '9999-99-99') + ' ' + (b.horaPrazo || '00:00');
      return dataA.localeCompare(dataB);
    });

    return lista;
  },

  setFiltroPrazo(prazo) {
    this.filtroPrazo = prazo;
    this.render();
  },

  setFiltroTexto(txt) {
    this.filtroTexto = txt;
    const listaEl = document.getElementById('agenda-lista-tarefas-container');
    if (listaEl) {
      listaEl.innerHTML = this.renderListaCardsTarefas(this.getTarefasFiltradas(), this.getDataHojeFormatada());
      if (window.lucide) window.lucide.createIcons();
    } else {
      this.render();
    }
  },

  setFiltroCliente(cliId) {
    this.filtroClienteId = cliId;
    this.render();
  },

  setFiltroPrioridade(prio) {
    this.filtroPrioridade = prio;
    this.render();
  },

  toggleConclusaoTarefa(id) {
    const tarefa = Store.toggleConcluirTarefa(id);
    if (tarefa) {
      const msg = tarefa.status === 'CONCLUIDA' ? 'Tarefa concluída! Parabéns!' : 'Tarefa reaberta.';
      App.mostrarToast(msg, 'success');
      this.render();
      if (typeof Aba4Clientes !== 'undefined' && document.getElementById('tab-clientes')?.classList.contains('active')) {
        Aba4Clientes.render();
      }
      if (typeof Aba5Propostas !== 'undefined' && document.getElementById('tab-propostas')?.classList.contains('active')) {
        Aba5Propostas.render();
      }
    }
  },

  confirmarExclusaoTarefa(id) {
    if (!confirm('Deseja realmente excluir esta tarefa?')) return;
    Store.excluirTarefa(id);
    App.mostrarToast('Tarefa excluída.', 'info');
    this.render();
    if (typeof Aba5Propostas !== 'undefined' && document.getElementById('tab-propostas')?.classList.contains('active')) {
      Aba5Propostas.render();
    }
  },

  /**
   * ==========================================
   * MODAL: CRIAR OU EDITAR TAREFA
   * ==========================================
   */
  abrirModalTarefa(tarefaId = null, dataPredefinida = null, clienteIdPredefinido = null, propostaIdPredefinido = null) {
    this.editandoTarefaId = tarefaId;
    let tarefa = null;

    if (tarefaId) {
      tarefa = (Store.state.tarefas || []).find((t) => t.id === tarefaId);
    }

    const hojeStr = this.getDataHojeFormatada();
    const titulo = tarefa?.titulo || '';
    const descricao = tarefa?.descricao || '';
    const dataPrazo = tarefa?.dataPrazo || dataPredefinida || hojeStr;
    const horaPrazo = tarefa?.horaPrazo || '';
    const prioridade = tarefa?.prioridade || 'MEDIA';
    const clienteId = tarefa?.clienteId || clienteIdPredefinido || '';
    const propostaId = tarefa?.propostaId || propostaIdPredefinido || '';

    const clientes = Store.state.clientes || [];
    const todasPropostas = Store.state.propostas || [];
    const propostas = clienteId
      ? todasPropostas.filter((p) => p.clienteId === clienteId)
      : todasPropostas;

    const modalHtml = `
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop overflow-y-auto" onclick="if(event.target === this) App.fecharModal()">
        <div class="modal-content max-w-lg w-full bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 my-8">
          <!-- Cabeçalho -->
          <div class="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                <i data-lucide="${tarefaId ? 'pencil' : 'plus-circle'}" class="w-4 h-4"></i>
              </div>
              <div>
                <h3 class="text-base font-bold text-slate-900">${tarefaId ? 'Editar Tarefa' : 'Nova Tarefa / Prazo'}</h3>
                <p class="text-xs text-slate-500">Defina o compromisso, prazo limite e cliente vinculado.</p>
              </div>
            </div>
            <button onclick="App.fecharModal()" class="text-slate-400 hover:text-slate-600 p-1">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <!-- Formulário -->
          <div class="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
            <!-- Título -->
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Título do Compromisso / Tarefa *</label>
              <input
                type="text"
                id="tar-titulo"
                value="${titulo}"
                placeholder="Ex: Enviar cardápio final para degustação"
                class="input-minimal"
              />
            </div>

            <!-- Prazo e Horário -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Data de Vencimento *</label>
                <input
                  type="date"
                  id="tar-data"
                  value="${dataPrazo}"
                  class="input-minimal"
                />
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Horário (Opcional)</label>
                <input
                  type="time"
                  id="tar-hora"
                  value="${horaPrazo}"
                  class="input-minimal"
                />
              </div>
            </div>

            <!-- Atalhos Rápidos de Data -->
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-[11px] text-slate-400 font-semibold mr-1">Atalhos:</span>
              <button
                type="button"
                onclick="document.getElementById('tar-data').value = AbaAgenda.getDataHojeFormatada()"
                class="px-2 py-0.5 rounded text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
              >
                Hoje
              </button>
              <button
                type="button"
                onclick="AbaAgenda.aplicarAtalhoData(1)"
                class="px-2 py-0.5 rounded text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
              >
                Amanhã
              </button>
              <button
                type="button"
                onclick="AbaAgenda.aplicarAtalhoData(7)"
                class="px-2 py-0.5 rounded text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
              >
                +7 dias
              </button>
            </div>

            <!-- Prioridade -->
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Nível de Prioridade</label>
              <div class="grid grid-cols-3 gap-2">
                <label class="cursor-pointer">
                  <input type="radio" name="tar-prioridade" value="BAIXA" ${prioridade === 'BAIXA' ? 'checked' : ''} class="sr-only peer" />
                  <div class="p-2 text-center rounded-lg border border-slate-200 text-xs font-bold text-slate-600 peer-checked:bg-blue-50 peer-checked:border-blue-500 peer-checked:text-blue-700 transition-all">
                    Baixa
                  </div>
                </label>
                <label class="cursor-pointer">
                  <input type="radio" name="tar-prioridade" value="MEDIA" ${prioridade === 'MEDIA' ? 'checked' : ''} class="sr-only peer" />
                  <div class="p-2 text-center rounded-lg border border-slate-200 text-xs font-bold text-slate-600 peer-checked:bg-amber-50 peer-checked:border-amber-500 peer-checked:text-amber-800 transition-all">
                    Média
                  </div>
                </label>
                <label class="cursor-pointer">
                  <input type="radio" name="tar-prioridade" value="ALTA" ${prioridade === 'ALTA' ? 'checked' : ''} class="sr-only peer" />
                  <div class="p-2 text-center rounded-lg border border-slate-200 text-xs font-bold text-slate-600 peer-checked:bg-rose-50 peer-checked:border-rose-500 peer-checked:text-rose-700 transition-all">
                    Alta
                  </div>
                </label>
              </div>
            </div>

            <!-- Vínculo com Cliente (Opcional) -->
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Vincular a um Cliente (Opcional)</label>
              <select
                id="tar-cliente"
                onchange="AbaAgenda.aoTrocarClienteNoModal(this.value)"
                class="input-minimal"
              >
                <option value="">(Nenhum cliente - Tarefa interna/geral)</option>
                ${clientes.map((c) => `<option value="${c.id}" ${clienteId === c.id ? 'selected' : ''}>${c.nome}</option>`).join('')}
              </select>
            </div>

            <!-- Vínculo com Proposta / Evento (Opcional) -->
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Vincular a uma Proposta / Evento (Opcional)</label>
              <select
                id="tar-proposta"
                class="input-minimal"
              >
                <option value="">(Nenhum evento específico)</option>
                ${propostas.map((p) => `<option value="${p.id}" ${propostaId === p.id ? 'selected' : ''}>${p.codigo || 'PROP'} • ${p.nomeEvento || 'Evento'}</option>`).join('')}
              </select>
            </div>

            <!-- Descrição e Observações -->
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Observações e Detalhes</label>
              <textarea
                id="tar-descricao"
                rows="3"
                placeholder="Detalhes adicionais, checklists de itens ou anotações..."
                class="input-minimal text-xs"
              >${descricao}</textarea>
            </div>
          </div>

          <!-- Rodapé -->
          <div class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
            <button type="button" onclick="App.fecharModal()" class="btn-secondary">Cancelar</button>
            <button type="button" onclick="AbaAgenda.salvarTarefaModal()" class="btn-primary">
              <i data-lucide="check" class="w-4 h-4"></i>
              <span>Salvar Tarefa</span>
            </button>
          </div>
        </div>
      </div>
    `;

    App.abrirModal(modalHtml);
  },

  aplicarAtalhoData(dias) {
    const d = new Date();
    d.setDate(d.getDate() + dias);
    const ano = d.getFullYear();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    const input = document.getElementById('tar-data');
    if (input) input.value = `${ano}-${mes}-${dia}`;
  },

  aoTrocarClienteNoModal(clienteId) {
    const selectProp = document.getElementById('tar-proposta');
    if (!selectProp) return;

    const propostas = Store.state.propostas || [];
    const propostasFiltradas = clienteId
      ? propostas.filter((p) => p.clienteId === clienteId)
      : propostas;

    selectProp.innerHTML = `
      <option value="">(Nenhum evento específico)</option>
      ${propostasFiltradas.map((p) => `<option value="${p.id}">${p.codigo || 'PROP'} • ${p.nomeEvento || 'Evento'}</option>`).join('')}
    `;
  },

  salvarTarefaModal() {
    const titulo = document.getElementById('tar-titulo')?.value.trim();
    const dataPrazo = document.getElementById('tar-data')?.value.trim();
    const horaPrazo = document.getElementById('tar-hora')?.value.trim() || '';
    const descricao = document.getElementById('tar-descricao')?.value.trim() || '';
    const prioridade = document.querySelector('input[name="tar-prioridade"]:checked')?.value || 'MEDIA';
    const clienteId = document.getElementById('tar-cliente')?.value || '';
    const propostaId = document.getElementById('tar-proposta')?.value || '';

    if (!titulo) {
      App.mostrarToast('Informe o título do compromisso ou tarefa.', 'error');
      return;
    }
    if (!dataPrazo) {
      App.mostrarToast('Selecione uma data de vencimento.', 'error');
      return;
    }

    let clienteNome = '';
    if (clienteId) {
      const cli = (Store.state.clientes || []).find((c) => c.id === clienteId);
      if (cli) clienteNome = cli.nome;
    }

    let propostaCodigo = '';
    if (propostaId) {
      const prop = (Store.state.propostas || []).find((p) => p.id === propostaId);
      if (prop) propostaCodigo = prop.codigo || prop.nomeEvento || 'PROP';
    }

    const dados = {
      id: this.editandoTarefaId || null,
      titulo,
      descricao,
      dataPrazo,
      horaPrazo,
      prioridade,
      clienteId,
      clienteNome,
      propostaId,
      propostaCodigo
    };

    Store.salvarTarefa(dados);
    App.fecharModal();
    App.mostrarToast('Tarefa salva com sucesso!');

    this.render();

    // Se estiver na tela de clientes ou propostas, atualiza
    if (typeof Aba4Clientes !== 'undefined' && document.getElementById('tab-clientes')?.classList.contains('active')) {
      Aba4Clientes.render();
    }
    if (typeof Aba5Propostas !== 'undefined' && document.getElementById('tab-propostas')?.classList.contains('active')) {
      Aba5Propostas.render();
    }
  },

  /**
   * ==========================================
   * MODAL: DETALHES RÁPIDOS DO EVENTO
   * ==========================================
   */
  abrirModalDetalhesEvento(propostaId) {
    const p = (Store.state.propostas || []).find((x) => x.id === propostaId);
    if (!p) return;

    const cliente = (Store.state.clientes || []).find((c) => c.id === p.clienteId);
    const clienteNome = cliente ? cliente.nome : (p.nomeEvento || 'Cliente');
    const consolidado = Store.consolidarProposta(p);
    const valorTotalFormatado = Store.formatCurrency(consolidado?.custoTotalEvento || p.valorTotalEvento || 0);

    const status = p.status || 'Em Aberto';
    let statusClass = 'bg-blue-100 text-blue-800';
    let dotCor = 'bg-blue-500';
    if (status === 'Aprovada') {
      statusClass = 'bg-emerald-100 text-emerald-800 font-bold';
      dotCor = 'bg-emerald-500';
    } else if (status === 'Em Negociação') {
      statusClass = 'bg-amber-100 text-amber-800';
      dotCor = 'bg-amber-500';
    } else if (status === 'Realizada') {
      statusClass = 'bg-indigo-100 text-indigo-800';
      dotCor = 'bg-indigo-500';
    }

    const modalHtml = `
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop overflow-y-auto" onclick="if(event.target === this) App.fecharModal()">
        <div class="modal-content max-w-md w-full bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 my-8">
          <div class="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full ${dotCor}"></span>
              <h3 class="text-base font-bold text-slate-900">${p.codigo || 'Proposta'}</h3>
              <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusClass}">${status}</span>
            </div>
            <button type="button" onclick="App.fecharModal()" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-200/60 transition" title="Fechar">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <div class="p-6 space-y-4">
            <div>
              <div class="text-xs font-semibold text-slate-500 uppercase">Nome do Evento</div>
              <div class="text-lg font-bold text-slate-900">${p.nomeEvento || '-'}</div>
            </div>

            <div class="grid grid-cols-2 gap-3 text-xs">
              <div class="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                <span class="text-slate-500 block">Cliente:</span>
                <span class="font-bold text-slate-800 truncate block">${clienteNome}</span>
              </div>
              <div class="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                <span class="text-slate-500 block">Data do Evento:</span>
                <span class="font-bold text-slate-800">${this.formatarDataBr(p.dataEvento)}${
                  p.horaInicio || p.horaTermino ? ` (${p.horaInicio || '?'}${p.horaTermino ? ' às ' + p.horaTermino : ''})` : ''
                }</span>
              </div>
              <div class="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                <span class="text-slate-500 block">Convidados:</span>
                <span class="font-bold text-slate-800">${p.numConvidados || '-'} pessoas</span>
              </div>
              <div class="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                <span class="text-slate-500 block">Valor da Proposta:</span>
                <span class="font-bold text-emerald-700">${valorTotalFormatado}</span>
              </div>
            </div>

            ${
              p.localEvento
                ? `
              <div class="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                <span class="font-semibold text-slate-700">Local:</span> ${p.localEvento}
              </div>
            `
                : ''
            }
          </div>

          <div class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
            <button
              type="button"
              onclick="AbaAgenda.abrirModalTarefa(null, '${p.dataEvento}', '${p.clienteId}', '${p.id}')"
              class="btn-secondary text-xs"
            >
              <i data-lucide="plus" class="w-3.5 h-3.5"></i>
              <span>+ Tarefa p/ Evento</span>
            </button>

            <button
              type="button"
              onclick="AbaAgenda.irParaProposta('${p.id}')"
              class="btn-primary text-xs"
            >
              <span>Abrir no Orçamentador</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </div>
      </div>
    `;

    App.abrirModal(modalHtml);
  },

  irParaProposta(propostaId) {
    App.fecharModal();
    if (typeof Aba5Propostas !== 'undefined') {
      Aba5Propostas.carregarProposta(propostaId);
    }
    App.navegarPara('propostas');
  },

  formatarDataBr(isoDate) {
    if (!isoDate) return '-';
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(isoDate)) return isoDate;
    const parts = isoDate.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return isoDate;
  }
};
