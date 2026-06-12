// --- GERADOR DE ESTRELAS NO CENÁRIO GIGANTE ---
function criarCeu() {
    const ceu = document.getElementById('ceu-estrelado');
    for (let i = 0; i < 150; i++) {
        let estrela = document.createElement('div');
        estrela.className = 'estrela-fundo';
        estrela.style.left = `${Math.random() * 100}vw`;
        // Agora as estrelas ocupam todo o espaço dos 200vh
        estrela.style.top = `${Math.random() * 100}%`; 
        let tamanho = Math.random() * 2 + 1;
        estrela.style.width = `${tamanho}px`;
        estrela.style.height = `${tamanho}px`;
        estrela.style.animationDelay = `${Math.random() * 5}s`;
        ceu.appendChild(estrela);
    }
}
criarCeu();

// --- ANIMAÇÃO DE SUBIR AOS CÉUS ---
const musica = document.getElementById('musica');
const telas = document.querySelectorAll('.tela, .tela-conteudo');
const lanterna = document.getElementById('lanterna-container');
const constelacao = document.getElementById('constelacao');
let jogoVencido = false;

lanterna.addEventListener('click', () => {
    musica.play().catch(() => {});
    
    // Apaga os textos e a lanterna na tela de entrada
    document.querySelector('.container-lanterna').style.opacity = '0';

    // Inicia o movimento da "câmera" (o cenário inteiro desce 100vh)
    document.getElementById('cenario').classList.add('camera-subindo');

    // Após 4 segundos (tempo da animação), troca as telas ativas
    setTimeout(() => {
        document.getElementById('tela-entrada').classList.remove('ativa');
        document.getElementById('tela-ceu').classList.add('ativa');
        
        // Exibe as opções suavemente
        setTimeout(() => {
            constelacao.classList.remove('escondido');
        }, 100); 

    }, 4000);
});

function irParaTela(idDestino) {
    telas.forEach(t => t.classList.remove('ativa'));
    document.getElementById(idDestino).classList.add('ativa');
    if (idDestino === 'tela-jogo') iniciarJogo();
}

// Interação com as Estrelas
document.querySelectorAll('.estrela-opcao').forEach(estrela => {
    estrela.addEventListener('click', (e) => {
        const destino = e.currentTarget.getAttribute('data-destino');
        if (destino === 'tela-futuro' && !jogoVencido) {
            alert('Você precisa vencer O Desafio para desbloquear a surpresa!');
            return;
        }
        irParaTela(destino);
    });
});

document.querySelectorAll('.btn-voltar').forEach(btn => {
    btn.addEventListener('click', (e) => {
        if(loopFisica) pararJogo();
        irParaTela(e.currentTarget.getAttribute('data-destino'));
    });
});

// --- LÓGICA DO ÁLBUM ---
const livroMemorias = [
    { foto: "foto1.jpeg", titulo: "Feliz Dia dos Namorados", texto: "Aquele momento que eu soube que não queria estar com mais ninguém além de você." },
    { foto: "foto2.jpeg", titulo: "Dupla Imbatível", texto: "Nossas noites são sempre mais divertidas quando você está comigo. Amo o nosso lado descontraído, e a nossa energia que ninguém mais tem. Ninguém me faz rir do jeito que você faz. 🤘" },
    { foto: "foto3.jpeg", titulo: "Nossas Risadas", texto: "Adoro os nossos prints jogando juntos. Assim como no jogo, na vida real você é a minha dupla dinâmica para todas as missões." },
    { foto: "foto4.jpeg", titulo: "Meu Porto Seguro", texto: "Seu abraço é o único lugar no universo onde me sinto seguro e em paz." },
    { foto: "foto5.jpeg", titulo: "O Começo de Tudo", texto: "Esses ultimos meses foram perfeitos, e eu mal posso esperar para passar todos os próximos Dias dos Namorados com você." }
];

let paginaAtual = 0;
const imgLivro = document.getElementById('img-livro');
const tituloLivro = document.getElementById('titulo-livro');
const textoLivro = document.getElementById('texto-livro');
const contadorLivro = document.getElementById('contador-livro');
const areaTexto = document.querySelector('.area-texto');

function atualizarLivro() {
    const mem = livroMemorias[paginaAtual];
    imgLivro.src = mem.foto;
    tituloLivro.innerText = mem.titulo;
    textoLivro.innerText = mem.texto;
    contadorLivro.innerText = `${paginaAtual + 1} / ${livroMemorias.length}`;
    areaTexto.scrollTop = 0; 
}

document.getElementById('btn-prox').addEventListener('click', () => {
    paginaAtual = (paginaAtual + 1) % livroMemorias.length;
    atualizarLivro();
});

document.getElementById('btn-ant').addEventListener('click', () => {
    paginaAtual = (paginaAtual - 1 + livroMemorias.length) % livroMemorias.length;
    atualizarLivro();
});

atualizarLivro();

// --- LÓGICA DO JOGO ---
let pontuacao = 0;
let loopFisica, loopItens;
let itensDoJogo = [];
const cesta = document.getElementById('cesta');
const areaJogo = document.getElementById('area-jogo');
const placar = document.getElementById('pontos');

const emojisBons = ['❤️', '🌟', '💌'];
const emojisRuins = ['⚡', '🌧️', '🌪️'];

function moverCesta(e) {
    const rect = areaJogo.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    let pct = (x / rect.width) * 100;
    cesta.style.left = `${Math.max(10, Math.min(90, pct))}%`;
}
areaJogo.addEventListener('mousemove', moverCesta);
areaJogo.addEventListener('touchmove', moverCesta, { passive: true });

function iniciarJogo() {
    if (jogoVencido) {
        alert("Você já venceu! Vá desbloquear a sua Surpresa.");
        irParaTela('tela-ceu');
        return;
    }
    pontuacao = 0; placar.innerText = pontuacao;
    itensDoJogo.forEach(i => i.elemento.remove());
    itensDoJogo = [];
    cesta.style.left = '50%';
    
    loopItens = setInterval(spawnItem, 600);
    loopFisica = requestAnimationFrame(atualizarFisica);
}

function pararJogo() {
    clearInterval(loopItens);
    cancelAnimationFrame(loopFisica);
}

function spawnItem() {
    const el = document.createElement('div');
    el.className = 'item-caindo';
    const ehRuim = Math.random() > 0.65;
    el.innerText = ehRuim ? emojisRuins[Math.floor(Math.random() * emojisRuins.length)] : emojisBons[Math.floor(Math.random() * emojisBons.length)];
    
    const posX = Math.random() * 80 + 10;
    el.style.left = `${posX}%`;
    el.style.top = `-50px`;
    areaJogo.appendChild(el);

    itensDoJogo.push({ elemento: el, y: -50, x: posX, tipo: ehRuim ? 'ruim' : 'bom' });
}

function atualizarFisica() {
    const areaAltura = areaJogo.getBoundingClientRect().height;
    const cestaX = parseFloat(cesta.style.left) || 50; 

    for (let i = itensDoJogo.length - 1; i >= 0; i--) {
        let item = itensDoJogo[i];
        item.y += 3;
        item.elemento.style.top = `${item.y}px`;

        if (item.y > areaAltura - 60 && item.y < areaAltura - 20) {
            if (Math.abs(item.x - cestaX) < 15) { 
                pontuacao = item.tipo === 'bom' ? pontuacao + 1 : Math.max(0, pontuacao - 1);
                placar.innerText = pontuacao;
                
                item.elemento.remove();
                itensDoJogo.splice(i, 1);

                if (pontuacao >= 20) vencerJogo();
                continue;
            }
        }
        if (item.y > areaAltura) {
            item.elemento.remove();
            itensDoJogo.splice(i, 1);
        }
    }
    if (!jogoVencido) loopFisica = requestAnimationFrame(atualizarFisica);
}

function vencerJogo() {
    pararJogo();
    jogoVencido = true;
    
    const estrelaFuturo = document.getElementById('estrela-futuro');
    estrelaFuturo.classList.remove('especial');
    estrelaFuturo.classList.add('destravado');
    estrelaFuturo.querySelector('.tooltip').innerText = "Surpresa (Desbloqueado!)";
    
    alert("Você desbloqueou a surpresa. ❤️");
    irParaTela('tela-ceu');
}
// --- LÓGICA DO FESTIVAL DE LANTERNAS (SURPRESA FINAL) ---
document.getElementById('btn-festival').addEventListener('click', function() {
    const container = document.getElementById('festival-lanternas');
    const btn = document.getElementById('btn-festival');
    const mensagemFinal = document.getElementById('mensagem-final');
    
    // Some com o botão suavemente
    btn.style.transition = "opacity 1s";
    btn.style.opacity = "0";
    setTimeout(() => btn.style.display = "none", 1000);
    
    // Muda o texto final
    setTimeout(() => {
        mensagemFinal.style.opacity = "0";
        setTimeout(() => {
            mensagemFinal.innerText = "Eu amo você, infinitamente!";
            mensagemFinal.style.opacity = "1";
        }, 500);
    }, 1000);

    // Cria 60 lanternas subindo aos céus
    for (let i = 0; i < 60; i++) {
        setTimeout(() => {
            let lan = document.createElement('div');
            lan.className = 'lanterna-magica';
            
            // Posição horizontal aleatória
            lan.style.left = `${Math.random() * 100}vw`;
            
            // Tempos variados para não subirem todas juntas
            lan.style.animationDuration = `${Math.random() * 6 + 6}s`;
            
            // Leve variação no tamanho
            let escala = Math.random() * 0.5 + 0.8;
            lan.style.transform = `scale(${escala})`;
            
            container.appendChild(lan);
            
            // Remove a lanterna do HTML depois que a animação acaba para não pesar o celular
            setTimeout(() => { lan.remove(); }, 12000);
            
        }, Math.random() * 4000); // Elas começam a nascer ao longo de 4 segundos
    }
});

// --- LÓGICA DO FESTIVAL DE LANTERNAS (SURPRESA FINAL) ---
document.getElementById('btn-festival').addEventListener('click', function() {
    const containerLanternas = document.getElementById('festival-lanternas');
    const glassSurpresa = document.getElementById('container-surpresa');
    const mensagemCeu = document.getElementById('mensagem-ceu');
    
    // 1. O container de vidro desce (simulando a câmera subindo)
    glassSurpresa.classList.add('container-descendo');

    // 2. Cria dezenas de lanternas voando
    for (let i = 0; i < 60; i++) {
        setTimeout(() => {
            let lan = document.createElement('div');
            lan.className = 'lanterna-magica';
            lan.style.left = `${Math.random() * 100}vw`; // Posição horizontal aleatória
            lan.style.animationDuration = `${Math.random() * 5 + 5}s`; // Velocidades diferentes
            
            let escala = Math.random() * 0.5 + 0.8;
            lan.style.transform = `scale(${escala})`;
            
            containerLanternas.appendChild(lan);
            
            // Remove a lanterna do DOM depois que a animação acaba
            setTimeout(() => { lan.remove(); }, 12000);
            
        }, Math.random() * 3000); // Nascem de forma orgânica ao longo de 3 segundos
    }

    // 3. Após a "câmera" subir e as lanternas espalharem, revela a mensagem final
    setTimeout(() => {
        mensagemCeu.classList.add('revelado');
    }, 3000);
});

// Botão para reiniciar todo o ciclo da página (Zerar)
document.getElementById('btn-reiniciar').addEventListener('click', () => {
    // Usamos um fade out no body para ficar elegante
    document.body.style.transition = "opacity 1s";
    document.body.style.opacity = "0";
    
    setTimeout(() => {
        location.reload(); // Recarrega a página completamente do zero
    }, 1000);
});
// --- CONTADOR DE DIAS JUNTOS ---'
const dataInicioNamoro = new Date('2026-02-28T00:00:00'); 

function atualizarContador() {
    const agora = new Date();
    const diferenca = agora - dataInicioNamoro;

    // Cálculos matemáticos de tempo
    const dias = Math.floor(diferenca / (1000 * 60 * 60 * 24));
    const horas = Math.floor((diferenca / (1000 * 60 * 60)) % 24);
    const minutos = Math.floor((diferenca / 1000 / 60) % 60);
    const segundos = Math.floor((diferenca / 1000) % 60);

    // Atualiza o HTML garantindo que sempre tenha 2 dígitos (ex: 09 em vez de 9)
    document.getElementById('dias').innerText = dias.toString().padStart(2, '0');
    document.getElementById('horas').innerText = horas.toString().padStart(2, '0');
    document.getElementById('minutos').innerText = minutos.toString().padStart(2, '0');
    document.getElementById('segundos').innerText = segundos.toString().padStart(2, '0');
}

// Inicia o contador atualizando a cada 1 segundo (1000 milissegundos)
setInterval(atualizarContador, 1000);
atualizarContador(); // Roda a função uma vez imediatamente para não mostrar "00" na tela inicial