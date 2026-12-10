export const STANDARD_ARRAY = [75, 65, 60, 55, 50, 45, 40];

export const SPECIAL_DEFS = [
  { key: 'S', name: 'Força', roll: '3d6 × 5', desc: 'Dano corpo a corpo, Power Armor e Carga (1 × S kg).' },
  { key: 'P', name: 'Percepção', roll: '3d6 × 5', desc: 'Notar emboscadas, armas de energia e explosivos.' },
  { key: 'E', name: 'Resistência', roll: '3d6 × 5', desc: 'PV (⌊E/5⌋ + 15), resistência à radiação e vícios.' },
  { key: 'C', name: 'Carisma', roll: '3d6 × 5', desc: 'Liderança, barganha de Caps, blefe e facções.' },
  { key: 'I', name: 'Inteligência', roll: '(2d6 + 6) × 5', desc: 'Pontos livres de perícia (= I), hacking, medicina e reparos.' },
  { key: 'A', name: 'Agilidade', roll: '(2d6 + 6) × 5', desc: 'Iniciativa no combate, Esquiva, Furtividade e armas.' },
  { key: 'L', name: 'Sorte', roll: '3d6 × 5', desc: 'Pontos gastos 1-para-1 em testes. Recupera 1d10 entre sessões.' }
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
  { id: 'smg_10mm', name: 'SMG 10mm', skill: 'armas_pequenas', ap: 1, damage: '1d4+1', mag: 30, ammoType: '10mm', malfunction: 96, weight: 3.0, caps: 260, canBurst: true, special: 'Rajada (+1 PA): 5 balas + Dado Bônus (96–100).' },
  { id: 'escopeta_cano', name: 'Escopeta Cano Cerrado', skill: 'armas_grandes', ap: 2, damage: '2d6', mag: 2, ammoType: 'Cal.12', malfunction: 100, weight: 3.5, caps: 180, special: 'Dado Bônus à queima-roupa; 1d6 Médio (100).' },
  { id: 'rifle_caca', name: 'Rifle de Caça (.308)', skill: 'armas_grandes', ap: 2, damage: '1d10', mag: 5, ammoType: '.308', malfunction: 99, weight: 4.5, caps: 250, special: 'Ignora penalidade de alcance Longo (99–100).' },
  { id: 'fuzil_assalto', name: 'Fuzil Assalto (5.56)', skill: 'armas_grandes', ap: 2, damage: '1d8+1', mag: 24, ammoType: '5.56', malfunction: 97, weight: 5.0, caps: 450, canBurst: true, special: 'Rajada (+1 PA): 5 balas + Dado Bônus (97–100).' },
  { id: 'rifle_precisao', name: 'Rifle Precisão (.50)', skill: 'armas_grandes', ap: 2, damage: '2d6+2', mag: 5, ammoType: '.50', malfunction: 99, weight: 6.5, caps: 650, minStr: 50, special: 'Ignora 2 RD; exige Força 50+ (99–100).' },
  { id: 'minigun', name: 'Minigun (5mm)', skill: 'armas_grandes', ap: 3, damage: '2d8', mag: 100, ammoType: '5mm', malfunction: 95, weight: 14.0, caps: 1200, minStr: 70, ammoPerShot: 15, special: 'Exige Força 70+; 15 balas, área adj. (95–100).' },
  { id: 'lanca_misseis', name: 'Lança-Mísseis', skill: 'armas_grandes', ap: 3, damage: '3d8', mag: 1, ammoType: 'Míssil', malfunction: 99, weight: 10.0, caps: 1400, special: 'Explosão 3m (Esquiva reduz metade) (99–100).' },
  { id: 'pistola_laser', name: 'Pistola Laser', skill: 'armas_energia', ap: 1, damage: '1d6+1', mag: 16, ammoType: 'Célula', malfunction: 98, weight: 2.0, caps: 300, ignoreFirstMultiPenalty: true, special: 'Ignora o 1º Dado de Penalidade em múltiplos tiros (98–100).' },
  { id: 'rifle_laser', name: 'Rifle Laser', skill: 'armas_energia', ap: 2, damage: '1d10+1', mag: 24, ammoType: 'Célula', malfunction: 98, weight: 4.0, caps: 520, special: 'Ignora 2 RD em qualquer acerto; crítico reduz a cinzas (98–100).' },
  { id: 'rifle_plasma', name: 'Rifle de Plasma', skill: 'armas_energia', ap: 2, damage: '2d6+1', mag: 12, ammoType: 'Plasma', malfunction: 97, weight: 5.0, caps: 750, special: 'Ignora 2 RD; 100 queima mão (1d4) (97–100).' },
  // Combate Próximo & Explosivos
  { id: 'soco_ingles', name: 'Soco / Soco Inglês', skill: 'combate_proximo', ap: 1, damage: '1d3 + Bônus S', mag: 0, ammoType: '', malfunction: 101, weight: 0.5, caps: 15, isMelee: true, special: 'Permite agarrar ou desarmar.' },
  { id: 'faca_combate', name: 'Faca de Combate', skill: 'combate_proximo', ap: 1, damage: '1d4+1 + Bônus S', mag: 0, ammoType: '', malfunction: 100, weight: 0.5, caps: 35, isMelee: true, special: 'Crítico 01–02 contra desprevenidos (100).' },
  { id: 'taco_pregos', name: 'Taco / Cano c/ Pregos', skill: 'combate_proximo', ap: 1, damage: '1d6 + Bônus S', mag: 0, ammoType: '', malfunction: 100, weight: 2.0, caps: 30, isMelee: true, special: 'Contundente; fácil de reparar (100).' },
  { id: 'super_marreta', name: 'Super Marreta', skill: 'combate_proximo', ap: 2, damage: '1d10+1 + Bônus S', mag: 0, ammoType: '', malfunction: 100, weight: 8.0, caps: 280, minStr: 60, isMelee: true, special: 'Exige Força 60+; Ótimo atordoa 1 turno (100).' },
  { id: 'power_fist', name: 'Power Fist', skill: 'combate_proximo', ap: 2, damage: '1d10+2 + Bônus S', mag: 0, ammoType: 'Célula', malfunction: 98, weight: 4.5, caps: 420, isMelee: true, special: 'Ignora 3 RD; usa células de energia (98–100).' },
  { id: 'molotov', name: 'Coquetel Molotov', skill: 'explosivos', ap: 2, damage: '1d8', mag: 1, ammoType: 'Consumível', malfunction: 99, weight: 0.5, caps: 25, special: 'Área 2m; fogo queima 1d3/turno (1 PA apaga) (99–100).' },
  { id: 'granada_frag', name: 'Granada Fragmentação', skill: 'explosivos', ap: 2, damage: '2d6+2', mag: 1, ammoType: 'Consumível', malfunction: 100, weight: 0.5, caps: 80, special: 'Área 3m; metade do dano se Esquivar (100).' },
  { id: 'mina_terrestre', name: 'Mina Terrestre', skill: 'explosivos', ap: 2, damage: '2d8+2', mag: 1, ammoType: 'Consumível', malfunction: 99, weight: 1.5, caps: 110, special: 'Detona em 1,5m (Percepção Ótima nota) (99–100).' }
];

export const ARMORS_CATALOG = [
  { id: 'macacao_vault', name: 'Roupa / Macacão Vault', dr: 0, weight: 1.0, caps: 20, isPowerArmor: false, special: 'Macacão do Vault garante +5% de resistência à radiação.' },
  { id: 'armadura_couro', name: 'Armadura de Couro', dr: 2, weight: 4.0, caps: 100, isPowerArmor: false, special: 'Leve, silenciosa e sem penalidades.' },
  { id: 'armadura_saqueador', name: 'Armadura Saqueador (Metal)', dr: 3, weight: 9.0, caps: 180, isPowerArmor: false, special: 'Impõe 1 Dado de Penalidade em Furtividade.' },
  { id: 'armadura_combate', name: 'Armadura de Combate', dr: 5, weight: 11.0, caps: 500, isPowerArmor: false, special: 'Blindagem militar pré-guerra; sem penalidade de movimento.' },
  { id: 'power_armor', name: 'Power Armor (T-45 / T-51)', dr: 8, weight: 35.0, caps: 2500, isPowerArmor: true, minStr: 70, special: 'Req. Força 70+. +10% Força (máx 95%), +30% res. radiação, Dado Penalidade Furtividade, peso anulado vestida.' }
];

export const ITEMS_CATALOG = [
  { id: 'stimpak', name: 'Stimpak', ap: '1 PA', apCost: 1, weight: 0.1, caps: 50, usable: true, useType: 'heal', dice: '1d6+2', effect: 'Cura imediata de 1d6+2 PV (sem risco de vício).' },
  { id: 'super_stimpak', name: 'Super Stimpak', ap: '1 PA', apCost: 1, weight: 0.2, caps: 120, usable: true, useType: 'heal', dice: '2d6+4', effect: 'Cura 2d6+4 PV; causa 1d3 de dano rebote após o combate.' },
  { id: 'radaway', name: 'RadAway', ap: '2 PA', apCost: 2, weight: 0.2, caps: 65, usable: true, useType: 'rad', radDelta: -25, effect: 'Remove -25% de Radiação; Dado de Penalidade físico por 10 min.' },
  { id: 'rad_x', name: 'Rad-X', ap: '1 PA', apCost: 1, weight: 0.1, caps: 40, usable: true, useType: 'buff', chemKey: 'rad_x', chemLabel: 'Rad-X (+Bônus Rad, -50% ganho)', addictive: false, effect: 'Dado de Bônus contra radiação e reduz ganho ambiental em 50% por 1h.' },
  { id: 'bolsa_medico', name: 'Bolsa de Médico', ap: 'Fora', apCost: 0, weight: 1.5, caps: 85, usable: true, useType: 'clear_injury', effect: 'Trata ferimento grave / membros mutilados e estabiliza com Medicina.' },
  { id: 'addictol', name: 'Addictol', ap: '1 PA', apCost: 1, weight: 0.1, caps: 150, usable: true, useType: 'cure_addictions', effect: 'Cura permanentemente todos os vícios químicos ativos.' },
  { id: 'jet', name: 'Jet (Chem)', ap: '1 PA', apCost: 1, weight: 0.1, caps: 30, usable: true, useType: 'buff', chemKey: 'jet', chemLabel: 'Jet (+2 PA, Bônus Esquiva)', addictive: true, addictionName: 'Jet (-A)', effect: '+2 PA no próximo turno e Dado Bônus em Esquiva. Vício: -A.' },
  { id: 'psycho', name: 'Psycho (Chem)', ap: '1 PA', apCost: 1, weight: 0.1, caps: 45, usable: true, useType: 'buff', chemKey: 'psycho', chemLabel: 'Psycho (+2 Dano, +2 RD)', addictive: true, addictionName: 'Psycho (-S, -C)', effect: '+2 de dano e +2 RD por 1 cena. Vício: -S e -C.' },
  { id: 'buffout', name: 'Buffout (Chem)', ap: '1 PA', apCost: 1, weight: 0.1, caps: 40, usable: true, useType: 'buff', chemKey: 'buffout', chemLabel: 'Buffout (+15% S/E, +3 PV)', addictive: true, addictionName: 'Buffout (-S, -E)', effect: '+15% Força e +15% Resistência (+3 PV temp). Vício: -S e -E.' },
  { id: 'mentats', name: 'Mentats (Chem)', ap: '1 PA', apCost: 1, weight: 0.1, caps: 35, usable: true, useType: 'buff', chemKey: 'mentats', chemLabel: 'Mentats (+15% I/P)', addictive: true, addictionName: 'Mentats (-I, -C)', effect: '+15% Inteligência e +15% Percepção por 1 cena. Vício: -I e -C.' },
  { id: 'med_x', name: 'Med-X (Chem)', ap: '1 PA', apCost: 1, weight: 0.1, caps: 35, usable: true, useType: 'buff', chemKey: 'med_x', chemLabel: 'Med-X (+3 RD, ignora Fer. Grave)', addictive: true, addictionName: 'Med-X (-E, -A)', effect: 'Ignora penalidade de ferimento grave e dá +3 RD. Vício: -E e -A.' },
  { id: 'agua_purificada', name: 'Água Purificada', ap: '1 PA', apCost: 1, weight: 0.5, caps: 20, usable: true, useType: 'heal', dice: '2', effect: 'Cura 2 PV e sacia sede sem radiação.' },
  { id: 'nuka_cola', name: 'Nuka-Cola', ap: '1 PA', apCost: 1, weight: 0.5, caps: 20, usable: true, useType: 'nuka', effect: 'Cura 2 PV, dá +1 PA no próximo turno, +2% Radiação e +1 Cap.' },
  { id: 'sucata', name: 'Sucata / Peças Reparo', ap: 'Fora', apCost: 0, weight: 1.0, caps: 15, effect: 'Usada com Reparo para consertar itens ou instalar mods permanentes.' },
  { id: 'grampos', name: 'Caixa Grampos (5 un.)', ap: 'Fora', apCost: 0, weight: 0.1, caps: 10, effect: 'Ferramenta para Arrombamento (quebra em falha crítica).' },
  { id: 'fusion_core', name: 'Fusion Core', ap: '2 PA', apCost: 2, weight: 2.0, caps: 250, effect: 'Alimenta Power Armor por 1 expedição longa.' },
  { id: 'municao_10', name: 'Munição (10 unid.)', ap: '—', apCost: 0, weight: 0.3, caps: 20, effect: '.38 (10c) | 10mm (20c) | Cal.12 (25c) | 5.56/.308 (30c) | .44/Célula (40c) | .50/Plasma (60c).' }
];

export const PERKS_CATALOG = [
  // Combate & Sobrevivência
  { id: 'casca_grossa', name: 'Casca Grossa (Toughness)', category: 'Combate', req: 'E 50+', maxRank: 1, reqCheck: { special: { E: 50 } }, effect: 'Concede +2 de RD permanente contra dano físico.' },
  { id: 'doador_vida', name: 'Doador de Vida (Lifegiver)', category: 'Combate', req: 'E 60+, Nível 4+', maxRank: 2, reqCheck: { special: { E: 60 }, minLevel: 4 }, effect: 'Aumenta seu PV Máximo em +4 PV (pode ser pego até 2 vezes).' },
  { id: 'bagunca_sangrenta', name: 'Bagunça Sangrenta (Bloody Mess)', category: 'Combate', req: 'L 50+', maxRank: 1, reqCheck: { special: { L: 50 } }, effect: 'Seus ataques causam +2 de dano extra; críticos mutilam o alvo e impõem Dado de Penalidade na moral.' },
  { id: 'tiro_certeiro', name: 'Tiro Certeiro (Sniper)', category: 'Combate', req: 'P 70+, Armas Grandes ou Energia 65%+', maxRank: 1, reqCheck: { special: { P: 70 }, anySkill: { armas_grandes: 65, armas_energia: 65 } }, effect: 'Reduz em 1 grau a dificuldade de tiros mirados (membros: Regular; cabeça: Ótimo).' },
  { id: 'criticos_melhores', name: 'Críticos Melhores (Better Criticals)', category: 'Combate', req: 'P 60+, L 60+', maxRank: 1, reqCheck: { special: { P: 60, L: 60 } }, effect: 'Sua margem de Acerto Crítico passa a ser de 01 até (Sorte ÷ 10).' },
  { id: 'carrasco', name: 'Carrasco (Slayer)', category: 'Combate', req: 'S 70+, Combate Próximo 65%+', maxRank: 1, reqCheck: { special: { S: 70 }, skills: { combate_proximo: 65 } }, effect: 'Em combate corpo a corpo, Sucesso Ótimo contra alvo flanqueado/desprevenido conta como Extremo.' },
  { id: 'furia_nerd', name: 'Fúria Nerd! (Nerd Rage!)', category: 'Combate', req: 'I 60+, Nível 4+', maxRank: 1, reqCheck: { special: { I: 60 }, minLevel: 4 }, effect: 'Ao cair abaixo de 25% dos PV, ganha +3 de RD e Dado de Bônus em todos os ataques até o fim do combate.' },
  { id: 'disparo_concentrado', name: 'Disparo Concentrado (Concentrated Fire)', category: 'Combate', req: 'P 65+, Armas Peq. ou Grd. 60%+', maxRank: 1, reqCheck: { special: { P: 65 }, anySkill: { armas_pequenas: 60, armas_grandes: 60 } }, effect: 'Ignora o primeiro Dado de Penalidade ao efetuar múltiplos disparos no mesmo turno.' },
  // Mobilidade, Tática & Equipamento
  { id: 'action_boy', name: 'Action Boy / Action Girl', category: 'Tática', req: 'A 65+, Nível 6+', maxRank: 1, reqCheck: { special: { A: 65 }, minLevel: 6 }, effect: 'Ganha +1 PA permanente por turno (totalizando 6 PA e liberando até 3 ataques/turno).' },
  { id: 'recarga_rapida', name: 'Recarga Rápida (Fast Reload)', category: 'Tática', req: 'A 50+', maxRank: 1, reqCheck: { special: { A: 50 } }, effect: 'Recarregar armas custa 1 PA a menos (mínimo 0 PA uma vez por turno).' },
  { id: 'saque_rapido', name: 'Saque Rápido (Quick Draw)', category: 'Tática', req: 'A 50+', maxRank: 1, reqCheck: { special: { A: 50 } }, effect: 'Sacar ou trocar de arma custa 0 PA uma vez por turno.' },
  { id: 'esquivo', name: 'Esquivo (Dodger)', category: 'Tática', req: 'A 60+, Esquiva 50%+', maxRank: 1, reqCheck: { special: { A: 60 }, skills: { esquiva: 50 } }, effect: 'Ignora o primeiro Dado de Penalidade ao esquivar de múltiplos ataques na mesma rodada.' },
  { id: 'corrida_silenciosa', name: 'Corrida Silenciosa (Silent Running)', category: 'Tática', req: 'A 60+, Furtividade 60%+', maxRank: 1, reqCheck: { special: { A: 60 }, skills: { furtividade: 60 } }, effect: 'Move-se na velocidade máxima em modo furtivo sem sofrer penalidades.' },
  { id: 'costas_largas', name: 'Costas Largas (Strong Back)', category: 'Tática', req: 'S 55+', maxRank: 1, reqCheck: { special: { S: 55 } }, effect: 'Aumenta sua capacidade de carga em +25 kg (além de 1 × Força).' },
  { id: 'armeiro', name: 'Armeiro (Gun Nut)', category: 'Tática', req: 'I 55+, Reparo 50%+', maxRank: 1, reqCheck: { special: { I: 55 }, skills: { reparo: 50 } }, effect: 'Melhora em +2 a faixa de Falha (Malfunction) e permite até 2 mods com Sucata por item.' },
  // Ermo, Radiação, Químicos & Social
  { id: 'resistencia_rad', name: 'Resistência à Radiação', category: 'Sobrevivência', req: 'E 50+', maxRank: 1, reqCheck: { special: { E: 50 } }, effect: 'Dado de Bônus contra radiação e reduz pela metade todo ganho de radiação ambiental ou de ataques.' },
  { id: 'estomago_chumbo', name: 'Estômago de Chumbo (Lead Belly)', category: 'Sobrevivência', req: 'E 50+', maxRank: 1, reqCheck: { special: { E: 50 } }, effect: 'Nunca absorve radiação ao comer alimentos crus/pré-guerra ou beber água suja.' },
  { id: 'resistente_quimicos', name: 'Resistente a Químicos', category: 'Sobrevivência', req: 'E 60+', maxRank: 1, reqCheck: { special: { E: 60 } }, effect: 'Rola testes de vício em Chems normalmente (sem o Dado de Penalidade).' },
  { id: 'quimico', name: 'Químico (Chemist)', category: 'Sobrevivência', req: 'I 60+, Ciência ou Medicina 55%+', maxRank: 1, reqCheck: { special: { I: 60 }, anySkill: { ciencia: 55, medicina: 55 } }, effect: 'Dobra a duração de todos os Chems e do Rad-X.' },
  { id: 'canibal', name: 'Canibal', category: 'Sobrevivência', req: 'E 55+', maxRank: 1, reqCheck: { special: { E: 55 } }, effect: 'Pode se alimentar de cadáveres humanos ou Ghouls fora de combate para curar 1d6 PV (+5% Radiação).' },
  { id: 'amigo_animais', name: 'Amigo dos Animais', category: 'Sobrevivência', req: 'C 60+, Sobrevivência 50%+', maxRank: 1, reqCheck: { special: { C: 60 }, skills: { sobrevivencia: 50 } }, effect: 'Criaturas mutantes naturais (Molerats, cães selvagens) não atacam você primeiro sem provocação.' },
  { id: 'viuva_negra', name: 'Viúva Negra / Galanteador', category: 'Sobrevivência', req: 'C 60+, Persuasão 55%+', maxRank: 1, reqCheck: { special: { C: 60 }, skills: { persuasao: 55 } }, effect: 'Dado de Bônus em Persuasão e +2 de dano em combate contra alvos atraídos pelo personagem.' },
  // Progressão, Sorte & Lenda
  { id: 'instruido', name: 'Instruído (Educated)', category: 'Progressão', req: 'I 60+', maxRank: 3, reqCheck: { special: { I: 60 } }, effect: 'Até 3x. Cada graduação concede +1% fixo adicional nos testes de desenvolvimento de perícia (máx +5% com Tag).' },
  { id: 'treinamento_intenso', name: 'Treinamento Intenso', category: 'Progressão', req: 'Sem requisitos', maxRank: 3, reqCheck: {}, effect: 'Aumenta 1 atributo S.P.E.C.I.A.L. em +5% (pode ser pego até 3 vezes).' },
  { id: 'aprendiz_rapido', name: 'Aprendiz Rápido (Swift Learner)', category: 'Progressão', req: 'I 55+', maxRank: 1, reqCheck: { special: { I: 55 } }, effect: 'Pode marcar até 2 caixinhas (☑) na mesma perícia por sessão ao obter Sucesso Ótimo ou Extremo.' },
  { id: 'tag_perk', name: 'Tag!', category: 'Progressão', req: 'Nível 6+', maxRank: 1, reqCheck: { minLevel: 6 }, effect: 'Escolha uma 4ª perícia para virar Tag Skill (+15% imediatos e +2% nos testes de desenvolvimento).' },
  { id: 'catador_fortunas', name: 'Catador de Fortunas (Scrounger)', category: 'Progressão', req: 'L 60+', maxRank: 1, reqCheck: { special: { L: 60 } }, effect: 'Encontra 50% mais munição e Caps ao vasculhar e recupera +1d6 pontos extras de Sorte entre sessões.' },
  { id: 'estranho_misterioso', name: 'O Estranho Misterioso', category: 'Progressão', req: 'L 75+, Nível 6+', maxRank: 1, reqCheck: { special: { L: 75 }, minLevel: 6 }, effect: '1x por sessão, ao falhar em um ataque, ele surge e acerta um crítico automático (2d6+2 ignorando RD).' },
  { id: 'energia_solar', name: 'Movido a Energia Solar', category: 'Progressão', req: 'E 70+, Nível 12+', maxRank: 1, reqCheck: { special: { E: 70 }, minLevel: 12 }, effect: 'Sob luz solar direta, regenera 1 PV e reduz -5% de Radiação por hora fora de combate.' },
  { id: 'arrancada_ceifador', name: 'Arrancada do Ceifador', category: 'Progressão', req: 'A 75+, L 65+, Nível 14+', maxRank: 1, reqCheck: { special: { A: 75, L: 65 }, minLevel: 14 }, effect: '1x por turno, ao reduzir um inimigo a 0 PV, recupera imediatamente +3 PA naquele mesmo turno.' },
  { id: 'quase_perfeito', name: 'Quase Perfeito', category: 'Progressão', req: 'Nível 18+', maxRank: 1, reqCheck: { minLevel: 18 }, effect: 'Todos os seus atributos S.P.E.C.I.A.L. abaixo de 70% sobem imediatamente para 70%.' }
];

export const BESTIARY_CATALOG = [
  // Humanos & Raiders
  { id: 'andarilho_desprevenido', name: 'Andarilho Desprevenido', category: 'Humanos & Raiders', level: 'Nv 1–3', stats: { S: 45, P: 45, E: 45, C: 50, I: 45, A: 45 }, hp: 19, dr: 0, ap: 5, attackSkill: 35, damage: '1d4', notes: 'Armas Peq. 35%, Esquiva 30%. Pistola Pipe (1 PA, 1d4, Falha 94–100) ou Taco (1 PA, 1d6). Foge com metade dos PV.' },
  { id: 'raider_recruta', name: 'Raider Recruta', category: 'Humanos & Raiders', level: 'Nv 1–3', stats: { S: 50, P: 50, E: 45, C: 40, I: 40, A: 55 }, hp: 19, dr: 2, ap: 5, attackSkill: 45, damage: '1d4', notes: 'Armas Peq. 45%, Comb. Próx. 45%, Esquiva 35%. Pistola Pipe (1 PA, 1d4) ou Cano c/ Pregos (1 PA, 1d6).' },
  { id: 'andarilho_preparado', name: 'Andarilho Preparado', category: 'Humanos & Raiders', level: 'Nv 4–8', stats: { S: 55, P: 60, E: 60, C: 50, I: 50, A: 60 }, hp: 22, dr: 2, ap: 5, attackSkill: 55, damage: '1d6', notes: 'Armas Peq. 55%, Grd. 50%, Esquiva 45%. Pistola 10mm (1 PA, 1d6) ou Rifle Caça (2 PA, 1d10). Carrega 1 Stimpak.' },
  { id: 'raider_berserker', name: 'Raider Berserker', category: 'Humanos & Raiders', level: 'Nv 4–7', stats: { S: 65, P: 50, E: 65, C: 35, I: 35, A: 65 }, hp: 23, dr: 3, ap: 5, attackSkill: 60, damage: '2d6', notes: 'Comb. Próx. 60%, Explosivos 45%. Escopeta (2 PA, 2d6) ou Molotov (2 PA, 1d8). Usa Psycho (+2 dano, Penalidade Esquiva).' },
  { id: 'lider_raider', name: 'Líder Raider / Veterano', category: 'Humanos & Raiders', level: 'Nv 8–14', stats: { S: 65, P: 65, E: 70, C: 65, I: 55, A: 65 }, hp: 24, dr: 5, ap: 5, attackSkill: 65, damage: '1d8+1', notes: 'Armas Grd. 65%, Peq. 60%, Esquiva 55%. Fuzil Assalto (2 PA, 1d8+1) ou .44 (1 PA, 1d8). 1 PA dá Dado Bônus a 2 aliados.' },
  { id: 'cavaleiro_faccao', name: 'Cavaleiro de Facção', category: 'Humanos & Raiders', level: 'Nv 15–20', stats: { S: 85, P: 75, E: 80, C: 55, I: 65, A: 65 }, hp: 26, dr: 8, ap: 6, attackSkill: 80, damage: '1d10+1', notes: 'Power Armor (S 85). Energia 80%, Comb. Próx. 75%. Rifle Laser (2 PA, 1d10+1, ignora 2 RD) ou Super Marreta (2 PA, 1d10+2).' },
  // Super Mutantes & Ghouls
  { id: 'super_mutante_batedor', name: 'Super Mutante Batedor', category: 'Super Mutantes & Ghouls', level: 'Nv 5–8', stats: { S: 80, P: 50, E: 80, C: 30, I: 30, A: 50 }, hp: 32, dr: 3, ap: 5, attackSkill: 60, damage: '1d6+2', notes: 'Imune a radiação e dor. Armas Grd. 50%, Comb. Próx. 60%. Rifle Caça (2 PA, 1d10) ou Tábua c/ Pregos (1 PA, 1d6+2).' },
  { id: 'super_mutante_bruto', name: 'Super Mutante Bruto', category: 'Super Mutantes & Ghouls', level: 'Nv 9–14', stats: { S: 90, P: 45, E: 90, C: 25, I: 25, A: 45 }, hp: 38, dr: 5, ap: 5, attackSkill: 70, damage: '1d10+3', notes: 'Comb. Próx. 70%, Armas Grd. 60%. Super Marreta (2 PA, 1d10+3) ou Minigun (3 PA, 2d8). Investida (2 PA) derruba.' },
  { id: 'super_mutante_suicida', name: 'Super Mutante Suicida', category: 'Super Mutantes & Ghouls', level: 'Nv 6–14', stats: { S: 85, P: 40, E: 80, C: 20, I: 20, A: 60 }, hp: 30, dr: 3, ap: 5, attackSkill: 55, damage: '4d10', notes: 'Comb. Próx. 55%, Corrida 65%. Detona Mini Nuke (1 PA adjacente: 4d10 em 6m). Tiro Extremo no braço detona antes.' },
  { id: 'super_mutante_behemoth', name: 'Super Mutante Behemoth', category: 'Super Mutantes & Ghouls', level: 'Nv 16–20', stats: { S: 99, P: 50, E: 99, C: 20, I: 20, A: 40 }, hp: 65, dr: 7, ap: 6, attackSkill: 80, damage: '2d10+3', notes: 'Comb. Próx. 80%. Hidrante (2 PA, 2d10+3 arco 2m, arremessa 3m) ou Rocha (2 PA, 2d6). Imune a controle.' },
  { id: 'ghoul_feral', name: 'Ghoul Feral Comum', category: 'Super Mutantes & Ghouls', level: 'Nv 1–4', stats: { S: 50, P: 45, E: 55, C: 10, I: 15, A: 65 }, hp: 21, dr: 0, ap: 5, attackSkill: 50, damage: '1d4+1', notes: 'Comb. Próx. 50%, Esquiva 45%. Garras (1 PA, 1d4+1 + 5% Radiação). Cura 1 PV por 10% radiação local.' },
  { id: 'ghoul_reaver', name: 'Ghoul Feral Reaver', category: 'Super Mutantes & Ghouls', level: 'Nv 7–11', stats: { S: 65, P: 55, E: 75, C: 10, I: 20, A: 70 }, hp: 29, dr: 4, ap: 5, attackSkill: 65, damage: '1d6+2', notes: 'Comb. Próx. 65%, Esquiva 55%. Garras (1 PA, 1d6+2 + 8% Rad) ou Carne Irradiada (2 PA, 1d6 + 10% Rad).' },
  { id: 'glowing_one', name: 'Glowing One', category: 'Super Mutantes & Ghouls', level: 'Nv 9–15', stats: { S: 60, P: 60, E: 80, C: 15, I: 25, A: 65 }, hp: 32, dr: 2, ap: 5, attackSkill: 60, damage: '1d6', notes: 'Comb. Próx. 60%. Toque (1 PA, 1d6 + 12% Rad). Pulso (3 PA): +20% Rad em 6m e revive Ghouls com 10 PV.' },
  // Insetos, Fauna & Robôs
  { id: 'barata_molerat', name: 'Barata / Molerat', category: 'Insetos, Fauna & Robôs', level: 'Nv 1–3', stats: { S: 40, P: 50, E: 40, C: 10, I: 10, A: 60 }, hp: 14, dr: 1, ap: 5, attackSkill: 40, damage: '1d4', notes: 'Comb. Próx. 40%, Furtividade 50%. Mordida (1 PA, 1d4 + 3% Rad). Molerat cava túnel (2 PA) para flanquear.' },
  { id: 'formiga_gigante', name: 'Formiga Gigante', category: 'Insetos, Fauna & Robôs', level: 'Nv 2–5', stats: { S: 55, P: 50, E: 55, C: 10, I: 10, A: 55 }, hp: 20, dr: 3, ap: 5, attackSkill: 50, damage: '1d6', notes: 'Comb. Próx. 50%, Esquiva 35%. Mandíbulas (1 PA, 1d6). Ganha Dado Bônus se 2+ formigas atacarem o mesmo alvo.' },
  { id: 'formiga_fogo', name: 'Formiga de Fogo', category: 'Insetos, Fauna & Robôs', level: 'Nv 5–9', stats: { S: 60, P: 55, E: 65, C: 10, I: 10, A: 55 }, hp: 24, dr: 4, ap: 5, attackSkill: 55, damage: '1d8', notes: 'Comb. Próx. 55%, Disparo 50%. Mandíbulas (1 PA, 1d6) ou Jato de Fogo (2 PA, 1d8 fogo + queima 1d3/turno). Imune a fogo.' },
  { id: 'radscorpion', name: 'Radscorpion', category: 'Insetos, Fauna & Robôs', level: 'Nv 6–12', stats: { S: 75, P: 55, E: 75, C: 10, I: 10, A: 50 }, hp: 28, dr: 4, ap: 5, attackSkill: 60, damage: '1d6+2', notes: 'Comb. Próx. 60%. Pinças (1 PA, 1d6+2, agarra no Ótimo) ou Ferrão (2 PA, 1d4 + teste E ou 1d3 veneno/3 turnos).' },
  { id: 'mirelurk', name: 'Mirelurk', category: 'Insetos, Fauna & Robôs', level: 'Nv 6–11', stats: { S: 75, P: 50, E: 80, C: 10, I: 15, A: 45 }, hp: 27, dr: 6, ap: 5, attackSkill: 60, damage: '1d6+2', notes: 'Comb. Próx. 60%. Garras (1 PA, 1d6+2). Carapaça frontal RD 6; tiro mirado no rosto (Ótimo) acerta RD 1.' },
  { id: 'deathclaw', name: 'Deathclaw / Alfa', category: 'Insetos, Fauna & Robôs', level: 'Nv 13–20', stats: { S: 95, P: 80, E: 90, C: 15, I: 25, A: 85 }, hp: 45, dr: 5, ap: 6, attackSkill: 80, damage: '2d6+2', notes: 'Alfa: 58 PV, RD 6, Comb. Próx. 90%. Esquiva 65%. Garras (1 PA, 2d6+2, ignora 2 RD). Investida (2 PA) arremessa 3m.' },
  { id: 'protectron', name: 'Protectron', category: 'Insetos, Fauna & Robôs', level: 'Nv 4–8', stats: { S: 65, P: 60, E: 80, C: 20, I: 40, A: 30 }, hp: 26, dr: 5, ap: 4, attackSkill: 55, damage: '1d6+1', notes: 'Energia 55%, Comb. Próx. 45%. Laser (2 PA, 1d6+1) ou Garra (1 PA, 1d4+1). Sem braços, autodestrói (2d8 em 3m).' },
  { id: 'mr_gutsy', name: 'Mr. Gutsy', category: 'Insetos, Fauna & Robôs', level: 'Nv 7–12', stats: { S: 60, P: 75, E: 70, C: 30, I: 55, A: 70 }, hp: 24, dr: 4, ap: 5, attackSkill: 65, damage: '1d8+2', notes: 'Energia 65%, Esquiva 50%. Plasma (2 PA, 1d8+2, ignora 2 RD) ou Serra (1 PA, 1d6). Flutua sobre minas e água.' },
  { id: 'sentry_bot', name: 'Sentry Bot', category: 'Insetos, Fauna & Robôs', level: 'Nv 14–20', stats: { S: 90, P: 75, E: 95, C: 20, I: 50, A: 55 }, hp: 50, dr: 7, ap: 6, attackSkill: 75, damage: '2d8', notes: 'Armas Grd. 75%, Explosivos 65%. Minigun (3 PA, 2d8) ou Mísseis (3 PA, 3d8). Superaquece após 2 turnos (núcleo RD 0).' }
];

export const RULES_GUIDE_SECTIONS = [
  {
    title: 'Cap. 01 — O Motor d% Roll-Under & Graus de Sucesso (v3)',
    content: `
      <ul>
        <li><strong>Sucesso Crítico (01 natural ou até ⌊L÷10⌋ c/ Perk):</strong> Dano máximo + efeito especial + <strong>ignora toda a RD</strong>; ignora reações comuns.</li>
        <li><strong>Sucesso Extremo (≤ 1/5):</strong> Dano máximo + <strong>ignora metade da RD</strong> (arred. p/ baixo); supera obstáculos difíceis.</li>
        <li><strong>Sucesso Ótimo (≤ 1/2):</strong> Necessário para tiros mirados em membros ou tarefas complexas.</li>
        <li><strong>Sucesso Regular (≤ Valor):</strong> A ação funciona. <strong>Dano Mínimo de Impacto:</strong> acertos não evitados causam no mínimo 1 PV.</li>
        <li><strong>Falha Crítica / Falha Mecânica:</strong> 96–100 (ou 100 se valor ≥ 50). Em armas com faixa de Malfunction, a faixa da arma substitui a Falha Crítica.</li>
        <li><strong>Gasto de Sorte (1-para-1):</strong> Reduz o d100 para converter Falha em Regular <strong>ou elevar o grau</strong> (Regular → Ótimo → Extremo), exceto Falha Crítica/Malfunction/Sorte.</li>
      </ul>
    `
  },
  {
    title: 'Cap. 02 — Criação S.P.E.C.I.A.L. & Status Derivados',
    content: `
      <ul>
        <li><strong>Rolagem Clássica ou Array Padrão:</strong> S, P, E, C, L = <code>3d6 × 5</code> | I, A = <code>(2d6 + 6) × 5</code> — ou distribua <code>75, 65, 60, 55, 50, 45, 40</code>.</li>
        <li><strong>Pontos de Vida (PV):</strong> <code>⌊Resistência Base ÷ 5⌋ + 15</code> (redutores temporários de E por radiação não reduzem PV duas vezes).</li>
        <li><strong>Capacidade de Carga (v3):</strong> <code>1 × Força (S)</code> em kg (+25 kg com Costas Largas).</li>
        <li><strong>Bônus Dano Corpo a Corpo:</strong> Força 60–75 = <code>+1</code> | Força 80+ = <code>+2</code>.</li>
        <li><strong>Tag Skills & Pontos Livres:</strong> 3 Tag Skills (<code>+15%</code>) + pontos livres iguais à <strong>Inteligência (I)</strong>. Teto inicial: <strong>75%</strong>.</li>
      </ul>
    `
  },
  {
    title: 'Cap. 03 — Combate Tático (5 PA), Alcances & Limite de Ataques',
    content: `
      <ul>
        <li><strong>Iniciativa:</strong> Ordem decrescente de Agilidade (desempate por Percepção, depois Jogadores).</li>
        <li><strong>Limite de Ataques/Turno (v3):</strong> Máximo de <strong>2 ataques</strong> (ou 3 com 6+ PA por Action Boy, Jet ou Arrancada). 2º ataque: 1 Dado de Penalidade; 3º: 2 Dados.</li>
        <li><strong>Alcances:</strong> Queima-Roupa (≤3m: +1 Bônus escopeta/pistola, -1 Pen. precisão) • Curto (4–15m: normal) • Médio (16–40m: -1 Pen. pistola/SMG, escopeta 1d6) • Longo (41–100m: -1 Pen. fuzis/energia, -2 pistolas; .308/.50 ignoram).</li>
        <li><strong>Reações Gratuitas (0 PA):</strong> Esquiva (grau ≥ atacante) ou Contra-ataque (grau > atacante). 2º+ ataque recebido sofre +1 Dado de Penalidade cumulativo.</li>
        <li><strong>Ferimento Grave & Morrendo:</strong> Dano único ≥ metade do PV Máx derruba e dá 1 Dado de Penalidade físico. A 0 PV, testa E por turno (3 falhas = morte).</li>
      </ul>
    `
  },
  {
    title: 'Cap. 04 — Radiação Cumulativa, Fome/Sede, Chems & Craft',
    content: `
      <ul>
        <li><strong>Escala Cumulativa:</strong> 20–39% (-2 PV Máx) • 40–59% (-4 PV, -10% S/E em testes/carga) • 60–79% (-7 PV, mantém -10% S/E, 1 Pen. físico) • 80–99% (-10 PV, -1 PV/h) • 100% Óbito/Ghoul.</li>
        <li><strong>Exposição Ambiental:</strong> Comida/água contaminada (+3–5%), Tempestade Radioativa (+5%/h), Zona Quente (+10%/cena).</li>
        <li><strong>Fome, Sede & Descanso:</strong> 1 Água + 1 ração/dia (sem suprimentos após 24h: 1 Pen. em E e A). Descanso longo (8h em abrigo): cura <code>1d6 + ⌊E ÷ 20⌋</code> PV.</li>
        <li><strong>Manutenção & Mods (Sucata):</strong> 1 Sucata + Reparo conserta item ou instala 1 mod (Cano Longo, Mira Reflex ou Chapa Reforçada +1 RD/+1,5 kg). Máx 1/item (2 com Armeiro).</li>
      </ul>
    `
  },
  {
    title: 'Cap. 06 — Evolução Orgânica (☑) & Níveis (1–20)',
    content: `
      <ul>
        <li><strong>Marcação (☑):</strong> Ao ter sucesso relevante numa perícia, marque ☑ (1x por sessão; 2x com Aprendiz Rápido).</li>
        <li><strong>Fim de Sessão:</strong> Role 1d100 para cada marcada. Se rolar <strong>MAIOR</strong> que a perícia atual (ou 96–100), evolui <code>+1d10%</code> (+2% Tag; +1% por Educated, teto +5%).</li>
        <li><strong>Níveis:</strong> Exige <code>Nível Atual × 500 XP</code>. Níveis pares (2, 4, 6... 20) dão 1 Perk (sem punição passiva de radiação).</li>
      </ul>
    `
  }
];
