
import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const BirthdayMessage = () => {
  const [showCard, setShowCard] = useState(false);
  const [cardOpened, setCardOpened] = useState(false);
  const [showConfetti, setShowConfetti] = useState(true);
  const [pageVisible, setPageVisible] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Start playing background music
    if (audioRef.current) {
      audioRef.current.volume = 0.3;
      audioRef.current.play().catch(console.error);
    }

    // Smooth entrance animation
    const pageTimer = setTimeout(() => {
      setPageVisible(true);
    }, 100);

    // Show card after smooth entrance
    const cardTimer = setTimeout(() => {
      setShowCard(true);
    }, 800);

    return () => {
      clearTimeout(pageTimer);
      clearTimeout(cardTimer);
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const handleCardClick = () => {
    setCardOpened(true);
  };

  const goBack = () => {
    navigate("/");
  };

  return (
    <div className={`min-h-screen bg-background relative overflow-hidden flex items-center justify-center transition-all duration-1000 ${pageVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
      {/* Background glow */}
      <div className="background-glow" />
      
      {/* Enhanced Confetti */}
      {showConfetti && (
        <div className="confetti-container">
          {[...Array(80)].map((_, i) => {
            const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3', '#54a0ff'];
            const shapes = ['square', 'circle', 'triangle'];
            const randomColor = colors[Math.floor(Math.random() * colors.length)];
            const randomShape = shapes[Math.floor(Math.random() * shapes.length)];
            
            return (
              <div
                key={i}
                className={`confetti-piece confetti-${randomShape}`}
                style={{
                  left: `${Math.random() * 100}%`,
                  backgroundColor: randomColor,
                  animationDelay: `${Math.random() * 4}s`,
                  animationDuration: `${4 + Math.random() * 3}s`,
                  transform: `rotate(${Math.random() * 360}deg)`
                }}
              />
            );
          })}
        </div>
      )}

      {/* Birthday Card */}
      {showCard && (
        <div className="flex items-center gap-8">
          <div className="birthday-card-container">
            <div 
              className={`birthday-card ${cardOpened ? 'opened' : ''}`}
              onClick={!cardOpened ? handleCardClick : undefined}
            >
              <div className="card-front">
                {!cardOpened ? (
                  <>
                    <h2 className="card-title font-dancing">🎂</h2>
                    <p className="card-subtitle font-dancing">Click to open your letter!</p>
                  </>
                ) : (
                  <div className="card-letter">
                    <p className="letter-text font-dancing">
                      Happy 21st birthday, Wein!
                    </p>
                    <p className="letter-text font-dancing">
                      You've done so well for your 20th, I've seen you went above and beyond situations, you've grown into a good man and I hope you will continue to do so. I'm so proud of what you've grown to, I can only hope for happy days ahead of your 21st! You deserve all the love and happiness in this world. I hope you'll enjoy your day, my baby. I love you always.
                    </p>
                    <p className="letter-signature font-dancing">
                      With lots of love, Kyla ❤︎
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Photo Strip - Outside the card */}
          {cardOpened && (
            <div className="photo-strip">
              <div className="photo-strip-header">
                <div className="strip-holes">
                  <div className="hole"></div>
                  <div className="hole"></div>
                  <div className="hole"></div>
                </div>
              </div>
              <div className="photo-frame">
                <img src="/1.jpg" alt="Wein with flowers" />
              </div>
              <div className="photo-frame">
                <img src="/2.jpg" alt="Wein outdoors" />
              </div>
              <div className="photo-frame">
                <img src="/3.jpg" alt="Wein at night" />
              </div>
              <div className="photo-frame">
                <img src="/4.jpg" alt="Wein in mall" />
              </div>
              <div className="photo-strip-footer">
                <div className="strip-holes">
                  <div className="hole"></div>
                  <div className="hole"></div>
                  <div className="hole"></div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* Back to candle button */}
      {cardOpened && (
        <button 
          onClick={goBack}
          className="absolute top-8 left-8 w-12 h-12 bg-primary/20 backdrop-blur-sm border border-primary/30 rounded-full text-primary text-2xl hover:bg-primary/30 transition-all duration-300 hover:scale-105 flex items-center justify-center"
        >
          🕯️
        </button>
      )}
      
      {/* Background Music */}
      <audio ref={audioRef} loop>
        <source src="/birthday-song.mp3" type="audio/mpeg" />
        {/* Fallback for browsers that don't support MP3 */}
        <source src="/birthday-song.ogg" type="audio/ogg" />
      </audio>
    </div>
  );
};

export default BirthdayMessage;
