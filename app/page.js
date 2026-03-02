"use client";

import React, { useState, useRef, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

/* ================= HEART + SPARKLE BACKGROUND ================= */

function Particles() {
  const heartGroup = useRef();
  const sparkleRef = useRef();

  useFrame(() => {
    if (heartGroup.current) {
      heartGroup.current.children.forEach((h) => {
        h.rotation.y += 0.01;
        h.position.y += 0.02;
        if (h.position.y > 12) h.position.y = -12;
      });
    }
    if (sparkleRef.current) {
      sparkleRef.current.rotation.y += 0.0005;
    }
  });

  const hearts = Array.from({ length: 40 }).map((_, i) => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0, 0, -0.5, -0.6, -1, 0);
    shape.bezierCurveTo(-1.5, 0.8, -0.7, 1.6, 0, 2);
    shape.bezierCurveTo(0.7, 1.6, 1.5, 0.8, 1, 0);
    shape.bezierCurveTo(0.5, -0.6, 0, 0, 0, 0);

    return (
      <mesh
        key={i}
        position={[
          (Math.random() - 0.5) * 30,
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 30 - 15,
        ]}
        scale={[0.25, 0.25, 0.25]}
      >
        <extrudeGeometry
          args={[
            shape,
            { depth: 0.2, bevelEnabled: true, bevelSize: 0.05 },
          ]}
        />
        <meshStandardMaterial
          color={
            ["#ff4d6d", "#ff006e", "#ff8fab"][
              Math.floor(Math.random() * 3)
            ]
          }
        />
      </mesh>
    );
  });

  const sparkleCount = 200;
  const positions = new Float32Array(
    Array.from({ length: sparkleCount * 3 }, () =>
      (Math.random() - 0.5) * 60
    )
  );

  const colors = new Float32Array(
    Array.from({ length: sparkleCount * 3 }, () => Math.random())
  );

  return (
    <>
      <group ref={heartGroup}>{hearts}</group>

      <points ref={sparkleRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={sparkleCount}
            array={positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={sparkleCount}
            array={colors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.15}
          vertexColors
          transparent
          opacity={0.8}
        />
      </points>
    </>
  );
}

/* ================= CAKE ================= */

function Cake({ cut, onCut }) {
  const groupRef = useRef();
  const slices = 5;
  const angleStep = (Math.PI * 2) / slices;

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    if (groupRef.current) {
      // idle floating
      groupRef.current.position.y = Math.sin(t * 1.2) * 0.15;

      // slight rotation after cut
      if (cut) {
        groupRef.current.rotation.y += 0.01;
      }
    }
  });

  return (
    <group ref={groupRef} onClick={onCut}>
      {Array.from({ length: slices }).map((_, i) => {
        const angle = i * angleStep;

        return (
          <AnimatedSlice
            key={i}
            angle={angle}
            angleStep={angleStep}
            cut={cut}
          />
        );
      })}
    </group>
  );
}

function AnimatedSlice({ angle, angleStep, cut }) {
  const sliceRef = useRef();

  useFrame(() => {
    if (!sliceRef.current) return;

    const targetGap = cut ? 0.8 : 0;
    const currentX = sliceRef.current.position.x;
    const currentZ = sliceRef.current.position.z;

    const targetX = Math.cos(angle) * targetGap;
    const targetZ = Math.sin(angle) * targetGap;

    // smooth animation (lerp)
    sliceRef.current.position.x += (targetX - currentX) * 0.05;
    sliceRef.current.position.z += (targetZ - currentZ) * 0.05;
  });

  return (
    <group ref={sliceRef} rotation={[0, angle, 0]}>
      <mesh position={[0, -0.7, 0]}>
        <cylinderGeometry
          args={[2.5, 2.5, 1.4, 64, 1, false, 0, angleStep]}
        />
        <meshStandardMaterial color="#ff3c8b" />
      </mesh>

      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry
          args={[2.6, 2.6, 0.4, 64, 1, false, 0, angleStep]}
        />
        <meshStandardMaterial color="#fff5f5" />
      </mesh>
    </group>
  );
}

/* ================= CANDLES ================= */

function Candles({ blown }) {
  const count = 17;
  const radius = 1.8;

  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2;

        return (
          <AnimatedCandle
            key={i}
            position={[
              Math.cos(angle) * radius,
              1.1,
              Math.sin(angle) * radius,
            ]}
            blown={blown}
          />
        );
      })}
    </>
  );
}

function AnimatedCandle({ position, blown }) {
  const flameRef = useRef();
  const candleRef = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    // candle slight sway
    if (candleRef.current) {
      candleRef.current.rotation.z = Math.sin(t * 2) * 0.05;
    }

    // flame flicker
    if (flameRef.current && !blown) {
      flameRef.current.scale.y = 1 + Math.sin(t * 10) * 0.2;
      flameRef.current.material.emissiveIntensity =
        2 + Math.sin(t * 15) * 0.5;
    }

    // smooth flame disappear
    if (flameRef.current && blown) {
      flameRef.current.scale.y *= 0.9;
    }
  });

  return (
    <group position={position} ref={candleRef}>
      {/* Candle body */}
      <mesh>
        <cylinderGeometry args={[0.07, 0.07, 0.6, 16]} />
        <meshStandardMaterial color="#fff176" />
      </mesh>

      {/* Flame */}
      {!blown && (
        <mesh ref={flameRef} position={[0, 0.4, 0]}>
          <coneGeometry args={[0.15, 0.4, 16]} />
          <meshStandardMaterial
            color="#ff9800"
            emissive="#ff5722"
            emissiveIntensity={2}
          />
        </mesh>
      )}
    </group>
  );
}

/* ================= MAIN ================= */

export default function Home() {
  const [started, setStarted] = useState(false);
  const [cut, setCut] = useState(false);
  const [blown, setBlown] = useState(false);
  const [showLetter, setShowLetter] = useState(false);
  const [showAlbum, setShowAlbum] = useState(false);

  const audioRef = useRef(null);

  const start = async () => {
    setStarted(true);

    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.volume = 1;
      try {
        await audioRef.current.play();
      } catch (err) {
        console.log("Audio play blocked:", err);
      }
    }
  };

  const handleCut = () => {
    if (!cut) {
      setCut(true);
      setBlown(true);
      setTimeout(() => setShowLetter(true), 2000);
    }
  };

  return (
    <div style={mainStyle}>
      {/* 🔥 AUDIO ALWAYS PRESENT */}
      <audio ref={audioRef} src="/song.mp3" loop preload="auto" />

      {!started ? (
        <div style={introStyle}>
          <h1 style={introText}>Are You Ready? 💖</h1>
          <button onClick={start} style={introBtn}>
            Start Surprise 🎉
          </button>
        </div>
      ) : (
        <>
          <Canvas camera={{ position: [0, 5, 8] }}>
            <ambientLight intensity={0.8} />
            <directionalLight position={[5, 10, 5]} intensity={1.5} />
            <OrbitControls enableZoom={false} />
            <Particles />
            <Cake cut={cut} onCut={handleCut} />
            <Candles blown={blown} />
          </Canvas>

          {showLetter && (
            <div style={overlay}>
              <div style={letter}>
                <h2 className="colorText">
                  💖 My Cutie Pie 💖
                </h2>

                <p className="colorText">
                  The day you came into my life,
                  everything became brighter.
                  Today you turn 17,
                  and you are the most beautiful
                  surprise I have ever received.
                </p>

                <p className="colorText" style={{ marginTop: 20 }}>
                  — Forever Yours 💌
                </p>
                      <button
  onClick={() => setShowAlbum(true)}
  style={{
    marginTop: "20px",
    padding: "10px 20px",
    borderRadius: "20px",
    border: "none",
    background: "#ff2e63",
    color: "white",
  }}
>
  Open Our Memories 💖
</button>

              </div>
            </div>
          )}
          {showAlbum && <PhotoAlbum />}
          
        </>
      )}



      {/* 🔥 COLOR ANIMATION STYLE */}
      <style jsx global>{`
        .colorText {
          font-weight: bold;
          background: linear-gradient(
            90deg,
            #ff006e,
            #ffbe0b,
            #8338ec,
            #3a86ff,
            #ff006e
          );
          background-size: 300%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: colorMove 5s linear infinite;
        }

        @keyframes colorMove {
          0% {
            background-position: 0%;
          }
          100% {
            background-position: 300%;
          }
        }

        .albumPage {
  width: 100%;
  border-radius: 20px;
  animation: fadeSlide 0.6s ease;
}

@keyframes fadeSlide {
  0% {
    opacity: 0;
    transform: scale(0.95);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}
          .albumPage {
  animation: fadeSlide 0.8s ease;
}

@keyframes fadeSlide {
  0% {
    opacity: 0;
    transform: translateX(30px) scale(0.95);
  }
  100% {
    opacity: 1;
    transform: translateX(0px) scale(1);
  }
}

.burstHeart {
  position: absolute;
  font-size: 22px;
  animation: heartExplosion 1s ease forwards;
}

@keyframes heartExplosion {
  0% {
    transform: scale(0.5) translate(0, 0);
    opacity: 1;
  }
  100% {
    transform: scale(1.8)
      translate(
        calc((var(--x) - 0.5) * 300px),
        calc((var(--y) - 0.5) * 300px)
      );
    opacity: 0;
  }
}

  .finalMessageBox {
  animation: messagePop 1s ease;
}

@keyframes messagePop {
  0% {
    opacity: 0;
    transform: scale(0.8);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}
      `}</style>
    </div>
  );
}

/* ================= STYLES ================= */

const introStyle = {
  height: "100vh",
  background: "black",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  color: "white",
  animation: "fade 1s ease",
};

const introText = {
  fontSize: "3rem",
  animation: "glow 2s infinite alternate",
};

const introBtn = {
  marginTop: "30px",
  padding: "15px 40px",
  borderRadius: "50px",
  border: "none",
  background: "hotpink",
  fontSize: "1.2rem",
};

const mainStyle = {
  height: "100vh",
  background: "linear-gradient(135deg,#6a11cb,#ff3c8b)",
};

const overlay = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  background: "rgba(0,0,0,0.9)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  backdropFilter: "blur(8px)",
};

const letter = {
  width: "90%",
  maxWidth: "400px",
  background: "#fffaf0",
  padding: "30px",
  borderRadius: "12px",
  textAlign: "center",
  boxShadow: "0 0 40px rgba(255,0,100,0.6)",
};

function PhotoAlbum() {
  const images = [
    "/photos/photo1.png",
    "/photos/photo2.png",
    "/photos/photo3.png",
    "/photos/photo4.png",
    "/photos/photo5.png",
    "/photos/photo6.png",
    "/photos/photo7.png",
    "/photos/photo8.png",
    "/photos/photo9.png",
    "/photos/photo10.png",
  ];

  const [index, setIndex] = useState(0);
  const [burst, setBurst] = useState(false);
  const [showFinal, setShowFinal] = useState(false);
  const imageWrapper = {
  position: "relative",
  width: "100%",
  minHeight: "400px",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
};

  useEffect(() => {
    if (index === images.length - 1) {
      setTimeout(() => setShowFinal(true), 4000);
      return;
    }

    const interval = setInterval(() => {
      setBurst(true);

      setTimeout(() => {
        setBurst(false);
        setIndex((prev) => prev + 1);
      }, 1000);

    }, 4000);

    return () => clearInterval(interval);
  }, [index]);

  return (
    <div style={albumOverlay}>

      {!showFinal && (
        <div style={albumBook}>

          {/* Page Flip Container */}
          <div style={imageWrapper}>
  <img
    src={images[index]}
    style={albumImage}
    className="albumPage"
    alt="memory"
  />
</div>

          {/* Heart Burst */}
          {burst && <HeartBurst />}

        </div>
      )}

      {showFinal && (
  <div style={finalMessageBox}>
    <h2 className="colorText">
      ❤️ Yeh sab sirf shuruaat hai...
    </h2>

    <p className="colorText" style={{ marginTop: 20 }}>
      Tum meri life ka sabse beautiful chapter ho.
      Har memory, har smile, har moment —
      sab tumse hi special hai.
    </p>

    <p className="colorText" style={{ marginTop: 20 }}>
      Happy 17th Birthday ❤️  
      Aur yaad rakhna…  
      Main hamesha tumhare saath hoon.
    </p>
  </div>
)}

    </div>
  );
}

function HeartBurst() {
  const hearts = Array.from({ length: 20 });

  return (
    <div style={burstContainer}>
      {hearts.map((_, i) => {
        const x = Math.random();
        const y = Math.random();

        return (
          <div
            key={i}
            className="burstHeart"
            style={{
              "--x": x,
              "--y": y,
            }}
          >
            ❤️
          </div>
        );
      })}
    </div>
  );
}

const albumOverlay = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  background: "rgba(0,0,0,0.9)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 999,
};

const albumBox = {
  width: "90%",
  maxWidth: "400px",
  textAlign: "center",
};

const albumImage = {
  width: "100%",
  borderRadius: "20px",
  boxShadow: "0 0 40px rgba(255,0,150,0.8)",
};

const albumText = {
  marginTop: "15px",
  color: "#ff69b4",
  fontWeight: "bold",
};

const albumBook = {
  width: "90%",
  maxWidth: "400px",
  perspective: "1200px",
  textAlign: "center",
};

const pageStyle = {
  width: "100%",
  transformStyle: "preserve-3d",
  transition: "transform 1s ease",
};

const burstContainer = {
  position: "absolute",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  pointerEvents: "none",
};

const finalMessageBox = {
  width: "90%",
  maxWidth: "400px",
  background: "#fff0f5",
  padding: "30px",
  borderRadius: "20px",
  textAlign: "center",
  boxShadow: "0 0 40px rgba(255,0,120,0.6)",
};