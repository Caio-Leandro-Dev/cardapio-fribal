// ============================================================================
// CONFIGURAÇÃO DE ACESSIBILIDADE (TALKBACK / LEITOR DE TELA)
// ============================================================================
// Como o TalkBack deve anunciar as categorias?
// 'presentation' = Tenta não falar NADA (apenas o nome da categoria)
// 'button' = Fala o nome e adiciona "botão"
// 'link' = Fala o nome e adiciona "link"
const ROLE_LEITOR_DE_TELA = "presentation";

document.addEventListener("DOMContentLoaded", () => {
  // Transforma os links em elementos genéricos para enganar o TalkBack
  // e forçá-ol a nunca dizer "link" ou "link visitado"
  document.querySelectorAll('.btn-category').forEach(btn => {
    const alvo = btn.getAttribute('data-href');
    if (alvo) {
      
      btn.setAttribute('tabindex', '0'); // Mantém focável
      
      // Se não for 'link', não deixa o TalkBack achar que é link
      if (ROLE_LEITOR_DE_TELA !== 'link') {
        btn.setAttribute('role', ROLE_LEITOR_DE_TELA);
      }
      
      // Auto-detecta botão de "NOVIDADE" e ajusta o TalkBack
      // 100% BULLETPROOF NOVIDADE LABEL
      if (btn.classList.contains('btn-novidade') && !btn.querySelector('.sr-only')) {
        btn.removeAttribute('aria-label');
        
        // 1. O rótulo visual (escondido do leitor de tela)
        const visualLabel = document.createElement('span');
        visualLabel.className = 'btn-novidade-label';
        visualLabel.setAttribute('aria-hidden', 'true');
        visualLabel.textContent = 'NOVIDADE';
        
        // 2. O rótulo falado (escondido visualmente)
        const spokenLabel = document.createElement('span');
        spokenLabel.className = 'sr-only';
        spokenLabel.textContent = 'Novidade ';
        
        btn.insertBefore(visualLabel, btn.firstChild);
        btn.insertBefore(spokenLabel, btn.firstChild);
      }
    }
  });

  const sections = document.querySelectorAll(".view-section");
  let previousCategoryHash = null;

  function updateView() {
    const hash = window.location.hash || "#inicio";
    
    // Identifica qual seção deve ser exibida
    let targetSection = document.getElementById(hash.substring(1));
    if (!targetSection) {
      targetSection = document.getElementById("inicio");
    }

    // Gerencia a ocultação real (hidden) das seções inativas
    sections.forEach(sec => {
      if (sec === targetSection) {
        sec.removeAttribute("hidden");
      } else {
        sec.setAttribute("hidden", "");
      }
    });

    // Atualiza o <title> e move o foco para acessibilidade
    if (targetSection.id === "inicio") {
      document.title = "Cardápio da Lanchonete Empório Fribal";
      
      // Se estamos voltando de uma categoria, move o foco de volta para o botão que a abriu
      if (previousCategoryHash) {
        const btnId = "link-" + previousCategoryHash.substring(1);
        const btn = document.getElementById(btnId);
        if (btn) {
          btn.focus();
        }
      } else {
        // Para uma entrada inicial ou sem histórico claro, foca no H1, que poderia ajudar no contexto,
        // mas o fluxo natural do DOM também está correto.
      }
      previousCategoryHash = null; // Reinicia o tracking
    } else {
      // Entramos em uma categoria
      previousCategoryHash = hash;
      const titleDiv = targetSection.querySelector(".sr-only[tabindex='-1']");
      if (titleDiv) {
        // Atualiza o título da aba com o nome da seção
        document.title = titleDiv.textContent + " – Cardápio da Lanchonete Empório Fribal";
        // Foca no <h2> para forçar os leitores de tela a anunciarem a nova tela
        titleDiv.focus();
      }
    }
    
    // Scrolla sempre pro topo da seção
    window.scrollTo(0, 0);
  }

  // Escuta as mudanças no hash da URL (incluindo botão voltar do navegador/celular)
  window.addEventListener("hashchange", updateView);

  // Inicializa o estado visual na primeira carga
  updateView();
});
