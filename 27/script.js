document.addEventListener('DOMContentLoaded', () => {
    // --- Elementos do DOM ---
    const petMoodEl = document.getElementById('pet-mood');
    const petImageEl = document.getElementById('pet-image');
    const petNameEl = document.getElementById('pet-name');
    const petAccessoryEl = document.getElementById('pet-accessory');

    const statusHungerEl = document.getElementById('status-hunger');
    const statusHappinessEl = document.getElementById('status-happiness');
    const statusEnergyEl = document.getElementById('status-energy');
    const statusCleanlinessEl = document.getElementById('status-cleanliness');
    const statusAgeEl = document.getElementById('status-age');
    const statusHealthEl = document.getElementById('status-health');
    const statusLevelEl = document.getElementById('status-level');

    const actionFeedBtn = document.getElementById('action-feed');
    const actionPlayBtn = document.getElementById('action-play');
    const actionSleepBtn = document.getElementById('action-sleep');
    const actionCleanBtn = document.getElementById('action-clean');
    const actionWalkBtn = document.getElementById('action-walk');
    const actionMedicateBtn = document.getElementById('action-medicate');
    const actionPetBtn = document.getElementById('action-pet');
    const actionTrainBtn = document.getElementById('action-train');
    const actionTrickBtn = document.getElementById('action-trick');

    const saveGameBtn = document.getElementById('save-game-btn');
    const loadGameBtn = document.getElementById('load-game-btn');
    const resetGameBtn = document.getElementById('reset-game-btn');
    const shareProgressBtn = document.getElementById('share-progress');

    const achievementListEl = document.getElementById('achievement-list');
    const messageBox = document.getElementById('message-box');
    const messageText = document.getElementById('message-text');
    const closeMessageBtn = document.getElementById('close-message-btn');

    // --- Configurações do Jogo ---
    const GAME_INTERVAL_MS = 1000;
    const AGE_INTERVAL_SECONDS = 10;
    const MAX_STAT = 100;
    const MIN_STAT = 0;
    const LOW_STAT_THRESHOLD = 30;

    // --- Definições do Pet ---
    const PET_STAGES = [
        { name: 'Filhote', emoji: '🐶', minAge: 0, maxAge: 5 },
        { name: 'Jovem', emoji: '🐕', minAge: 5, maxAge: 15 },
        { name: 'Adolescente', emoji: '🐕‍🦺', minAge: 15, maxAge: 30 },
        { name: 'Adulto', emoji: '🦮', minAge: 30, maxAge: Infinity }
    ];

    // --- Conquistas ---
    const ACHIEVEMENTS = [
        { id: 'firstDay', name: 'Primeiro Dia', description: 'Seu pet completou 1 dia!', icon: '🎉' },
        { id: 'youngPet', name: 'Pet Jovem', description: 'Seu pet evoluiu para Jovem!', icon: '🐕' },
        { id: 'level5', name: 'Nível 5', description: 'Seu pet alcançou o nível 5!', icon: '🏅' },
        { id: 'happyPet', name: 'Super Feliz', description: 'Felicidade atingiu 100%!', icon: '😊' }
    ];

    // --- Estado do Tamagotchi ---
    let tamagotchi = {
        name: 'Filhote',
        hunger: MAX_STAT,
        happiness: MAX_STAT,
        energy: MAX_STAT,
        cleanliness: MAX_STAT,
        health: MAX_STAT,
        ageDays: 0,
        level: 1,
        xp: 0,
        xpToNextLevel: 100,
        accessory: null,
        achievements: [],
        lastUpdateTime: Date.now(),
        isSleeping: false,
        isSick: false,
        isAlive: true
    };

    let gameIntervalId = null;
    let ageCounter = 0;
    let rotation = 0;

    // --- Funções Auxiliares ---

    function showMessage(message) {
        messageText.textContent = message;
        messageBox.style.display = 'flex';
    }

    function hideMessage() {
        messageBox.style.display = 'none';
    }

    function updateDisplay() {
        petNameEl.textContent = tamagotchi.name;
        petImageEl.textContent = getPetEmoji();
        petMoodEl.textContent = getPetMoodEmoji();
        petAccessoryEl.textContent = tamagotchi.accessory ? tamagotchi.accessory.emoji : '';

        statusHungerEl.textContent = `Fome: ${tamagotchi.hunger}%`;
        statusHappinessEl.textContent = `Felicidade: ${tamagotchi.happiness}%`;
        statusEnergyEl.textContent = `Energia: ${tamagotchi.energy}%`;
        statusCleanlinessEl.textContent = `Higiene: ${tamagotchi.cleanliness}%`;
        statusAgeEl.textContent = `Idade: ${tamagotchi.ageDays} dias`;
        statusHealthEl.textContent = `Saúde: ${tamagotchi.health}%`;
        statusLevelEl.textContent = `Nível: ${tamagotchi.level}`;

        statusHungerEl.classList.toggle('low', tamagotchi.hunger < LOW_STAT_THRESHOLD);
        statusHappinessEl.classList.toggle('low', tamagotchi.happiness < LOW_STAT_THRESHOLD);
        statusEnergyEl.classList.toggle('low', tamagotchi.energy < LOW_STAT_THRESHOLD);
        statusCleanlinessEl.classList.toggle('low', tamagotchi.cleanliness < LOW_STAT_THRESHOLD);
        statusHealthEl.classList.toggle('low', tamagotchi.health < LOW_STAT_THRESHOLD);

        actionSleepBtn.disabled = tamagotchi.isSleeping;
        actionFeedBtn.disabled = !tamagotchi.isAlive || tamagotchi.isSleeping;
        actionPlayBtn.disabled = !tamagotchi.isAlive || tamagotchi.isSleeping;
        actionCleanBtn.disabled = !tamagotchi.isAlive || tamagotchi.isSleeping;
        actionWalkBtn.disabled = !tamagotchi.isAlive || tamagotchi.isSleeping;
        actionMedicateBtn.disabled = !tamagotchi.isAlive || tamagotchi.isSleeping || !tamagotchi.isSick;
        actionPetBtn.disabled = !tamagotchi.isAlive || tamagotchi.isSleeping;
        actionTrainBtn.disabled = !tamagotchi.isAlive || tamagotchi.isSleeping;
        actionTrickBtn.disabled = !tamagotchi.isAlive || tamagotchi.isSleeping;

        // Atualizar conquistas
        achievementListEl.innerHTML = tamagotchi.achievements.map(id => {
            const ach = ACHIEVEMENTS.find(a => a.id === id);
            return ach ? `<div class="achievement-item"><span class="achievement-icon">${ach.icon}</span>${ach.description}</div>` : '';
        }).join('');

        petImageEl.style.transform = `rotate(${rotation}deg)`;
    }

    function getPetEmoji() {
        if (!tamagotchi.isAlive) return '👻';
        if (tamagotchi.isSleeping) return '😴';
        for (const stage of PET_STAGES) {
            if (tamagotchi.ageDays >= stage.minAge && tamagotchi.ageDays < stage.maxAge) {
                return stage.emoji;
            }
        }
        return PET_STAGES[0].emoji;
    }

    function getPetMoodEmoji() {
        if (!tamagotchi.isAlive) return '💀';
        if (tamagotchi.isSleeping) return '💤';
        if (tamagotchi.isSick) return '🤢';

        const avgHappiness = (tamagotchi.hunger + tamagotchi.happiness + tamagotchi.energy + tamagotchi.cleanliness) / 4;

        if (avgHappiness > 80) return '🤩';
        if (avgHappiness > 60) return '😊';
        if (avgHappiness > 40) return '😐';
        if (avgHappiness > 20) return '😟';
        return '😭';
    }

    function clampStat(stat) {
        return Math.max(MIN_STAT, Math.min(MAX_STAT, stat));
    }

    function checkAchievements() {
        if (tamagotchi.ageDays >= 1 && !tamagotchi.achievements.includes('firstDay')) {
            tamagotchi.achievements.push('firstDay');
            showMessage('Conquista desbloqueada: Primeiro Dia!');
        }
        if (tamagotchi.name === 'Jovem' && !tamagotchi.achievements.includes('youngPet')) {
            tamagotchi.achievements.push('youngPet');
            showMessage('Conquista desbloqueada: Pet Jovem!');
        }
        if (tamagotchi.level >= 5 && !tamagotchi.achievements.includes('level5')) {
            tamagotchi.achievements.push('level5');
            showMessage('Conquista desbloqueada: Nível 5!');
        }
        if (tamagotchi.happiness >= MAX_STAT && !tamagotchi.achievements.includes('happyPet')) {
            tamagotchi.achievements.push('happyPet');
            showMessage('Conquista desbloqueada: Super Feliz!');
        }
    }

    function performAction(actionType) {
        if (!tamagotchi.isAlive) {
            showMessage('Seu Tamagotchi não está mais vivo.');
            return;
        }
        if (tamagotchi.isSleeping) {
            showMessage('Seu Tamagotchi está dormindo.');
            return;
        }

        switch (actionType) {
            case 'feed':
                if (tamagotchi.hunger === MAX_STAT) {
                    showMessage('Seu Tamagotchi não está com fome.');
                    return;
                }
                tamagotchi.hunger = clampStat(tamagotchi.hunger + 20);
                tamagotchi.happiness = clampStat(tamagotchi.happiness + 5);
                tamagotchi.xp += 10;
                showMessage('Você alimentou seu Tamagotchi! Ele adorou a ração!');
                break;
            case 'play':
                if (tamagotchi.happiness === MAX_STAT) {
                    showMessage('Seu Tamagotchi já está muito feliz.');
                    return;
                }
                tamagotchi.happiness = clampStat(tamagotchi.happiness + 25);
                tamagotchi.energy = clampStat(tamagotchi.energy - 10);
                tamagotchi.xp += 15;
                showMessage('Você brincou com seu Tamagotchi! Ele está abanando o rabo!');
                break;
            case 'sleep':
                if (tamagotchi.energy === MAX_STAT) {
                    showMessage('Seu Tamagotchi não está com sono.');
                    return;
                }
                tamagotchi.isSleeping = true;
                petImageEl.classList.add('sleeping');
                showMessage('Seu Tamagotchi foi dormir. Zzz...');
                break;
            case 'clean':
                if (tamagotchi.cleanliness === MAX_STAT) {
                    showMessage('Seu Tamagotchi já está limpo.');
                    return;
                }
                tamagotchi.cleanliness = MAX_STAT;
                tamagotchi.happiness = clampStat(tamagotchi.happiness + 10);
                tamagotchi.xp += 10;
                showMessage('Você deu um banho no seu Tamagotchi! Ele está brilhando!');
                break;
            case 'walk':
                if (tamagotchi.energy <= 20) {
                    showMessage('Seu Tamagotchi está muito cansado para passear.');
                    return;
                }
                tamagotchi.happiness = clampStat(tamagotchi.happiness + 15);
                tamagotchi.energy = clampStat(tamagotchi.energy - 15);
                tamagotchi.health = clampStat(tamagotchi.health + 5);
                tamagotchi.xp += 15;
                showMessage('Você levou seu Tamagotchi para passear! Ele adorou explorar!');
                break;
            case 'medicate':
                if (!tamagotchi.isSick) {
                    showMessage('Seu Tamagotchi não está doente.');
                    return;
                }
                tamagotchi.health = clampStat(tamagotchi.health + 30);
                tamagotchi.isSick = false;
                tamagotchi.xp += 10;
                showMessage('Você medicou seu Tamagotchi! Ele está se sentindo melhor!');
                break;
            case 'pet':
                if (tamagotchi.happiness >= MAX_STAT - 10) {
                    showMessage('Seu Tamagotchi já está muito contente com carinho.');
                    return;
                }
                tamagotchi.happiness = clampStat(tamagotchi.happiness + 10);
                tamagotchi.xp += 5;
                showMessage('Você acariciou seu Tamagotchi! Ele está ronronando de felicidade!');
                break;
            case 'train':
                if (tamagotchi.energy <= 10) {
                    showMessage('Seu Tamagotchi está muito cansado para treinar.');
                    return;
                }
                tamagotchi.health = clampStat(tamagotchi.health + 5);
                tamagotchi.happiness = clampStat(tamagotchi.happiness + 5);
                tamagotchi.energy = clampStat(tamagotchi.energy - 5);
                tamagotchi.xp += 20;
                showMessage('Você treinou seu Tamagotchi! Ele aprendeu um truque novo e está dançando!');
                petImageEl.classList.add('dancing');
                setTimeout(() => petImageEl.classList.remove('dancing'), 3000);
                break;
            case 'trick':
                if (tamagotchi.energy <= 5) {
                    showMessage('Seu Tamagotchi está muito cansado para fazer truques.');
                    return;
                }
                tamagotchi.happiness = clampStat(tamagotchi.happiness + 8);
                tamagotchi.energy = clampStat(tamagotchi.energy - 5);
                tamagotchi.xp += 10;
                const randomTrick = Math.random() < 0.5 ? 'dance' : 'sit';
                if (randomTrick === 'dance') {
                    showMessage('Seu Tamagotchi fez o truque de dança! Que gracinha!');
                    petImageEl.classList.add('dancing');
                    setTimeout(() => petImageEl.classList.remove('dancing'), 3000);
                } else {
                    showMessage('Seu Tamagotchi fez o truque de sentar! Bom garoto!');
                    petImageEl.classList.add('sitting');
                    setTimeout(() => petImageEl.classList.remove('sitting'), 2000);
                }
                break;
        }

        // Verificar nível
        if (tamagotchi.xp >= tamagotchi.xpToNextLevel) {
            tamagotchi.level++;
            tamagotchi.xp = 0;
            tamagotchi.xpToNextLevel *= 1.5;
            showMessage(`Seu Tamagotchi subiu para o nível ${tamagotchi.level}!`);
        }

        checkAchievements();
        updateDisplay();
        saveGame();
    }

    function shareProgress() {
        const accessoryText = tamagotchi.accessory ? ` com ${tamagotchi.accessory.name}` : '';
        const message = `Meu Tamagotchi ${tamagotchi.name} está no nível ${tamagotchi.level}${accessoryText}! 🐶 Cuide do seu em tamagotchi.com!`;
        navigator.clipboard.writeText(message).then(() => {
            showMessage('Progresso copiado para a área de transferência!');
        }).catch(() => {
            showMessage('Erro ao copiar progresso. Tente novamente!');
        });
    }

    function gameLoop() {
        if (!tamagotchi.isAlive) {
            clearInterval(gameIntervalId);
            gameIntervalId = null;
            return;
        }

        ageCounter++;
        if (ageCounter >= AGE_INTERVAL_SECONDS) {
            tamagotchi.ageDays++;
            ageCounter = 0;
            const currentStage = PET_STAGES.find(stage => tamagotchi.ageDays >= stage.minAge && tamagotchi.ageDays < stage.maxAge);
            if (currentStage && tamagotchi.name !== currentStage.name) {
                tamagotchi.name = currentStage.name;
                showMessage(`Seu Tamagotchi evoluiu para a fase ${currentStage.name}!`);
            }
        }

        if (!tamagotchi.isSleeping) {
            tamagotchi.hunger = clampStat(tamagotchi.hunger - 1);
            tamagotchi.happiness = clampStat(tamagotchi.happiness - 0.5);
            tamagotchi.energy = clampStat(tamagotchi.energy - 0.5);
            tamagotchi.cleanliness = clampStat(tamagotchi.cleanliness - 0.25);
        } else {
            tamagotchi.energy = clampStat(tamagotchi.energy + 5);
            tamagotchi.happiness = clampStat(tamagotchi.happiness + 2);
            tamagotchi.health = clampStat(tamagotchi.health + 1);

            if (tamagotchi.energy >= MAX_STAT) {
                tamagotchi.isSleeping = false;
                petImageEl.classList.remove('sleeping');
                showMessage('Seu Tamagotchi acordou! Ele está cheio de energia!');
            }
        }

        let healthPenalty = 0;
        if (tamagotchi.hunger < LOW_STAT_THRESHOLD) healthPenalty += 5;
        if (tamagotchi.happiness < LOW_STAT_THRESHOLD) healthPenalty += 3;
        if (tamagotchi.energy < LOW_STAT_THRESHOLD) healthPenalty += 2;
        if (tamagotchi.cleanliness < LOW_STAT_THRESHOLD) healthPenalty += 4;

        tamagotchi.health = clampStat(tamagotchi.health - healthPenalty);

        if (!tamagotchi.isSick && tamagotchi.health < LOW_STAT_THRESHOLD && Math.random() < 0.05) {
            tamagotchi.isSick = true;
            showMessage('Seu Tamagotchi ficou doente! Use o medicamento para curá-lo.');
        } else if (tamagotchi.isSick && tamagotchi.health >= LOW_STAT_THRESHOLD + 20) {
            tamagotchi.isSick = false;
            showMessage('Seu Tamagotchi se recuperou da doença!');
        }

        if (tamagotchi.health <= MIN_STAT) {
            tamagotchi.isAlive = false;
            showMessage('Seu Tamagotchi faleceu... 😢');
            clearInterval(gameIntervalId);
            gameIntervalId = null;
            updateDisplay();
            saveGame();
            return;
        }

        checkAchievements();
        updateDisplay();
        saveGame();
    }

    function saveGame() {
        localStorage.setItem('tamagotchiSave', JSON.stringify(tamagotchi));
    }

    function loadGame() {
        const savedState = localStorage.getItem('tamagotchiSave');
        if (savedState) {
            const loadedTamagotchi = JSON.parse(savedState);
            Object.assign(tamagotchi, loadedTamagotchi);
            tamagotchi.lastUpdateTime = Date.now();
            if (tamagotchi.isSleeping) {
                petImageEl.classList.add('sleeping');
            } else {
                petImageEl.classList.remove('sleeping');
            }
            showMessage('Jogo carregado com sucesso!');
            updateDisplay();
            startGameLoop();
        } else {
            showMessage('Nenhum jogo salvo encontrado.');
        }
    }

    function resetGame() {
        if (confirm('Tem certeza que deseja reiniciar o jogo? Todo o progresso será perdido!')) {
            clearInterval(gameIntervalId);
            gameIntervalId = null;
            tamagotchi = {
                name: 'Filhote',
                hunger: MAX_STAT,
                happiness: MAX_STAT,
                energy: MAX_STAT,
                cleanliness: MAX_STAT,
                health: MAX_STAT,
                ageDays: 0,
                level: 1,
                xp: 0,
                xpToNextLevel: 100,
                accessory: null,
                achievements: [],
                lastUpdateTime: Date.now(),
                isSleeping: false,
                isSick: false,
                isAlive: true
            };
            ageCounter = 0;
            rotation = 0;
            localStorage.removeItem('tamagotchiSave');
            petImageEl.classList.remove('sleeping', 'dancing', 'sitting');
            showMessage('Jogo reiniciado! Seu novo Tamagotchi filhote está pronto!');
            updateDisplay();
            startGameLoop();
        }
    }

    function startGameLoop() {
        if (gameIntervalId) {
            clearInterval(gameIntervalId);
        }
        gameIntervalId = setInterval(gameLoop, GAME_INTERVAL_MS);
    }

    let isDragging = false;
    let startX = 0;

    petImageEl.addEventListener('mousedown', (e) => {
        if (!tamagotchi.isAlive || tamagotchi.isSleeping) return;
        isDragging = true;
        startX = e.clientX;
        document.body.style.cursor = 'grabbing';
    });

    document.addEventListener('mousemove', (e) => {
        if (isDragging) {
            const deltaX = e.clientX - startX;
            rotation += deltaX / 2;
            rotation = rotation % 360;
            startX = e.clientX;
            updateDisplay();
        }
    });

    document.addEventListener('mouseup', () => {
        isDragging = false;
        document.body.style.cursor = 'default';
    });

    actionFeedBtn.addEventListener('click', () => performAction('feed'));
    actionPlayBtn.addEventListener('click', () => performAction('play'));
    actionSleepBtn.addEventListener('click', () => performAction('sleep'));
    actionCleanBtn.addEventListener('click', () => performAction('clean'));
    actionWalkBtn.addEventListener('click', () => performAction('walk'));
    actionMedicateBtn.addEventListener('click', () => performAction('medicate'));
    actionPetBtn.addEventListener('click', () => performAction('pet'));
    actionTrainBtn.addEventListener('click', () => performAction('train'));
    actionTrickBtn.addEventListener('click', () => performAction('trick'));

    saveGameBtn.addEventListener('click', saveGame);
    loadGameBtn.addEventListener('click', loadGame);
    resetGameBtn.addEventListener('click', resetGame);
    shareProgressBtn.addEventListener('click', shareProgress);

    closeMessageBtn.addEventListener('click', hideMessage);
    messageBox.addEventListener('click', (e) => {
        if (e.target === messageBox) {
            hideMessage();
        }
    });

    loadGame();
    if (!gameIntervalId) {
        updateDisplay();
        startGameLoop();
    }
});