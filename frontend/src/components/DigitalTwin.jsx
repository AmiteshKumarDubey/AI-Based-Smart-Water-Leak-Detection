// DigitalTwin.jsx - Water Network Visualization
import React, { useEffect, useRef, useState } from 'react';
import './DigitalTwin.css';

const DigitalTwin = ({ zones, alerts, onZoneClick }) => {
  const canvasRef = useRef(null);
  const [selectedZone, setSelectedZone] = useState(null);
  const [particles, setParticles] = useState([]);
  const animationRef = useRef(null);

  // Pipe network configuration
  const networkConfig = {
    nodes: {
      'Zone A': { x: 200, y: 200, type: 'reservoir' },
      'Zone B': { x: 500, y: 150, type: 'distribution' },
      'Zone C': { x: 350, y: 400, type: 'industrial' },
      'Main': { x: 100, y: 300, type: 'source' }
    },
    pipes: [
      { from: 'Main', to: 'Zone A', flow: 1 },
      { from: 'Main', to: 'Zone B', flow: 1 },
      { from: 'Zone A', to: 'Zone C', flow: 0.7 },
      { from: 'Zone B', to: 'Zone C', flow: 0.5 }
    ]
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw grid background
      drawGrid(ctx, canvas.width, canvas.height);
      
      // Draw pipes with flow animation
      networkConfig.pipes.forEach(pipe => {
        const from = networkConfig.nodes[pipe.from];
        const to = networkConfig.nodes[pipe.to];
        
        if (from && to) {
          drawPipe(ctx, from, to, pipe);
        }
      });
      
      // Draw nodes
      Object.entries(networkConfig.nodes).forEach(([name, node]) => {
        const zoneData = zones?.find(z => z.zone === name) || {};
        drawNode(ctx, node, name, zoneData);
      });
      
      // Draw particles (flow animation)
      particles.forEach(particle => {
        drawParticle(ctx, particle);
      });
      
      animationRef.current = requestAnimationFrame(draw);
    };
    
    draw();
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [zones, particles]);

  const drawGrid = (ctx, width, height) => {
    ctx.strokeStyle = '#1a2a3a';
    ctx.lineWidth = 0.5;
    
    for (let i = 0; i < width; i += 30) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, height);
      ctx.stroke();
    }
    
    for (let i = 0; i < height; i += 30) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(width, i);
      ctx.stroke();
    }
  };

  const drawPipe = (ctx, from, to, pipe) => {
    const gradient = ctx.createLinearGradient(from.x, from.y, to.x, to.y);
    
    // Color based on leak status
    const hasLeak = alerts?.some(a => 
      a.zone === pipe.from || a.zone === pipe.to
    );
    
    if (hasLeak) {
      gradient.addColorStop(0, '#ef4444');
      gradient.addColorStop(1, '#dc2626');
    } else {
      gradient.addColorStop(0, '#3b82f6');
      gradient.addColorStop(1, '#60a5fa');
    }
    
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.strokeStyle = gradient;
    ctx.lineWidth = hasLeak ? 6 : 4;
    ctx.shadowColor = hasLeak ? '#ef4444' : '#3b82f6';
    ctx.shadowBlur = hasLeak ? 20 : 10;
    ctx.stroke();
    ctx.shadowBlur = 0;
    
    // Draw flow direction arrow
    drawFlowArrow(ctx, from, to);
  };

  const drawFlowArrow = (ctx, from, to) => {
    const midX = (from.x + to.x) / 2;
    const midY = (from.y + to.y) / 2;
    const angle = Math.atan2(to.y - from.y, to.x - from.x);
    
    ctx.save();
    ctx.translate(midX, midY);
    ctx.rotate(angle);
    
    ctx.beginPath();
    ctx.moveTo(10, -5);
    ctx.lineTo(20, 0);
    ctx.lineTo(10, 5);
    ctx.fillStyle = '#60a5fa';
    ctx.fill();
    
    ctx.restore();
  };

  const drawNode = (ctx, node, name, zoneData) => {
    const isLeaking = zoneData.status === 'leak';
    const hasAlert = alerts?.some(a => a.zone === name);
    
    // Outer glow
    ctx.shadowColor = isLeaking ? '#ef4444' : '#3b82f6';
    ctx.shadowBlur = isLeaking ? 25 : 15;
    
    // Node circle
    ctx.beginPath();
    ctx.arc(node.x, node.y, 25, 0, Math.PI * 2);
    
    const gradient = ctx.createRadialGradient(
      node.x - 10, node.y - 10, 5,
      node.x, node.y, 30
    );
    
    if (isLeaking || hasAlert) {
      gradient.addColorStop(0, '#ef4444');
      gradient.addColorStop(1, '#991b1b');
    } else {
      gradient.addColorStop(0, '#3b82f6');
      gradient.addColorStop(1, '#1e40af');
    }
    
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.strokeStyle = isLeaking ? '#fca5a5' : '#93c5fd';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    ctx.shadowBlur = 0;
    
    // Node label
    ctx.font = 'bold 12px "Inter", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(name, node.x, node.y + 5);
    
    // Flow value
    ctx.font = '10px "Inter", sans-serif';
    ctx.fillStyle = '#9ca3af';
    ctx.fillText(`${zoneData.flow || 0} L/min`, node.x, node.y + 25);
    
    // Alert indicator
    if (hasAlert) {
      ctx.beginPath();
      ctx.arc(node.x - 20, node.y - 20, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px "Inter", sans-serif';
      ctx.fillText('!', node.x - 20, node.y - 16);
    }
  };

  const drawParticle = (ctx, particle) => {
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, 3, 0, Math.PI * 2);
    ctx.fillStyle = particle.color;
    ctx.shadowColor = particle.color;
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.shadowBlur = 0;
  };

  return (
    <div className="digital-twin">
      <div className="twin-header">
        <h3>🌊 Water Network Digital Twin</h3>
        <div className="twin-legend">
          <span><span className="legend-dot normal"></span> Normal</span>
          <span><span className="legend-dot warning"></span> Leak Detected</span>
          <span><span className="legend-dot flow"></span> Flow Direction</span>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        width={700}
        height={500}
        className="twin-canvas"
        onClick={(e) => {
          const rect = canvasRef.current.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          
          // Check if clicked on a node
          Object.entries(networkConfig.nodes).forEach(([name, node]) => {
            const dist = Math.sqrt((x - node.x) ** 2 + (y - node.y) ** 2);
            if (dist < 30) {
              setSelectedZone(name);
              onZoneClick?.(name);
            }
          });
        }}
      />
      {selectedZone && (
        <div className="zone-tooltip">
          Selected: {selectedZone}
        </div>
      )}
    </div>
  );
};

export default DigitalTwin;