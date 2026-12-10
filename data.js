export const SPECIAL_DEFS = [
  { key: 'S', name: 'Força', roll: '3d6 × 5', desc: 'Dano corpo a corpo, Power Armor e Carga (2 × S kg).' },
  { key: 'P', name: 'Percepção', roll: '3d6 × 5', desc: 'Notar emboscadas, armas de energia e explosivos.' },
  { key: 'E', name: 'Resistência', roll: '3d6 × 5', desc: 'PV (⌊E/5⌋ + 15), resistência à radiação e vícios.' },
  { key: 'C', name: 'Carisma', roll: '3d6 × 5', desc: 'Liderança, barganha de Caps, blefe e facções.' },
  { key: 'I', name: 'Inteligência', roll: '(2d6 + 6) × 5', desc: 'Pontos livres de perícia (= I), hacking, medicina e reparos.' },
  { key: 'A', name: 'Agilidade', roll: '(2d6 + 6) × 5', desc: 'Iniciativa no combate, Esquiva, Furtividade e armas.' },
  { key: 'L', name: 'Sorte', roll: '3d6 × 5', desc: 'Pontos gastos 1-para-1 em falhas. Recupera 1d10 entre sessões.' }
];

export const SKILLS_DEF = [
  { id: 'armas_pequenas', name: 'Armas Pequenas', attr: 'A', desc: 'Pistolas, revólveres e submetralhadoras (SMGs).' },
  { id: 'armas_grandes', name: 'Armas Grandes', attr: 'A', desc: 'Rifles de caça, fuzis de assalto, escopetas, precisão e pesadas.' },
  { id: 'armas_energia', name: 'Armas de Energia', attr: 'P', desc: 'Pistolas e rifles a laser, plasma e armamentos experimentais.' },
  { id: 'combate_proximo', name: 'Combate Próximo', attr: 'S', desc: 'Armas brancas (facas, marretas, tacos) e luta desarmada / Power Fists.' },
  { id: 'explosivos', name: 'Explosivos', attr: 'P', desc: 'Arremessar granadas/Molotovs, armar e desarmar minas.' },
  { id: 'esquiva', name: 'Esquiva', attr: 'A', isHalfAttr: true, desc: 'Reação defensiva fora de turno (base ⌊A ÷ 2⌋).' },
  { id: 'furtividade', name: 'Furtividade', attr: 'A', desc: 'Mover-se em silêncio, esconder-se nas sombras e furtar bolsos.' },
  { id: 'arrombamento', name: 'Arrombamento', attr: 'P', desc: 'Abrir fechaduras mecânicas e cofres utilizando grampos.' },
  { id: 'sobrevivencia', name: 'Sobrevivência', attr: 'E', desc: 'Rastrear criaturas, caçar, purificar água/carne e climas extremos.' },
  { id: 'medicina', name: 'Medicina', attr: 'I', desc: 'Estabilizar aliados morrendo, tratar membros mutilados e abstinência.' },
  { id: 'ciencia', name: 'Ciência', attr: 'I', desc: 'Hackear terminais pré-guerra, reprogramar robôs e sintetizar Chems.' },
  { id: 'reparo', name: 'Reparo', attr: 'I', desc: 'Consertar armas travadas/danificadas, manter armaduras e mods.' },
  { id: 'persuasao', name: 'Persuasão', attr: 'C', desc: 'Convencer, mentir, intimidar e barganhar preços em Caps.' }
];

export const WEAPONS_CATALOG = [
  // Armas de Fogo & Energia
  { id: 'pistola_pipe', name: 'Pistola Pipe (.38)', skill: 'armas_pequenas', ap: 1, damage: '1d4', mag: 6, ammoType: '.38', malfunction: 94, weight: 1.5, caps: 40, special: 'Sucata; emperra fácil (94–100).' },
  { id: 'pistola_10mm', name: 'Pistola 10mm', skill: 'armas_pequenas', ap: 1, damage: '1d6', mag: 12, ammoType: '10mm', malfunction: 98, weight: 2.0, caps: 120, special: 'Confiável; padrão do Ermo (98–100).' },
  { id: 'revolver_44', name: 'Revólver .44 Magnum', skill: 'armas_pequenas', ap: 1, damage: '1d8', mag: 6, ammoType: '.44', malfunction: 100, weight: 2.5, caps: 220, special: 'Tambor (não trava); Extremo derruba (100).' },
  { id: 'smg_10mm', name: 'SMG 10mm', skill: 'armas_pequenas', ap: 1, damage: '1d4+1', mag: 30, ammoType: '10mm', malfunction: 96, weight: 3.0, caps: 260, special: 'Rajada (+1 PA): 5 balas + Dado Bônus (96–100).' },
  { id: 'escopeta_cano', name: 'Escopeta Cano Cerrado', skill: 'armas_grandes', ap: 2, damage: '2d6', mag: 2, ammoType: 'Cal.12', malfunction: 100, weight: 3.5, caps: 180, special: 'Dado Bônus à queima-roupa; 1d6 Médio (100).' },
  { id: 'rifle_caca', name: 'Rifle de Caça (.308)', skill: 'armas_grandes', ap: 2, damage: '1d10', mag: 5, ammoType: '.308', malfunction: 99, weight: 4.5, caps: 250, special: 'Ignora penalidade de alcance Longo (99–100).' },
  { id: 'fuzil_assalto', name: 'Fuzil Assalto (5.56)', skill: 'armas_grandes', ap: 2, damage: '1d8+1', mag: 24, ammoType: '5.56', malfunction: 97, weight: 5.0, caps: 450, special: 'Rajada (+1 PA): 5 balas + Dado Bônus (97–100).' },
  { id: 'rifle_precisao', name: 'Rifle Precisão (.50)', skill: 'armas_grandes', ap: 2, damage: '2d6+2', mag: 5, ammoType: '.50', malfunction: 99, weight: 6.5, caps: 650, special: 'Ignora 2 RD; exige Força 50+ (99–100).' },
  { id: 'minigun', name: 'Minigun (5mm)', skill: 'armas_grandes', ap: 3, damage: '2d8', mag: 100, ammoType: '5mm', malfunction: 95, weight: 14.0, caps: 1200, special: 'Exige Força 70+; 15 balas, área adj. (95–100).' },
  { id: 'lanca_misseis', name: 'Lança-Mísseis', skill: 'armas_grandes', ap: 3, damage: '3d8', mag: 1, ammoType: 'Míssil', malfunction: 99, weight: 10.0, caps: 1400, special: 'Explosão 3m (Esquiva reduz metade) (99–100).' },
  { id: 'pistola_laser', name: 'Pistola Laser', skill: 'armas_energia', ap: 1, damage: '1d6+1', mag: 16, ammoType: 'Célula', malfunction: 98, weight: 2.0, caps: 300, special: 'Sem recuo em múltiplos tiros (98–100).' },
  { id: 'rifle_laser', name: 'Rifle Laser', skill: 'armas_energia', ap: 2, damage: '1d10+1', mag: 24, ammoType: 'Célula', malfunction: 98, weight: 4.0, caps: 520, special: 'Extremo ignora 2 RD; crítico cinzas (98–100).' },
  { id: 'rifle_plasma', name: 'Rifle de Plasma', skill: 'armas_energia', ap: 2, damage: '2d6+1', mag: 12, ammoType: 'Plasma', malfunction: 97, weight: 5.0, caps: 750, special: 'Ignora 2 RD; 100 queima mão (1d4) (97–100).' },
  // Combate Próximo & Explosivos
  { id: 'soco_ingles', name: 'Soco / Soco Inglês', skill: 'combate_proximo', ap: 1, damage: '1d3 + Bônus S', mag: 0, ammoType: '', malfunction: 101, weight: 0.5, caps: 15, special: 'Permite agarrar ou desarmar.' },
  { id: 'faca_combate', name: 'Faca de Combate', skill: 'combate_proximo', ap: 1, damage: '1d4+1 + Bônus S', mag: 0, ammoType: '', malfunction: 100, weight: 0.5, caps: 35, special: 'Crítico 01–02 contra desprevenidos (100).' },
  { id: 'taco_pregos', name: 'Taco / Cano c/ Pregos', skill: 'combate_proximo', ap: 1, damage: '1d6 + Bônus S', mag: 0, ammoType: '', malfunction: 100, weight: 2.0, caps: 30, special: 'Contundente; fácil de reparar (100).' },
  { id: 'super_marreta', name: 'Super Marreta', skill: 'combate_proximo', ap: 2, damage: '1d10+1 + Bônus S', mag: 0, ammoType: '', malfunction: 100, weight: 8.0, caps: 280, special: 'Exige Força 60+; Ótimo atordoa 1 turno (100).' },
  { id: 'power_fist', name: 'Power Fist', skill: 'combate_proximo', ap: 2, damage: '1d10+2 + Bônus S', mag: 0, ammoType: 'Célula', malfunction: 98, weight: 4.5, caps: 420, special: 'Ignora 3 RD; usa células de energia (98–100).' },
  { id: 'molotov', name: 'Coquetel Molotov', skill: 'explosivos', ap: 2, damage: '1d8 (Fogo)', mag: 1, ammoType: 'Consumível', malfunction: 99, weight: 0.5, caps: 25, special: 'Área 2m; queima 1d3/turno (1 PA apaga) (99–100).' },
  { id: 'granada_frag', name: 'Granada Fragmentação', skill: 'explosivos', ap: 2, damage: '2d6+2', mag: 1, ammoType: 'Consumível', malfunction: 100, weight: 0.5, caps: 80, special: 'Área 3m; metade do dano se Esquivar (100).' },
  { id: 'mina_terrestre', name: 'Mina Terrestre', skill: 'explosivos', ap: 2, damage: '2d8+2', mag: 1, ammoType: 'Consumível', malfunction: 99, weight: 1.5, caps: 110, special: 'Detona em 1,5m (Percepção Ótima nota) (99–100).' }
];

export const ARMORS_CATALOG = [
  { id: 'macacao_vault', name: 'Roupa / Macacão Vault', dr: 0, weight: 1.0, caps: 20, isPowerArmor: false, special: 'Macacão do Vault garante +5% de resistência à radiação.' },
  { id: 'armadura_couro', name: 'Armadura de Couro', dr: 2, weight: 4.0, caps: 100, isPowerArmor: false, special: 'Leve, silenciosa e sem penalidades.' },
  { id: 'armadura_saqueador', name: 'Armadura Saqueador (Metal)', dr: 3, weight: 9.0, caps: 180, isPowerArmor: false, special: 'Impõe 1 Dado de Penalidade em Furtividade.' },
  { id: 'armadura_combate', name: 'Armadura de Combate', dr: 5, weight: 11.0, caps: 500, isPowerArmor: false, special: 'Blindagem militar pré-guerra; sem penalidade de movimento.' },
  { id: 'power_armor', name: 'Power Armor (T-45 / T-51)', dr: 8, weight: 35.0, caps: 2500, isPowerArmor: true, special: 'Req. Força 70+. +10% Força (máx 95%), +30% res. radiação, Dado Penalidade Furtividade, peso anulado vestida.' }
];

export const ITEMS_CATALOG = [
  { id: 'stimpak', name: 'Stimpak', ap: '1 PA', weight: 0.1, caps: 50, effect: 'Cura imediata de 1d6+2 PV (sem risco de vício).' },
  { id: 'super_stimpak', name: 'Super Stimpak', ap: '1 PA', weight: 0.2, caps: 120, effect: 'Cura 2d6+4 PV; causa 1d3 de dano rebote após o combate.' },
  { id: 'radaway', name: 'RadAway', ap: '2 PA', weight: 0.2, caps: 65, effect: 'Remove -25% de Radiação; Dado de Penalidade físico por 10 min.' },
  { id: 'rad_x', name: 'Rad-X', ap: '1 PA', weight: 0.1, caps: 40, effect: 'Dado de Bônus contra radiação e reduz ganho ambiental em 50% por 1h.' },
  { id: 'bolsa_medico', name: 'Bolsa de Médico', ap: 'Fora', weight: 1.5, caps: 85, effect: '3 usos; trata membros mutilados e estabiliza com Medicina.' },
  { id: 'addictol', name: 'Addictol', ap: '1 PA', weight: 0.1, caps: 150, effect: 'Cura permanentemente todos os vícios químicos ativos.' },
  { id: 'jet', name: 'Jet (Chem)', ap: '1 PA', weight: 0.1, caps: 30, effect: '+2 PA no próximo turno e Dado Bônus em Esquiva. Vício: -A.' },
  { id: 'psycho', name: 'Psycho (Chem)', ap: '1 PA', weight: 0.1, caps: 45, effect: '+2 de dano e +2 RD por 1 cena. Vício: -S e -C.' },
  { id: 'buffout', name: 'Buffout (Chem)', ap: '1 PA', weight: 0.1, caps: 40, effect: '+15% Força e +15% Resistência (+3 PV temp). Vício: -S e -E.' },
  { id: 'mentats', name: 'Mentats (Chem)', ap: '1 PA', weight: 0.1, caps: 35, effect: '+15% Inteligência e +15% Percepção por 1 cena. Vício: -I e -C.' },
  { id: 'med_x', name: 'Med-X (Chem)', ap: '1 PA', weight: 0.1, caps: 35, effect: 'Ignora penalidade de ferimento grave e dá +3 RD. Vício: -E e -A.' },
  { id: 'agua_purificada', name: 'Água Purificada', ap: '1 PA', weight: 0.5, caps: 20, effect: 'Cura 2 PV e sacia sede sem radiação.' },
  { id: 'nuka_cola', name: 'Nuka-Cola', ap: '1 PA', weight: 0.5, caps: 20, effect: 'Cura 2 PV, dá +1 PA no próximo turno, +2% Radiação e +1 Cap.' },
  { id: 'sucata', name: 'Sucata / Peças Reparo', ap: 'Fora', weight: 1.0, caps: 15, effect: 'Material usado em testes de Reparo para armas e armaduras.' },
  { id: 'grampos', name: 'Caixa Grampos (5 un.)', ap: 'Fora', weight: 0.1, caps: 10, effect: 'Ferramenta para Arrombamento (quebra em falha crítica).' },
  { id: 'fusion_core', name: 'Fusion Core', ap: '2 PA', weight: 2.0, caps: 250, effect: 'Alimenta Power Armor por 1 expedição longa.' },
  { id: 'municao_10', name: 'Munição (10 unid.)', ap: '—', weight: 0.3, caps: 20, effect: '.38 (10c) | 10mm (20c) | Cal.12 (25c) | 5.56/.308 (30c) | .44/Célula (40c) | .50/Plasma (60c).' }
];

export const PERKS_CATALOG = [
  // Combate & Sobrevivência
  { id: 'casca_grossa', name: 'Casca Grossa (Toughness)', req: 'E 50+', effect: 'Concede +2 de RD permanente contra dano físico.' },
  { id: 'doador_vida', name: 'Doador de Vida (Lifegiver)', req: 'E 60+, Nível 4+', effect: 'Aumenta seu PV Máximo em +4 PV (pode ser pego até 2 vezes).' },
  { id: 'bagunca_sangrenta', name: 'Bagunça Sangrenta (Bloody Mess)', req: 'L 50+', effect: 'Seus ataques causam +2 de dano extra; críticos mutilam o alvo e impõem Dado de Penalidade na moral.' },
  { id: 'tiro_certeiro', name: 'Tiro Certeiro (Sniper)', req: 'P 70+, Armas Grandes ou Energia 65%+', effect: 'Reduz em 1 grau a dificuldade de tiros mirados (membros: Regular; cabeça: Ótimo).' },
  { id: 'criticos_melhores', name: 'Críticos Melhores (Better Criticals)', req: 'P 60+, L 60+', effect: 'Sua margem de Acerto Crítico passa a ser de 01 até (Sorte ÷ 10).' },
  { id: 'carrasco', name: 'Carrasco (Slayer)', req: 'S 70+, Combate Próximo 65%+', effect: 'Em combate corpo a corpo, Sucesso Ótimo contra alvo flanqueado/desprevenido conta como Extremo.' },
  { id: 'furia_nerd', name: 'Fúria Nerd! (Nerd Rage!)', req: 'I 60+, Nível 4+', effect: 'Ao cair abaixo de 25% dos PV, ganha +3 de RD e Dado de Bônus em todos os ataques até o fim do combate.' },
  { id: 'disparo_concentrado', name: 'Disparo Concentrado (Concentrated Fire)', req: 'P 65+, Armas Peq. ou Grd. 60%+', effect: 'Ignora o primeiro Dado de Penalidade ao efetuar múltiplos disparos no mesmo turno.' },
  // Mobilidade, Tática & Equipamento
  { id: 'action_boy', name: 'Action Boy / Action Girl', req: 'A 65+, Nível 6+', effect: 'Ganha +1 PA permanente por turno (totalizando 6 PA).' },
  { id: 'recarga_rapida', name: 'Recarga Rápida (Fast Reload)', req: 'A 50+', effect: 'Recarregar armas custa 1 PA a menos (mínimo 0 PA uma vez por turno).' },
  { id: 'saque_rapido', name: 'Saque Rápido (Quick Draw)', req: 'A 50+', effect: 'Sacar ou trocar de arma custa 0 PA uma vez por turno.' },
  { id: 'esquivo', name: 'Esquivo (Dodger)', req: 'A 60+, Esquiva 50%+', effect: 'Ignora o primeiro Dado de Penalidade ao esquivar de múltiplos ataques na mesma rodada.' },
  { id: 'corrida_silenciosa', name: 'Corrida Silenciosa (Silent Running)', req: 'A 60+, Furtividade 60%+', effect: 'Move-se na velocidade máxima em modo furtivo sem sofrer penalidades.' },
  { id: 'costas_largas', name: 'Costas Largas (Strong Back)', req: 'S 55+', effect: 'Aumenta sua capacidade de carga em +25 kg (além de 2 × Força).' },
  { id: 'armeiro', name: 'Armeiro (Gun Nut)', req: 'I 55+, Reparo 50%+', effect: 'Melhora em +2 a faixa de Falha (Malfunction) de qualquer arma mantida (ex: 97–100 vira 99–100).' },
  // Ermo, Radiação, Químicos & Social
  { id: 'resistencia_rad', name: 'Resistência à Radiação', req: 'E 50+', effect: 'Dado de Bônus contra radiação ambiental e reduz o ganho passivo por nível para +2%/+3% alternados.' },
  { id: 'estomago_chumbo', name: 'Estômago de Chumbo (Lead Belly)', req: 'E 50+', effect: 'Nunca absorve radiação ao comer alimentos crus/pré-guerra ou beber água suja.' },
  { id: 'resistente_quimicos', name: 'Resistente a Químicos', req: 'E 60+', effect: 'Rola testes de vício em Chems normalmente (sem o Dado de Penalidade).' },
  { id: 'quimico', name: 'Químico (Chemist)', req: 'I 60+, Ciência ou Medicina 55%+', effect: 'Dobra a duração de todos os Chems e do Rad-X.' },
  { id: 'canibal', name: 'Canibal', req: 'E 55+', effect: 'Pode se alimentar de cadáveres humanos ou Ghouls fora de combate para curar 1d6 PV (+5% Radiação).' },
  { id: 'amigo_animais', name: 'Amigo dos Animais', req: 'C 60+, Sobrevivência 50%+', effect: 'Criaturas mutantes naturais (Molerats, cães selvagens) não atacam você primeiro sem provocação.' },
  { id: 'viuva_negra', name: 'Viúva Negra / Galanteador', req: 'C 60+, Persuasão 55%+', effect: 'Dado de Bônus em Persuasão e +2 de dano em combate contra alvos atraídos pelo personagem.' },
  // Progressão, Sorte & Lenda
  { id: 'instruido', name: 'Instruído (Educated)', req: 'I 60+', effect: 'Até 3x. Cada graduação concede +1% fixo adicional nos testes de desenvolvimento de perícia (máx +5% com Tag).' },
  { id: 'treinamento_intenso', name: 'Treinamento Intenso', req: 'Sem requisitos', effect: 'Aumenta 1 atributo S.P.E.C.I.A.L. em +5% (pode ser pego até 3 vezes).' },
  { id: 'aprendiz_rapido', name: 'Aprendiz Rápido (Swift Learner)', req: 'I 55+', effect: 'Pode marcar até 2 caixinhas (☑) na mesma perícia por sessão ao obter Sucesso Ótimo ou Extremo.' },
  { id: 'tag_perk', name: 'Tag!', req: 'Nível 6+', effect: 'Escolha uma 4ª perícia para virar Tag Skill (+15% imediatos e +2% nos testes de desenvolvimento).' },
  { id: 'catador_fortunas', name: 'Catador de Fortunas (Scrounger)', req: 'L 60+', effect: 'Encontra 50% mais munição e Caps ao vasculhar e recupera +1d6 pontos extras de Sorte entre sessões.' },
  { id: 'estranho_misterioso', name: 'O Estranho Misterioso', req: 'L 75+, Nível 6+', effect: '1x por sessão, ao falhar em um ataque, ele surge e acerta um crítico automático (2d6+2 ignorando RD).' },
  { id: 'energia_solar', name: 'Movido a Energia Solar', req: 'E 70+, Nível 12+', effect: 'Sob luz solar direta, regenera 1 PV e reduz -5% de Radiação por hora fora de combate.' },
  { id: 'arrancada_ceifador', name: 'Arrancada do Ceifador', req: 'A 75+, L 65+, Nível 14+', effect: '1x por turno, ao reduzir um inimigo a 0 PV, recupera imediatamente +3 PA naquele mesmo turno.' },
  { id: 'quase_perfeito', name: 'Quase Perfeito', req: 'Nível 18+', effect: 'Todos os seus atributos S.P.E.C.I.A.L. abaixo de 70% sobem imediatamente para 70%.' }
];

export const RULES_GUIDE_SECTIONS = [
  {
    title: 'Cap. 01 — O Motor d% Roll-Under & Graus de Sucesso',
    content: `
      <ul>
        <li><strong>Sucesso Crítico (01 natural):</strong> Execução perfeita. Dano máximo + efeito especial; ignora reações comuns.</li>
        <li><strong>Sucesso Extremo (≤ 1/5 do valor):</strong> Dano máximo no ataque; atravessa blindagens ou supera obstáculos difíceis.</li>
        <li><strong>Sucesso Ótimo (≤ 1/2 do valor):</strong> Necessário para tiros mirados em membros ou tarefas complexas.</li>
        <li><strong>Sucesso Regular (≤ Valor):</strong> A ação funciona conforme o planejado.</li>
        <li><strong>Falha Crítica (96–100, ou 100 se valor ≥ 50):</strong> Desastre narrativo ou mecânico.</li>
        <li><strong>Dados de Bônus / Penalidade:</strong> Role 1d10 extra de dezena; Bônus fica com a menor dezena, Penalidade com a maior.</li>
        <li><strong>Gasto de Sorte (1-para-1):</strong> Reduz o resultado do d100 em 1 por ponto gasto (exceto Falha Crítica, Mau Funcionamento ou testes de Sorte).</li>
        <li><strong>Pushing Rolls:</strong> Fora de combate, pode forçar uma falha justificando o esforço, mas falhar novamente traz consequência grave.</li>
      </ul>
    `
  },
  {
    title: 'Cap. 02 — Criação S.P.E.C.I.A.L. & Status Derivados',
    content: `
      <ul>
        <li><strong>Rolagens:</strong> S, P, E, C, L = <code>3d6 × 5</code> | I, A = <code>(2d6 + 6) × 5</code> (escala 15% a 95%).</li>
        <li><strong>Pontos de Vida (PV):</strong> <code>⌊Resistência ÷ 5⌋ + 15</code>.</li>
        <li><strong>Capacidade de Carga:</strong> <code>2 × Força (S)</code> em kg.</li>
        <li><strong>Bônus Dano Corpo a Corpo:</strong> Força 60–75 = <code>+1</code> | Força 80+ = <code>+2</code>.</li>
        <li><strong>Base das 13 Perícias:</strong> <code>+5%</code> para cada 10 pontos completos no Atributo Base. Esquiva = <code>⌊Agilidade ÷ 2⌋</code>.</li>
        <li><strong>Tag Skills & Pontos Livres:</strong> Escolha 3 Tag Skills (<code>+15%</code> cada) e distribua pontos livres iguais à <strong>Inteligência (I)</strong>. Teto inicial: <strong>75%</strong>.</li>
      </ul>
    `
  },
  {
    title: 'Cap. 03 — Combate Tático (5 PA), Reações & Falha Mecânica',
    content: `
      <ul>
        <li><strong>Iniciativa:</strong> Ordem decrescente de Agilidade (desempate por Percepção, depois Jogadores).</li>
        <li><strong>Reações Gratuitas (0 PA):</strong> Esquiva (vence se grau ≥ atacante) ou Contra-ataque (vence se grau > atacante). A partir do 2º ataque na rodada, +1 Dado de Penalidade cumulativo.</li>
        <li><strong>Tiros Mirados:</strong> Membros exigem Sucesso Ótimo; Cabeça/ponto fraco exige Sucesso Extremo (ignora metade da RD e +2 dano).</li>
        <li><strong>Falha Mecânica:</strong> Se o d100 cair na faixa de falha da arma, falha automaticamente sem poder gastar Sorte.</li>
        <li><strong>Ferimento Grave & Morrendo:</strong> Dano único ≥ metade do PV Máx derruba e dá 1 Dado de Penalidade físico. A 0 PV, testa E por turno (3 falhas = morte).</li>
      </ul>
    `
  },
  {
    title: 'Cap. 04 — Escala de Radiação, Chems & Sobrecarga',
    content: `
      <ul>
        <li><strong>0%–19% (Limpo):</strong> Sem penalidade.</li>
        <li><strong>20%–39% (Enjoo Leve):</strong> -2 PV Máximo.</li>
        <li><strong>40%–59% (Doença de Radiação):</strong> -4 PV Máximo e -10% em Força (S) e Resistência (E).</li>
        <li><strong>60%–79% (Contaminação Crítica):</strong> -7 PV Máximo e 1 Dado de Penalidade em testes físicos.</li>
        <li><strong>80%–99% (Mutação Terminal):</strong> -10 PV Máximo e perde 1 PV/hora sem tratamento. <strong>100%:</strong> Óbito/Ghoul Feral.</li>
        <li><strong>Vício em Chems:</strong> Após usar Chem de desempenho, teste E com 1 Dado de Penalidade.</li>
        <li><strong>Sobrecarga:</strong> Até +20 kg acima do limite = 2 PA por 3m e Dado Penalidade em Esquiva/Furtividade. Mais de +20 kg = Imobilizado.</li>
      </ul>
    `
  },
  {
    title: 'Cap. 06 — Evolução Orgânica (☑) & Níveis (1–20)',
    content: `
      <ul>
        <li><strong>Marcação (☑):</strong> Ao ter sucesso relevante numa perícia, marque ☑ (1x por sessão).</li>
        <li><strong>Fim de Sessão:</strong> Role 1d100 para cada marcada. Se rolar <strong>MAIOR</strong> que a perícia atual (ou 96–100), evolui <code>+1d10%</code> (+2% extra se Tag Skill; +1% por graduação de Educated, teto +5%).</li>
        <li><strong>Níveis:</strong> Exige <code>Nível Atual × 500 XP</code>. Cada nível dá +5% de Radiação passiva; níveis pares (2, 4, 6... 20) dão 1 Perk.</li>
      </ul>
    `
  }
];
