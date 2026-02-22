import { useState } from "react";
import clownImage from "./assets/images/jumpscare.webp"; 
import oImage from "./assets/images/larry.jpg";
import scaryBackground from "./assets/images/Scary.png"; 

type Player = "CLOWN" | "LARRY" | null;

const WINNING_LINES: number[][] = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

// 1. Create the audio and set loop to true
const scareAudio = new Audio("/soundscare.mp3");
scareAudio.loop = true; 

function App() {
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [board, setBoard] = useState<Player[]>(Array(9).fill(null));
  const [isClownTurn, setIsClownTurn] = useState<boolean>(true);
  const [showScare, setShowScare] = useState<boolean>(false);

  const winner = calculateWinner(board);
  const isDraw = !winner && board.every((square) => square !== null);

  const startRitual = () => {
    scareAudio.play().then(() => {
      scareAudio.pause();
      scareAudio.currentTime = 0;
      setHasStarted(true);
    }).catch(() => setHasStarted(true));
  };

  const handleClick = (index: number): void => {
    if (winner || board[index] || showScare) return;

    const newBoard = [...board];
    newBoard[index] = isClownTurn ? "CLOWN" : "LARRY";
    setBoard(newBoard);
    setIsClownTurn(!isClownTurn);

    const nextWinner = calculateWinner(newBoard);
    if (nextWinner || (!nextWinner && newBoard.every(s => s !== null))) {
      scareAudio.volume = 1.0;
      scareAudio.play();
      setShowScare(true);
    }
  };

  const resetToMenu = () => {
    // 2. Stop the audio when returning to menu
    scareAudio.pause();
    scareAudio.currentTime = 0;
    
    setBoard(Array(9).fill(null));
    setIsClownTurn(true);
    setShowScare(false);
    setHasStarted(false);
  };

  if (!hasStarted) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-red-700">
        <h1 className="text-7xl font-black mb-10 animate-pulse tracking-tighter text-center">THE CIRCUS</h1>
        <button 
          onClick={startRitual} 
          className="px-12 py-5 border-4 border-red-800 hover:bg-red-900 hover:text-white transition-all font-black text-3xl tracking-widest uppercase"
        >
          ENTER
        </button>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-black flex flex-col items-center justify-center text-gray-200 relative overflow-hidden ${showScare ? 'animate-shake' : ''}`}>
      
      {/* FULLSCREEN JUMPSCARE OVERLAY */}
      {showScare && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${scaryBackground})` }}
        >
          {/* Subtle X Button - Top Right */}
          <button 
            onClick={resetToMenu}
            className="absolute top-6 right-8 z-[70] text-white/10 hover:text-white/40 text-4xl font-light transition-opacity duration-500"
          >
            ✕
          </button>

          <div className="absolute inset-0 bg-red-950/30 mix-blend-color-burn animate-flash pointer-events-none" />
        </div>
      )}

      <h1 className="text-5xl font-black text-red-600 mb-8 drop-shadow-[0_0_15px_rgba(255,0,0,0.7)] uppercase tracking-tighter text-center">
        ☠ Tic Tac Terror ☠
      </h1>

      <div className="grid grid-cols-3 gap-3">
        {board.map((value, index) => (
          <button
            key={index}
            onClick={() => handleClick(index)}
            className="w-24 h-24 sm:w-28 sm:h-28 bg-zinc-950 border-2 border-red-900 flex items-center justify-center overflow-hidden hover:bg-zinc-900 transition-colors"
          >
            {value === "CLOWN" && <img src={clownImage} className="w-full h-full object-cover" alt="clown"/>}
            {value === "LARRY" && <img src={oImage} className="w-full h-full object-cover" alt="larry" />}
          </button>
        ))}
      </div>

      <button onClick={resetToMenu} className="mt-12 text-zinc-800 hover:text-red-900 text-xs tracking-[1em] uppercase transition-colors font-bold">
        Release Soul
      </button>

      <style>{`
        @keyframes shake {
          0% { transform: translate(2px, 2px) rotate(0deg); }
          25% { transform: translate(-2px, -3px) rotate(-1deg); }
          50% { transform: translate(-4px, 0px) rotate(2deg); }
          75% { transform: translate(4px, 3px) rotate(-1deg); }
          100% { transform: translate(2px, -2px) rotate(0deg); }
        }
        @keyframes flash {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.7; }
        }
        .animate-shake {
          animation: shake 0.1s infinite;
        }
        .animate-flash {
          animation: flash 0.05s infinite;
        }
      `}</style>
    </div>
  );
}

function calculateWinner(board: Player[]): Player {
  for (const [a, b, c] of WINNING_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  }
  return null;
}

export default App;