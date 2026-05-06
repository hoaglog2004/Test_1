import { useState, useEffect, useCallback } from 'react'
import './App.css'

const App = () => {
  const [pointCount, setPointCount] = useState(5);
  const [nodes, setNodes] = useState([]);
  const [nextNumber, setNextNumber] = useState(1);
  const [time, setTime] = useState(0);
  const [gameStatus, setGameStatus] = useState('idle');
  const [isAutoPlay, setIsAutoPlay] = useState(false);

  const generateNodes = useCallback(() => {
    const newNodes = Array.from({ length: pointCount }, (_, i) => ({
      id: i + 1,

      x: Math.floor(Math.random() * 90),
      y: Math.floor(Math.random() * 90),
      isClicked: false,
    }));
    setNodes(newNodes.sort((a, b) => b.id - a.id));
    setNextNumber(1);
    setTime(0);
    setGameStatus('playing');
    setIsAutoPlay(false);
  }, [pointCount]);

  const endGame = useCallback((status) => {
    setGameStatus(status);
    setIsAutoPlay(false);
  }, []);

  const handleNodeClick = useCallback((id) => {
    if (gameStatus !== 'playing') return;
    if (id !== nextNumber) return endGame('gameover');

    setNodes((prevNodes) =>
      prevNodes.map((node) =>
        node.id === id ? { ...node, isClicked: true } : node
      )
    );
    if (id === pointCount) return endGame('win');
    setNextNumber((prev) => prev + 1);
  }, [gameStatus, nextNumber, pointCount, endGame]);

  useEffect(() => {
    let timerInterval;
    if (gameStatus === 'playing') {
      timerInterval = setInterval(() => {
        setTime((prevTime) => prevTime + 1);
      }, 100);
    }
    return () => clearInterval(timerInterval);
  }, [gameStatus]);

  useEffect(() => {
    let autoPlayTimer;
    if (isAutoPlay && gameStatus === 'playing') {
      autoPlayTimer = setTimeout(() => {
        handleNodeClick(nextNumber);
      }, 500);
    }
    return () => clearTimeout(autoPlayTimer);
  }, [isAutoPlay, gameStatus, nextNumber, handleNodeClick]);

  return (
    <div className="game-container">
      <h2>LET'S PLAY</h2>
      
      <div className="controls">
        <div>
          <label>Points: </label>
          <input
            type="number"
            min="1"
            value={pointCount}
            onChange={(e) => setPointCount(Number(e.target.value))}
            disabled={gameStatus === 'playing'}
          />
        </div>
        <div>
          <label>Time: </label>
          {/* Hiển thị thời gian định dạng 0.0s */}
          <span>{(time / 10).toFixed(1)}s</span> 
        </div>
        <div>
          <button onClick={generateNodes}>
            {gameStatus === 'idle' ? 'Play' : 'Restart'}
          </button>
          <button 
            style={{ marginLeft: '10px' }}
            onClick={() => setIsAutoPlay(!isAutoPlay)}
            disabled={gameStatus !== 'playing'}
          >
            Auto Play {isAutoPlay ? 'OFF' : 'ON'}
          </button>
        </div>
      </div>

      <div className={`play-area ${gameStatus === 'gameover' ? 'gameover' : ''}`}>
        {nodes.map((node) => (
          <div
            key={node.id}
            className={`node ${node.isClicked ? 'clicked' : ''}`}
            style={{
              left: `${node.x}%`,
              top: `${node.y}%`,
              // zIndex giúp các số nhỏ luôn nằm trên các số lớn nếu chúng đè lên nhau
              zIndex: pointCount - node.id 
            }}
            onClick={() => handleNodeClick(node.id)}
          >
            {node.id}
          </div>
        ))}
      </div>

      <div className="status-message">
        {gameStatus === 'playing' && `Next: ${nextNumber}`}
        {gameStatus === 'gameover' && 'GAME OVER! You clicked the wrong number.'}
        {gameStatus === 'won' && 'ALL CLEARED!'}
      </div>
    </div>
  );
};

      
export default App
