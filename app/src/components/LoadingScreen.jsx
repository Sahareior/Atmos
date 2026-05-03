import { useProgress } from "@react-three/drei";
import React from "react";

const LoadingScreen = () => {
  const { progress, active } = useProgress();

  return (
    <div className={`loading-screen ${active ? "" : "loading-screen--hidden"}`}>
      <div className="loading-screen__container">
        <h1 className="loading-screen__title">ATMOS</h1>
        <div className="loading-screen__progress">
          <div
            className="loading-screen__progress__value"
            style={{
              width: `${progress}%`,
            }}
          />
        </div>
        <div className="loading-screen__percentage">{Math.round(progress)}%</div>
      </div>
    </div>
  );
};

export default LoadingScreen;
