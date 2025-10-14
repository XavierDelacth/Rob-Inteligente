const TAMANHO_GRADE = 10;
        let grade = [];
        let posicaoRobo = { x: 0, y: 0 };
        let obstaculos = [];
        let passos = 0;
        let estaRodando = false;
        let celulasVisitadas = new Set();
        let intervaloMovimento = 100; // Movimento rápido fixo
        let contadorTravado = 0;
        let ultimaPosicao = null;
        let tempoInicio = 0;
        let intervaloCronometro = null;
        let limiteTempo = 0;

        function inicializarGrade() {
            const elementoGrade = document.getElementById('grade');
            elementoGrade.innerHTML = '';
            grade = [];
            
            for (let y = 0; y < TAMANHO_GRADE; y++) {
                grade[y] = [];
                for (let x = 0; x < TAMANHO_GRADE; x++) {
                    const celula = document.createElement('div');
                    celula.className = 'celula';
                    celula.id = `celula-${x}-${y}`;
                    elementoGrade.appendChild(celula);
                    grade[y][x] = 0; // 0 = vazio, 1 = obstáculo
                }
            }
        }

        function gerarObstaculos() {
            obstaculos = [];
            let quantidadeObstaculos = 0;
            
            while (quantidadeObstaculos < 5) {
                const x = Math.floor(Math.random() * TAMANHO_GRADE);
                const y = Math.floor(Math.random() * TAMANHO_GRADE);
                
                // Não colocar obstáculo na posição inicial
                if (x === 0 && y === 0) continue;
                
                // Verificar se já existe obstáculo nesta posição
                if (obstaculos.some(obs => obs.x === x && obs.y === y)) continue;
                
                obstaculos.push({ x, y });
                grade[y][x] = 1;
                quantidadeObstaculos++;
            }
        }

        function renderizarGrade() {
            // Limpar grade
            for (let y = 0; y < TAMANHO_GRADE; y++) {
                for (let x = 0; x < TAMANHO_GRADE; x++) {
                    const celula = document.getElementById(`celula-${x}-${y}`);
                    celula.className = 'celula';
                    celula.innerHTML = '';
                    
                    if (celulasVisitadas.has(`${x}-${y}`)) {
                        celula.classList.add('visitada');
                    }
                }
            }
            
            // Desenhar obstáculos
            obstaculos.forEach(obs => {
                const celula = document.getElementById(`celula-${obs.x}-${obs.y}`);
                celula.classList.add('obstaculo');
                celula.innerHTML = 'O';
            });
            
            // Desenhar robô
            const celulaRobo = document.getElementById(`celula-${posicaoRobo.x}-${posicaoRobo.y}`);
            celulaRobo.classList.add('robo');
            celulaRobo.innerHTML = 'R';
        }

        function ehMovimentoValido(x, y) {
            // Verificar limites
            if (x < 0 || x >= TAMANHO_GRADE || y < 0 || y >= TAMANHO_GRADE) return false;
            
            // Verificar obstáculos
            if (grade[y][x] === 1) return false;
            
            return true;
        }

        function obterDirecaoAleatoria() {
            const direcoes = [
                { dx: 1, dy: 0 },   // direita
                { dx: -1, dy: 0 },  // esquerda
                { dx: 0, dy: 1 },   // baixo
                { dx: 0, dy: -1 }   // cima
            ];
            return direcoes[Math.floor(Math.random() * direcoes.length)];
        }

        function atualizarCronometro() {
            const tempoDecorrido = (Date.now() - tempoInicio) / 1000;
            document.getElementById('cronometro').textContent = tempoDecorrido.toFixed(1);
            
            // Verificar se ultrapassou o tempo limite
            const caixaTempo = document.getElementById('caixaTempo');
            if (tempoDecorrido >= limiteTempo) {
                caixaTempo.classList.add('aviso-tempo');
                if (estaRodando) {
                    pararSimulacao(' Tempo esgotado!');
                }
            } else {
                caixaTempo.classList.remove('aviso-tempo');
            }
        }

        function pararSimulacao(textoStatus) {
            estaRodando = false;
            document.getElementById('status').textContent = textoStatus;
            document.getElementById('btnIniciar').disabled = false;
            if (intervaloCronometro) {
                clearInterval(intervaloCronometro);
                intervaloCronometro = null;
            }
        }

        function moverRobo() {
            if (!estaRodando) return;
            
            // Marcar célula atual como visitada
            celulasVisitadas.add(`${posicaoRobo.x}-${posicaoRobo.y}`);
            
            // Verificar se está preso (voltando para mesma posição repetidamente)
            const chaveAtual = `${posicaoRobo.x}-${posicaoRobo.y}`;
            if (ultimaPosicao === chaveAtual) {
                contadorTravado++;
                if (contadorTravado > 3) {
                    pararSimulacao(' Finalizado!');
                    return;
                }
            } else {
                contadorTravado = 0;
            }
            ultimaPosicao = chaveAtual;
            
            let moveu = false;
            let direcao = obterDirecaoAleatoria();
            let novoX = posicaoRobo.x + direcao.dx;
            let novoY = posicaoRobo.y + direcao.dy;
            
            // Se o movimento aleatório é válido, executa
            if (ehMovimentoValido(novoX, novoY)) {
                posicaoRobo.x = novoX;
                posicaoRobo.y = novoY;
                moveu = true;
            } else {
                // Encontrou obstáculo ou limite, tenta ir para a direita
                if (ehMovimentoValido(posicaoRobo.x + 1, posicaoRobo.y)) {
                    posicaoRobo.x++;
                    moveu = true;
                }
                // Se não pode ir para direita, tenta outras direções
                else if (ehMovimentoValido(posicaoRobo.x, posicaoRobo.y + 1)) {
                    posicaoRobo.y++;
                    moveu = true;
                }
                else if (ehMovimentoValido(posicaoRobo.x, posicaoRobo.y - 1)) {
                    posicaoRobo.y--;
                    moveu = true;
                }
                else if (ehMovimentoValido(posicaoRobo.x - 1, posicaoRobo.y)) {
                    posicaoRobo.x--;
                    moveu = true;
                }
            }
            
            if (moveu) {
                passos++;
                document.getElementById('passos').textContent = passos;
                renderizarGrade();
                
                setTimeout(moverRobo, intervaloMovimento);
            } else {
                // Robô ficou completamente preso
                pararSimulacao(' Finalizado!');
            }
        }

        function iniciarSimulacao() {
            if (estaRodando) return;
            
            // Obter tempo limite
            limiteTempo = parseInt(document.getElementById('tempoTotal').value);
            
            // Iniciar cronômetro
            tempoInicio = Date.now();
            intervaloCronometro = setInterval(atualizarCronometro, 100);
            
            estaRodando = true;
            document.getElementById('btnIniciar').disabled = true;
            document.getElementById('status').textContent = '🏃 Rodando...';
            document.getElementById('caixaTempo').classList.remove('aviso-tempo');
            
            moverRobo();
        }

        function reiniciarSimulacao() {
            estaRodando = false;
            posicaoRobo = { x: 0, y: 0 };
            passos = 0;
            contadorTravado = 0;
            ultimaPosicao = null;
            celulasVisitadas.clear();
            
            if (intervaloCronometro) {
                clearInterval(intervaloCronometro);
                intervaloCronometro = null;
            }
            
            document.getElementById('passos').textContent = '0';
            document.getElementById('cronometro').textContent = '0.0';
            document.getElementById('status').textContent = 'Pronto';
            document.getElementById('btnIniciar').disabled = false;
            document.getElementById('caixaTempo').classList.remove('aviso-tempo');
            
            inicializarGrade();
            gerarObstaculos();
            renderizarGrade();
        }

        // Inicializar ao carregar
        reiniciarSimulacao();