import React, { useState, useEffect, useRef } from 'react';

// Main App component for the interactive learning clock
const App = () => {
  // Define the default time in degrees for 12:00
  const DEFAULT_HOUR_DEG = 0;
  const DEFAULT_MINUTE_DEG = 0;

  // State for storing the rotation of the hour and minute hands in degrees
  const [hourDeg, setHourDeg] = useState(DEFAULT_HOUR_DEG);
  const [minuteDeg, setMinuteDeg] = useState(DEFAULT_MINUTE_DEG);

  // State to track which hand is currently being dragged
  const [isDraggingHour, setIsDraggingHour] = useState(false);
  const [isDraggingMinute, setIsDraggingMinute] = useState(false);

  // Ref to the clock container for calculating mouse position
  const clockRef = useRef(null);

  // Array of vibrant colors for the numbers on the clock face
  const numberColors = [
    'text-red-500', 'text-amber-500', 'text-lime-500', 'text-teal-500', 'text-sky-500', 'text-fuchsia-500',
    'text-red-700', 'text-amber-700', 'text-lime-700', 'text-teal-700', 'text-sky-700', 'text-fuchsia-700'
  ];
  
  // Array of colors for the minute markers to make them more vibrant
  const minuteColors = [
    'text-red-300', 'text-amber-300', 'text-lime-300', 'text-teal-300', 'text-sky-300', 'text-fuchsia-300',
    'text-red-500', 'text-amber-500', 'text-lime-500', 'text-teal-500', 'text-sky-500', 'text-fuchsia-500'
  ];

  // Function to handle the start of a drag on a clock hand
  const handleDragStart = (e, hand) => {
    e.preventDefault();
    if (hand === 'hour') {
      setIsDraggingHour(true);
    } else if (hand === 'minute') {
      setIsDraggingMinute(true);
    }
  };

  // Function to reset the clock to the default time of 12:00
  const handleReset = () => {
    setHourDeg(DEFAULT_HOUR_DEG);
    setMinuteDeg(DEFAULT_MINUTE_DEG);
  };

  // useEffect hook to add and remove global mouse event listeners for dragging
  useEffect(() => {
    const handleDragMove = (e) => {
      // Only proceed if a hand is being dragged and the clock ref exists
      if ((isDraggingHour || isDraggingMinute) && clockRef.current) {
        // Get the clock's position and dimensions
        const rect = clockRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        // Calculate the angle of the mouse position relative to the clock's center
        const dx = e.clientX - centerX;
        const dy = e.clientY - centerY;
        let newAngle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
        if (newAngle < 0) newAngle += 360;

        // Update the state based on which hand is being dragged
        if (isDraggingMinute) {
          // Minute hand moves in 6-degree increments (360 / 60 minutes)
          const minute = Math.round(newAngle / 6);
          const newMinuteDeg = minute * 6;
          setMinuteDeg(newMinuteDeg);
          
        } else if (isDraggingHour) {
          // Hour hand moves in 30-degree increments (360 / 12 hours)
          const hour = Math.round(newAngle / 30);
          const newHourDeg = hour * 30;
          setHourDeg(newHourDeg);
        }
      }
    };

    const handleDragEnd = () => {
      // Reset dragging state when the mouse is released
      setIsDraggingHour(false);
      setIsDraggingMinute(false);
    };

    // Add event listeners when dragging starts
    if (isDraggingHour || isDraggingMinute) {
      window.addEventListener('mousemove', handleDragMove);
      window.addEventListener('mouseup', handleDragEnd);
    }

    // Clean up event listeners when the component unmounts or dragging stops
    return () => {
      window.removeEventListener('mousemove', handleDragMove);
      window.removeEventListener('mouseup', handleDragEnd);
    };
  }, [isDraggingHour, isDraggingMinute, hourDeg, minuteDeg]);

  // Function to calculate and display the current time based on hand positions
  const calculateTime = () => {
    const minute = Math.round(minuteDeg / 6) % 60;
    
    // The current hour is determined by the hour hand's position
    const effectiveHourDeg = hourDeg + (minuteDeg / 12);
    let currentHour = Math.floor(effectiveHourDeg / 30);
    if(currentHour === 0 || currentHour > 12){
      currentHour = (currentHour % 12) + 12
    }
    currentHour = (currentHour % 12) === 0 ? 12 : (currentHour % 12);
    
    // The next hour is needed for "to" phrases
    let nextHour = (currentHour % 12) + 1;
    if (nextHour === 0) nextHour = 12;

    const displayMinute = minute < 10 ? `0${minute}` : minute;
    const digitalTime = `${currentHour}:${displayMinute}`;

    let textTime = '';
    if (minute === 0) {
      textTime = `${currentHour} O'clock`;
    } else if (minute === 15) {
      textTime = `Quarter Past ${currentHour}`;
    } else if (minute === 30) {
      textTime = `Half Past ${currentHour}`;
    } else if (minute === 45) {
      textTime = `Quarter To ${nextHour}`;
    } else if (minute > 30) {
      const minutesTo = 60 - minute;
      textTime = `${minutesTo} To ${nextHour}`;
    } else {
      textTime = `${minute} Past ${currentHour}`;
    }
    return { digitalTime, textTime };
  };

  const { digitalTime, textTime } = calculateTime();

  // Render the clock and time display
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-fuchsia-50 p-4 font-sans">
      <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-8 text-center bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-blue-500">
        Learning Clock
      </h1>
      
      {/* Container for the clock */}
      <div 
        ref={clockRef} 
        className="relative w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] bg-white rounded-full border-4 border-gray-300 shadow-2xl"
      >
        {/* Render the hour numbers */}
        {[...Array(12)].map((_, i) => {
          const number = i + 1;
          const angle = (number * 30); // 30 degrees per hour
          const radius = 40; // Radial distance from center in percentage
          const x = 50 + radius * Math.sin(angle * Math.PI / 180);
          const y = 50 - radius * Math.cos(angle * Math.PI / 180);
          const top = `${y}%`;
          const left = `${x}%`;

          return (
            <div 
              key={number}
              className={`absolute font-bold text-3xl sm:text-4xl ${numberColors[i]} rounded-full -translate-x-1/2 -translate-y-1/2`} 
              style={{ top, left }}
            >
              {number}
            </div>
          );
        })}

        {/* Render the minute markers as numbers and dots */}
        {[...Array(60)].map((_, i) => {
          const minute = i + 1;
          const angle = (minute * 6); // 6 degrees per minute
          const radius = 48; // Radial distance from center in percentage
          const x = 50 + radius * Math.sin(angle * Math.PI / 180);
          const y = 50 - radius * Math.cos(angle * Math.PI / 180);
          const top = `${y}%`;
          const left = `${x}%`;
          const isFiveMinuteMark = minute % 5 === 0;

          return (
            <div 
              key={minute}
              className={`absolute -translate-x-1/2 -translate-y-1/2 ${isFiveMinuteMark ? 'font-bold text-lg ' + minuteColors[Math.floor(i/5)] : 'w-1 h-1 bg-gray-400 rounded-full'}`} 
              style={{ top, left }}
            >
              {isFiveMinuteMark ? minute : ''}
            </div>
          );
        })}

        {/* Labels for "O'Clock", "Quarter past", "Half past", and "Quarter to" */}
        <div className="absolute top-[22%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-sm font-bold text-purple-700 opacity-80 pointer-events-none">
          O'Clock
        </div>
        <div className="absolute top-1/2 right-[10%] -translate-x-1/2 -translate-y-1/2 text-sm font-bold text-purple-700 opacity-80 pointer-events-none">
          Quarter Past
        </div>
        <div className="absolute bottom-[22%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-sm font-bold text-purple-700 opacity-80 pointer-events-none">
          Half Past
        </div>
        <div className="absolute top-1/2 left-[18%] -translate-x-1/2 -translate-y-1/2 text-sm font-bold text-purple-700 opacity-80 pointer-events-none">
          Quarter To
        </div>

        {/* The hour hand */}
        <div 
          className="absolute origin-bottom-center w-4 h-24 sm:w-5 sm:h-28 bg-red-500 rounded-t-full cursor-grab active:cursor-grabbing opacity-80"
          style={{ 
            top: 'calc(50% - 96px)', 
            left: 'calc(50% - 8px)',
            transform: `rotate(${hourDeg + (minuteDeg / 12)}deg)`,
            transformOrigin: '50% 100%' 
          }}
          onMouseDown={(e) => handleDragStart(e, 'hour')}
        ></div>

        {/* The minute hand */}
        <div 
          className="absolute origin-bottom-center w-3 h-32 sm:w-4 sm:h-36 bg-blue-500 rounded-t-full cursor-grab active:cursor-grabbing opacity-80"
          style={{ 
            top: 'calc(50% - 128px)', 
            left: 'calc(50% - 6px)',
            transform: `rotate(${minuteDeg}deg)`,
            transformOrigin: '50% 100%' 
          }}
          onMouseDown={(e) => handleDragStart(e, 'minute')}
        ></div>

        {/* The center pin */}
        <div className="absolute top-1/2 left-1/2 w-4 h-4 bg-gray-900 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
      </div>

      {/* Display the time */}
      <div className="mt-8 text-center">
        <div className="text-5xl md:text-6xl font-bold mb-2 text-teal-600">
          {digitalTime}
        </div>
        <div className="text-3xl md:text-4xl font-semibold text-fuchsia-700">
          {textTime}
        </div>
      </div>

      {/* Reset button */}
      <div className="mt-8">
        <button 
          onClick={handleReset}
          className="px-6 py-3 bg-purple-600 text-white font-bold rounded-full shadow-lg hover:bg-purple-700 transform transition-transform duration-200 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-purple-300"
        >
          Reset to 12:00
        </button>
      </div>
    </div>
  );
};

export default App;
