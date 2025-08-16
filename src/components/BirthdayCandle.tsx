import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

export const BirthdayCandle = () => {
  const [isBlownOut, setIsBlownOut] = useState(false);
  const [showSmoke, setShowSmoke] = useState(false);
  const [windStrength, setWindStrength] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const candleRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  
  // Mic detection helpers
  const baselineRef = useRef(0); // ambient noise baseline
  const calibratingRef = useRef(true); // skip detection while calibrating
  const aboveCountRef = useRef(0); // consecutive high-volume frames

  // Wind interaction using microphone
  useEffect(() => {
    let audioContext: AudioContext;
    let analyser: AnalyserNode;
    let microphone: MediaStreamAudioSourceNode;
    let dataArray: Uint8Array;
    let animationId: number;

    const startListening = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioContext = new AudioContext();
        analyser = audioContext.createAnalyser();
        microphone = audioContext.createMediaStreamSource(stream);
        
        analyser.fftSize = 256;
        const bufferLength = analyser.frequencyBinCount;
        dataArray = new Uint8Array(bufferLength);
        
        microphone.connect(analyser);
        setIsListening(true);
        
        // Calibrate ambient noise for ~700ms
        const calibrate = () => {
          const start = performance.now();
          let samples: number[] = [];

          const sample = () => {
            analyser.getByteFrequencyData(dataArray);
            const lowFreqData = dataArray.slice(0, 32);
            const avg = lowFreqData.reduce((s, v) => s + v, 0) / lowFreqData.length;
            const overall = dataArray.reduce((s, v) => s + v, 0) / dataArray.length;
            samples.push(Math.max(avg, overall));

            if (performance.now() - start < 700) {
              requestAnimationFrame(sample);
            } else {
              const sum = samples.reduce((s, v) => s + v, 0);
              baselineRef.current = Math.min(50, Math.max(0, sum / samples.length));
              calibratingRef.current = false;
              // console.log('Mic baseline set to', baselineRef.current);
              detectWind();
            }
          };

          sample();
        };

        const detectWind = () => {
          analyser.getByteFrequencyData(dataArray);

          const lowFreqData = dataArray.slice(0, 32);
          const average = lowFreqData.reduce((sum, value) => sum + value, 0) / lowFreqData.length;
          const overallAverage = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
          const maxVolume = Math.max(average, overallAverage);

          // Skip detection during calibration
          if (!isBlownOut && calibratingRef.current) {
            animationId = requestAnimationFrame(detectWind);
            return;
          }

          const baseline = baselineRef.current || 0;
          const detectionThreshold = Math.max(baseline + 12, 20);
          const blowThreshold = Math.max(baseline + 28, 40);

          if (maxVolume > detectionThreshold && !isBlownOut) {
            setWindStrength(maxVolume);
            if (maxVolume > blowThreshold) {
              aboveCountRef.current += 1; // count consecutive frames above blow threshold
            } else {
              aboveCountRef.current = 0;
            }

            // Require ~6 consecutive frames (~100ms) above threshold to confirm a blow
            if (aboveCountRef.current >= 6) {
              setIsBlownOut(true);
              setShowSmoke(true);
              toast("🎂 Your wish is coming true!");
              setTimeout(() => {
                navigate("/birthday-message", { state: { fromCandle: true } });
              }, 1500);
            }
          } else {
            setWindStrength(0);
            aboveCountRef.current = 0;
          }

          if (!isBlownOut) {
            animationId = requestAnimationFrame(detectWind);
          }
        };

        // Start with calibration first
        calibrate();
      } catch (error) {
        console.error("Microphone access denied:", error);
        toast("💨 Click the candle to blow it out!");
      }
    };

    startListening();

    return () => {
      if (audioContext) {
        audioContext.close();
      }
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [isBlownOut]);

  // Alternative click method to blow out candle
  const handleCandleClick = () => {
    if (!isBlownOut) {
      setIsBlownOut(true);
      setShowSmoke(true);
      toast("🎂 Your wish is coming true!");
      
      // Navigate to birthday message page with smooth transition
      setTimeout(() => {
        navigate("/birthday-message", { 
          state: { fromCandle: true }
        });
      }, 1500);
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen">
      {/* Background glow effect */}
      {!isBlownOut && <div className="background-glow" />}
      
      {/* Candle container */}
      <div 
        ref={candleRef}
        className="relative cursor-pointer transition-transform hover:scale-105"
        onClick={handleCandleClick}
      >
        {/* Flame and glow effects */}
        {!isBlownOut && (
          <>
            {/* Main glow */}
            <div className="flame-glow" />
            
            {/* Flame */}
            <div 
              className={`flame w-8 h-12 relative z-10 mx-auto mb-2 ${
                windStrength > 40 ? 'animate-pulse' : ''
              }`}
              style={{
                transform: windStrength > 20 ? `skewX(${windStrength * 0.3}deg)` : 'none'
              }}
            />
          </>
        )}
        
        {/* Smoke effect when blown out */}
        {showSmoke && (
          <>
            <div className="smoke absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-8" />
            <div className="smoke absolute -top-1 left-1/2 transform -translate-x-1/2 w-3 h-6 opacity-60" 
                 style={{ animationDelay: '0.3s' }} />
            <div className="smoke absolute -top-3 left-1/2 transform -translate-x-1/2 w-2 h-4 opacity-40" 
                 style={{ animationDelay: '0.6s' }} />
          </>
        )}
        
        {/* Wick */}
        <div className="wick w-1 h-4 mx-auto mb-1 relative z-10" />
        
        {/* Candle body */}
        <div className="candle-body w-16 h-32 mx-auto relative">
          {/* Melted wax drips */}
          <div className="melted-wax absolute -left-1 top-8 w-2 h-0" />
          <div className="melted-wax absolute -right-1 top-12 w-1 h-0" 
               style={{ animationDelay: '2s' }} />
          <div className="melted-wax absolute left-1/2 top-16 w-1 h-0 transform -translate-x-1/2" 
               style={{ animationDelay: '1s' }} />
        </div>
      </div>
      
      {/* Wish text */}
      <div className="mt-12 text-center px-4">
        <h1 className="wish-text text-3xl md:text-4xl lg:text-5xl font-dancing font-bold text-primary">
          Make a wish... and blow out the candle!
        </h1>
        
        {isListening && !isBlownOut && (
          <p className="mt-4 text-lg font-dancing text-primary/80 animate-pulse">
            Hello, Wein ❤︎ Blow into your mic or click the candle!
          </p>
        )}
        
        {!isListening && !isBlownOut && (
          <p className="mt-4 text-lg font-dancing text-primary/80">
            💨 Click the candle if microphone doesn't work
          </p>
        )}
      </div>
    </div>
  );
};