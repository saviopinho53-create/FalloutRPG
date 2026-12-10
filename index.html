<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <meta name="theme-color" content="#14f158" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <title>PIP-BOY 3000 // Fallout CoC RPG</title>
  <link rel="manifest" href="./manifest.json" />
  <link rel="stylesheet" href="./style.css" />
</head>
<body>
  <div class="crt-overlay" aria-hidden="true"></div>

  <!-- TOPBAR / HEADER -->
  <header class="topbar">
    <div class="brand" onclick="App.goHome()">
      <span class="vault-badge">76-CoC</span>
      <div>
        <h1>PIP-BOY S.O.S.</h1>
        <small id="net-status" class="status-online">● SISTEMA PRONTO</small>
      </div>
    </div>

    <div class="topbar-actions">
      <button id="btn-install-pwa" class="btn btn-outline hidden" title="Instalar App">📲 Instalar</button>
      <button id="btn-theme" class="btn btn-outline" onclick="App.openThemeModal()" title="Cor do Pip-Boy">🎨 Cor</button>
      <button id="btn-guide" class="btn btn-outline" onclick="App.openGuideModal()">📖 Guia</button>
      <div id="auth-area">
        <button id="btn-login" class="btn btn-primary" onclick="App.loginGoogle()">☁️ Entrar Google</button>
      </div>
    </div>
  </header>

  <!-- TELA 1: BIBLIOTECA DE SOBREVIVENTES -->
  <main id="view-library" class="container">
    <div class="section-header">
      <div>
        <h2>REGISTROS DE SOBREVIVENTES</h2>
        <p class="muted">Fichas salvas localmente e sincronizadas na nuvem Vault-Tec.</p>
      </div>
      <div class="btn-group">
        <button class="btn btn-outline" onclick="App.importJSON()">📥 Importar JSON</button>
        <button class="btn btn-primary" onclick="App.startWizard()">+ Novo Sobrevivente</button>
      </div>
    </div>

    <div id="sync-banner" class="banner hidden"></div>
    <div id="characters-grid" class="cards-grid"></div>
  </main>

  <!-- TELA 2: WIZARD DE CRIAÇÃO DE PERSONAGEM -->
  <main id="view-wizard" class="container hidden">
    <div class="wizard-header">
      <button class="btn btn-outline btn-sm" onclick="App.goHome()">← Cancelar</button>
      <h2>WIZARD DE CRIAÇÃO — S.P.E.C.I.A.L.</h2>
      <span id="wizard-step-label" class="badge">Passo 1 de 4</span>
    </div>

    <div class="wizard-stepper">
      <div class="step-pill active" data-step="1">1. Identidade</div>
      <div class="step-pill" data-step="2">2. S.P.E.C.I.A.L.</div>
      <div class="step-pill" data-step="3">3. Perícias & Tags</div>
      <div class="step-pill" data-step="4">4. Kit Inicial</div>
    </div>

    <div id="wizard-body" class="panel"></div>

    <div class="wizard-footer">
      <button id="wiz-prev" class="btn btn-outline" onclick="App.wizardPrev()">Anterior</button>
      <button id="wiz-next" class="btn btn-primary" onclick="App.wizardNext()">Próximo →</button>
    </div>
  </main>

  <!-- TELA 3: FICHA COMPLETA DO SOBREVIVENTE -->
  <main id="view-sheet" class="container hidden">
    <!-- Cabeçalho da Ficha -->
    <div class="sheet-top panel">
      <div class="sheet-identity">
        <button class="btn btn-outline btn-sm" onclick="App.goHome()">← Fichas</button>
        <div>
          <input id="sheet-name" class="input-title" type="text" placeholder="Nome do Sobrevivente" onchange="App.updateField('name', this.value)" />
          <div class="sheet-subline">
            <select id="sheet-origin" class="select-inline" onchange="App.updateField('origin', this.value)">
              <option value="Vault">Nascido em Vault (0% Rad inicial)</option>
              <option value="Ermo">Nascido no Ermo (5% Rad inicial)</option>
            </select>
            <span>•</span>
            <label>Nível: <input id="sheet-level" type="number" min="1" max="20" class="input-num-xs" onchange="App.changeLevel(this.value)" /></label>
            <span>•</span>
            <label>XP: <input id="sheet-xp" type="number" min="0" step="50" class="input-num-sm" onchange="App.updateField('xp', Number(this.value))" /></label>
            <span id="sheet-next-xp" class="muted">/ 500 XP</span>
          </div>
        </div>
      </div>

      <div class="sheet-top-actions">
        <button class="btn btn-outline btn-sm" onclick="App.openThemeModal()">🎨 Visor</button>
        <button class="btn btn-outline btn-sm" onclick="App.openDiceRoller()">🎲 Rolar d%</button>
        <button class="btn btn-outline btn-sm" onclick="App.sessionEndRoll()">☑ Fim de Sessão</button>
        <button class="btn btn-outline btn-sm" onclick="App.exportCurrentJSON()">📤 JSON</button>
      </div>
    </div>

    <!-- Barra de Status Vitais (PV, PA, Sorte, Radiação, RD, Carga) -->
    <div class="vitals-grid">
      <div class="vital-card">
        <div class="vital-label">PONTOS DE VIDA (PV)</div>
        <div class="vital-controls">
          <button class="btn-mini" onclick="App.adjustVital('hp', -1)">-</button>
          <span id="val-hp" class="vital-value">20</span>
          <span class="vital-max">/ <span id="val-hp-max">20</span></span>
          <button class="btn-mini" onclick="App.adjustVital('hp', 1)">+</button>
        </div>
        <small id="hp-warning" class="vital-note">⌊E/5⌋ + 15</small>
      </div>

      <div class="vital-card">
        <div class="vital-label">PONTOS DE AÇÃO (PA)</div>
        <div class="vital-controls">
          <button class="btn-mini" onclick="App.adjustVital('ap', -1)">-</button>
          <span id="val-ap" class="vital-value">5</span>
          <span class="vital-max">/ <span id="val-ap-max">5</span></span>
          <button class="btn-mini" onclick="App.resetAP()" title="Novo Turno">↻</button>
        </div>
        <small id="val-init" class="vital-note">Iniciativa: Agilidade 50</small>
      </div>

      <div class="vital-card">
        <div class="vital-label">SORTE (LUCK)</div>
        <div class="vital-controls">
          <button class="btn-mini" onclick="App.adjustVital('luck', -1)">-</button>
          <span id="val-luck" class="vital-value">50</span>
          <span class="vital-max">/ <span id="val-luck-max">50</span></span>
          <button class="btn-mini" onclick="App.recoverSessionLuck()" title="Recuperar 1d10 entre sessões">+1d10</button>
        </div>
        <small class="vital-note">Gasto 1-para-1 em falhas</small>
      </div>

      <div class="vital-card" id="card-rad">
        <div class="vital-label">RADIAÇÃO (%)</div>
        <div class="vital-controls">
          <button class="btn-mini" onclick="App.adjustVital('rad', -5)">-5</button>
          <span id="val-rad" class="vital-value">0%</span>
          <button class="btn-mini" onclick="App.adjustVital('rad', 5)">+5</button>
        </div>
        <small id="val-rad-stage" class="vital-note">Limpo (0–19%)</small>
      </div>

      <div class="vital-card">
        <div class="vital-label">PROTEÇÃO (RD) & DANO CC</div>
        <div class="vital-controls">
          <span class="vital-value">RD <span id="val-dr">0</span></span>
          <span class="vital-max">| CC <span id="val-melee-bonus">+0</span></span>
        </div>
        <small id="val-armor-name" class="vital-note">Sem armadura</small>
      </div>

      <div class="vital-card" id="card-weight">
        <div class="vital-label">CARGA & CAPS</div>
        <div class="vital-controls">
          <span id="val-weight" class="vital-value">0.0</span>
          <span class="vital-max">/ <span id="val-weight-max">100</span> kg</span>
        </div>
        <small id="val-weight-status" class="vital-note">Normal (2×S)</small>
      </div>
    </div>

    <!-- Abas da Ficha -->
    <nav class="sheet-tabs">
      <button class="tab-btn active" data-tab="special" onclick="App.switchTab('special')">S.P.E.C.I.A.L. & Perícias</button>
      <button class="tab-btn" data-tab="combat" onclick="App.switchTab('combat')">Combate & Arsenal</button>
      <button class="tab-btn" data-tab="inventory" onclick="App.switchTab('inventory')">Inventário & Chems</button>
      <button class="tab-btn" data-tab="perks" onclick="App.switchTab('perks')">Perks & Bio</button>
    </nav>

    <!-- ABA 1: S.P.E.C.I.A.L. & 13 PERÍCIAS -->
    <section id="tab-special" class="tab-content active">
      <div class="panel">
        <div class="panel-header">
          <h3>ATRIBUTOS S.P.E.C.I.A.L.</h3>
          <label class="toggle-pa">
            <input type="checkbox" id="toggle-power-armor" onchange="App.togglePowerArmor(this.checked)" />
            <span>Power Armor Vestida (+10% S, +30% Res. Rad, anula peso)</span>
          </label>
        </div>
        <div id="special-grid" class="special-grid"></div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <h3>AS 13 PERÍCIAS ENXUTAS (d% ROLL-UNDER)</h3>
          <span class="muted">Clique no valor para rolar • Marque ☑ no sucesso</span>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th title="Evolução Orgânica">☑</th>
                <th>Tag</th>
                <th>Perícia</th>
                <th>Base</th>
                <th>Total</th>
                <th>1/2 (Ótimo)</th>
                <th>1/5 (Extremo)</th>
                <th>Rolar</th>
              </tr>
            </thead>
            <tbody id="skills-tbody"></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- ABA 2: COMBATE & ARSENAL -->
    <section id="tab-combat" class="tab-content hidden">
      <div class="panel">
        <div class="panel-header">
          <h3>REFERÊNCIA RÁPIDA DE PA & REAÇÕES</h3>
          <span class="badge">5 PA / Turno</span>
        </div>
        <div class="pa-reference-grid">
          <div><strong>1 PA:</strong> Mover 3m (máx 15m), Ataque Leve, Recarregar Pistola/Energia, Usar Stimpak/Chem, Sacar Arma, Destravar Simples.</div>
          <div><strong>2 PA:</strong> Ataque Médio (Rifle/Escopeta/Marreta/Granada), Recarregar Rifle/Pesada, Destravar Grave (+Reparo).</div>
          <div><strong>+1 PA:</strong> Rajada Automática (SMG/Fuzil: 5 balas + Dado de Bônus). <strong>3 PA:</strong> Arma Pesada (Minigun/Míssil).</div>
          <div><strong>0 PA (Reações):</strong> Esquivar (≥ grau atacante) ou Contra-Atacar (> grau atacante). 2º+ ataque sofre 1 Dado de Penalidade.</div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <h3>ARMAS EQUIPADAS & NO INVENTÁRIO</h3>
          <button class="btn btn-primary btn-sm" onclick="App.openCatalogModal('weapons')">+ Adicionar Arma</button>
        </div>
        <div id="combat-weapons-list" class="weapons-list"></div>
      </div>
    </section>

    <!-- ABA 3: INVENTÁRIO, ARMADURAS, CHEMS & VÍCIOS -->
    <section id="tab-inventory" class="tab-content hidden">
      <div class="two-col">
        <div class="panel">
          <div class="panel-header">
            <h3>MOCHILA & EQUIPAMENTOS</h3>
            <div class="btn-group">
              <button class="btn btn-outline btn-sm" onclick="App.openCatalogModal('armors')">+ Armadura</button>
              <button class="btn btn-primary btn-sm" onclick="App.openCatalogModal('items')">+ Item / Chem</button>
            </div>
          </div>
          <div class="caps-bar">
            <label>🪙 <strong>CAPS:</strong>
              <input id="sheet-caps" type="number" min="0" class="input-num-sm" onchange="App.updateField('caps', Number(this.value))" />
            </label>
            <button class="btn btn-outline btn-sm" onclick="App.openCustomItemModal()">+ Item Custom</button>
          </div>
          <div id="inventory-list" class="inventory-list"></div>
        </div>

        <div class="panel">
          <div class="panel-header">
            <h3>STATUS QUÍMICO & VÍCIOS</h3>
            <button class="btn btn-outline btn-sm" onclick="App.addAddictionPrompt()">+ Registrar Vício</button>
          </div>
          <p class="muted small">Após usar Jet, Psycho, Buffout, Mentats ou Med-X, teste Resistência (E) com 1 Dado de Penalidade (salvo Perk Resistente a Químicos).</p>
          <div id="addictions-list" class="addictions-list"></div>
        </div>
      </div>
    </section>

    <!-- ABA 4: PERKS & ANOTAÇÕES -->
    <section id="tab-perks" class="tab-content hidden">
      <div class="panel">
        <div class="panel-header">
          <h3>PERKS ADQUIRIDOS (<span id="perks-count">0</span> / <span id="perks-allowed">0</span> disponíveis nos níveis pares)</h3>
          <button class="btn btn-primary btn-sm" onclick="App.openCatalogModal('perks')">+ Escolher Perk</button>
        </div>
        <div id="perks-list" class="perks-list"></div>
      </div>

      <div class="panel">
        <h3>HISTÓRICO, FACÇÃO & ANOTAÇÕES DE SESSÃO</h3>
        <textarea id="sheet-notes" rows="6" class="textarea-full" placeholder="Anotações de campanha, contatos, missões, abrigos..." onchange="App.updateField('notes', this.value)"></textarea>
      </div>
    </section>
  </main>

  <!-- MODAL GENÉRICO (ROLADOR d%, CATÁLOGO, GUIA DE REGRAS, TEMA) -->
  <div id="modal-backdrop" class="modal-backdrop hidden" onclick="App.closeModal(event)">
    <div class="modal-box" onclick="event.stopPropagation()">
      <div class="modal-header">
        <h3 id="modal-title">Terminal</h3>
        <button class="btn-mini" onclick="App.forceCloseModal()">✕</button>
      </div>
      <div id="modal-body" class="modal-body"></div>
    </div>
  </div>

  <!-- TOAST DE NOTIFICAÇÃO -->
  <div id="toast" class="toast hidden"></div>

  <script type="module" src="./app.js"></script>
</body>
</html>
