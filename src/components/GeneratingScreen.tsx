import './GeneratingScreen.css';

export function GeneratingScreen() {
  return (
    <div className="generating-screen screen">
      <div className="generating-content">
        <div className="mist-animation">
          <div className="mist-layer mist-1" />
          <div className="mist-layer mist-2" />
          <div className="mist-layer mist-3" />
        </div>

        <p className="generating-text animate-fade-in">
          Finding your world...
        </p>

        <div className="generating-dots">
          <span className="dot" />
          <span className="dot" />
          <span className="dot" />
        </div>
      </div>
    </div>
  );
}
