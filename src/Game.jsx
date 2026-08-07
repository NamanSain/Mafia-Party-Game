import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import '../style.css'; // Import the stylesheet here so Vite bundles it

const FORMAT_MAPPINGS = {
  werewolf: {
    themeName: 'Werewolf',
    themeImage: '/images/Werewolf.webp',
    villagerName: 'Villager',
    villagerImages: [
      '/images/Villager1.webp',
      '/images/Villager2.webp',
      '/images/Village3.webp',
      '/images/Village4.webp',
      '/images/Villager5.webp'
    ],
    themeDesc: 'During the Night phase, all Werewolves wake up together, silently agree on a target, and eliminate one player.',
    villagerDesc: 'The standard townspeople. They have no special abilities.',
    roles: [
      { id: 'Seer', name: 'Seer', image: '/images/Seer1.webp', desc: 'Once per Night, the Seer wakes up and points to one player. The Moderator silently confirms whether that player is a Werewolf or a Villager.' },
      { id: 'Witch', name: 'Witch', image: '/images/Witch1.webp', desc: 'The Witch has two single-use potions: a Healing Potion and a Poison Potion. Can save a victim or poison a player.' },
      { id: 'Hunter', name: 'Hunter', image: '/images/Hunter1.webp', desc: 'Upon dying, the Hunter immediately reveals their card and gets to fire a single shot, taking one other player out of the game with them.' },
      { id: 'LittleGirl', name: 'Little Girl', image: '/images/Little_Girl1.webp', desc: 'Allowed to secretly peek during the Night. If caught by Werewolves, she is killed instantly.' },
      { id: 'Doctor', name: 'Doctor', image: '/images/Doctor.webp', desc: 'Once per Night, chooses one player to protect from the Werewolves.' },
    ]
  },
  mafia: {
    themeName: 'Mafia',
    themeImage: '/images/Mafia_format_images/Mafia.webp',
    villagerName: 'Citizen',
    villagerImages: [
      '/images/Mafia_format_images/Citizen.webp'
    ],
    themeDesc: 'During the Night phase, all Mafia members wake up together, silently agree on a target, and eliminate one player.',
    villagerDesc: 'Standard townspeople. No active night ability, but can vote and deduce during the day.',
    roles: [
      { id: 'Seer', name: 'Detective', image: '/images/Mafia_format_images/Detective.webp', desc: 'Once per Night, the Detective wakes up and points to one player. The Moderator silently confirms whether that player is aligned with the Mafia or the Town.' },
      { id: 'Hunter', name: 'Sheriff', image: '/images/Mafia_format_images/Sheriff.webp', desc: 'Upon dying, the Sheriff immediately reveals their card and gets to take one other player out of the game with them in a final shot.' },
      { id: 'LittleGirl', name: 'The Walker', image: '/images/Mafia_format_images/The_Walker.webp', desc: 'Allowed to secretly peek during the Night phase to gather information. If caught spying by the Mafia, killed instantly.' },
      { id: 'Doctor', name: 'Doctor', image: '/images/Mafia_format_images/Doctor.webp', desc: 'Once per Night, chooses one player to protect from being eliminated by the Mafia.' },
    ]
  }
};

function Game() {
  const [screen, setScreen] = useState('setup'); // setup, reveal, timer
  const [format, setFormat] = useState('werewolf'); // werewolf, mafia
  
  // Setup State
  const [numPlayers, setNumPlayers] = useState(5);
  const [numWerewolves, setNumWerewolves] = useState(1);
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [showInfo, setShowInfo] = useState(false);

  // Game State
  const [assignedRoles, setAssignedRoles] = useState([]);
  
  // Reveal State
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showNextBtn, setShowNextBtn] = useState(false);
  
  // Timer State
  const [timeLeft, setTimeLeft] = useState(180);
  const [timerActive, setTimerActive] = useState(false);
  
  const timerRef = useRef(null);

  useEffect(() => {
    if (timerActive && timeLeft > 0) {
      timerRef.current = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft === 0) {
      setTimerActive(false);
    }
    return () => clearTimeout(timerRef.current);
  }, [timerActive, timeLeft]);

  const toggleRole = (roleId) => {
    setSelectedRoles(prev => 
      prev.includes(roleId) ? prev.filter(r => r !== roleId) : [...prev, roleId]
    );
  };

  const startGame = () => {
    // Generate roles array
    const currentFormatData = FORMAT_MAPPINGS[format];
    let pool = [];
    for(let i=0; i<numWerewolves; i++) pool.push({ name: currentFormatData.themeName, image: currentFormatData.themeImage });
    selectedRoles.forEach(roleId => {
      const r = currentFormatData.roles.find(x => x.id === roleId);
      if (r) {
        pool.push({ name: r.name, image: r.image });
      }
    });
    
    // Fill rest with Villagers
    const villagersNeeded = numPlayers - pool.length;
    for(let i=0; i<villagersNeeded; i++) {
      const villagerImgs = currentFormatData.villagerImages;
      const randomVillagerImg = villagerImgs[Math.floor(Math.random() * villagerImgs.length)];
      pool.push({ name: currentFormatData.villagerName, image: randomVillagerImg });
    }
    
    // Shuffle
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    
    setAssignedRoles(pool);
    setCurrentPlayerIndex(0);
    setIsFlipped(false);
    setShowNextBtn(false);
    setScreen('reveal');
  };

  const handleFlip = () => {
    if(!isFlipped) {
      setIsFlipped(true);
      setTimeout(() => {
        setShowNextBtn(true);
      }, 2000);
    }
  };

  const nextPlayer = () => {
    if (currentPlayerIndex + 1 < assignedRoles.length) {
      setIsFlipped(false);
      setShowNextBtn(false);
      // Wait for flip back animation before changing role content
      setTimeout(() => {
        setCurrentPlayerIndex(prev => prev + 1);
      }, 300);
    } else {
      setScreen('timer');
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // ----------------------------------------------------
  // Render Setup Screen
  // ----------------------------------------------------
  if (screen === 'setup') {
    const maxSpecial = numPlayers - numWerewolves;
    const canStart = selectedRoles.length <= maxSpecial;
    
    return (
      <div className="app-container bg-homepage">
        <img src="/images/mafia-logo-homepage.png" alt="Mafia Logo" className="homepage-logo animate-fade-in" />
        <h1 className="title animate-fade-in">Mafia / Werewolf</h1>
        
        <div className="format-toggle animate-fade-in">
          <button className={`tab ${format === 'werewolf' ? 'active' : ''}`} onClick={() => setFormat('werewolf')}>Werewolf Format</button>
          <button className={`tab ${format === 'mafia' ? 'active' : ''}`} onClick={() => setFormat('mafia')}>Mafia Format</button>
        </div>
        
        <div className="setup-screen glass-panel animate-fade-in">
          <div className="control-group">
            <h2>Total Players</h2>
            <div className="counter">
              <button className="btn-icon" onClick={() => setNumPlayers(Math.max(5, numPlayers - 1))}>-</button>
              <div className="count-display">{numPlayers}</div>
              <button className="btn-icon" onClick={() => setNumPlayers(Math.min(15, numPlayers + 1))}>+</button>
            </div>
          </div>
          
          <div className="control-group">
            <h2>{format === 'werewolf' ? 'Werewolves' : 'Mafia'}</h2>
            <div className="counter">
              <button className="btn-icon" onClick={() => setNumWerewolves(Math.max(1, numWerewolves - 1))}>-</button>
              <div className="count-display">{numWerewolves}</div>
              <button className="btn-icon" onClick={() => setNumWerewolves(Math.min(numPlayers - 2, numWerewolves + 1))}>+</button>
            </div>
          </div>
          
          <div className="roles-section">
            <div className="roles-header">
              <h2>Special Roles</h2>
              <button className="info-btn" onClick={() => setShowInfo(true)}>i</button>
            </div>
            
            <div className="roles-grid">
              {FORMAT_MAPPINGS[format].roles.map(role => (
                <div 
                  key={role.id} 
                  className={`role-card ${selectedRoles.includes(role.id) ? 'selected' : ''}`}
                  onClick={() => toggleRole(role.id)}
                >
                  {role.name}
                </div>
              ))}
            </div>
          </div>
          
          <button 
            className="btn-primary" 
            onClick={startGame}
            disabled={!canStart}
          >
            {canStart ? 'Start Game' : 'Too Many Roles!'}
          </button>
        </div>

        {/* Info Modal */}
        {showInfo && (
          <div className="modal-overlay animate-fade-in" onClick={() => setShowInfo(false)}>
            <div className="modal-content glass-panel" onClick={e => e.stopPropagation()}>
              <button className="close-btn" onClick={() => setShowInfo(false)}>×</button>
              <h2 style={{marginBottom: '1.5rem', color: 'var(--primary)'}}>Role Descriptions</h2>
              {FORMAT_MAPPINGS[format].roles.map(r => (
                <div key={r.id} className="role-desc">
                  <h3>{r.name}</h3>
                  <p>{r.desc}</p>
                </div>
              ))}
              <div className="role-desc">
                <h3>{FORMAT_MAPPINGS[format].themeName}</h3>
                <p>{FORMAT_MAPPINGS[format].themeDesc}</p>
              </div>
              <div className="role-desc">
                <h3>{FORMAT_MAPPINGS[format].villagerName}</h3>
                <p>{FORMAT_MAPPINGS[format].villagerDesc}</p>
              </div>
            </div>
          </div>
        )}
        
        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <Link to="/feedback" style={{ color: 'var(--text)', textDecoration: 'underline', fontSize: '0.9rem' }}>
            New suggestions/feedback?
          </Link>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // Render Reveal Screen
  // ----------------------------------------------------
  if (screen === 'reveal') {
    const currentRole = assignedRoles[currentPlayerIndex];
    return (
      <div className={`app-container ${format === 'werewolf' ? 'bg-werewolf' : 'bg-mafia'}`}>
        <div className="reveal-screen animate-fade-in">
          <h1 className="player-title">Player {currentPlayerIndex + 1}</h1>
          
          <div className={`flip-card ${isFlipped ? 'flipped' : ''}`} onDoubleClick={handleFlip}>
            <div className="flip-card-inner">
              <div className="flip-card-front">
                <p>Double Click</p>
                <p>to Reveal</p>
              </div>
              <div className="flip-card-back">
                <img src={currentRole.image} alt={`Mafia Game Online Character - ${currentRole.name} Gameplay Preview`} className={`role-image ${format === 'mafia' ? 'mafia-image' : ''}`} />
                <div className="role-name-overlay">{currentRole.name}</div>
              </div>
            </div>
          </div>
          
          {showNextBtn && (
            <button className="btn-primary animate-fade-in" onClick={nextPlayer} style={{width: '200px'}}>
              {currentPlayerIndex + 1 === assignedRoles.length ? 'Start Timer' : 'Next Player'}
            </button>
          )}
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // Render Timer Screen
  // ----------------------------------------------------
  if (screen === 'timer') {
    return (
      <div className={`app-container ${format === 'werewolf' ? 'bg-werewolf' : 'bg-mafia'}`}>
        <h1 className="title">Morning Discussion</h1>
        <div className="timer-screen animate-fade-in">
          
          {timeLeft === 0 && (
            <div className="vote-alert animate-pulse-alert">
              VOTE NOW!
            </div>
          )}
          
          <div className={`timer-circle ${timeLeft === 0 ? 'finished' : ''}`}>
            {formatTime(timeLeft)}
          </div>
          
          <div className="timer-controls">
            {!timerActive && timeLeft > 0 && (
              <button className="btn-primary" onClick={() => setTimerActive(true)}>
                Start Timer
              </button>
            )}
            {timerActive && (
              <button className="btn-primary" onClick={() => setTimerActive(false)}>
                Pause Timer
              </button>
            )}
            <button className="btn-secondary" onClick={() => {
              setTimerActive(false);
              setTimeLeft(180);
            }}>
              Reset
            </button>
            <button className="btn-secondary" style={{borderColor: 'var(--secondary)', color: 'var(--secondary)'}} onClick={() => {
              setTimerActive(false);
              setTimeLeft(180);
              setScreen('setup');
            }}>
              End Game
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export default Game;
