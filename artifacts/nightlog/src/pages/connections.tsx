import { Layout } from "@/components/layout";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchConnections, type ConnectionsGraph } from "@/lib/extras-api";
import { useLocation } from "wouter";
import { Network, Loader2, Sparkles } from "lucide-react";

interface SimNode {
  id: string;
  title: string;
  imageUrl: string | null;
  archetype: string | null;
  mood: string | null;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

interface SimEdge { source: string; target: string; weight: number; shared: string[] }

const ARCHETYPE_COLORS: Record<string, string> = {
  Hero: "#06B6D4", Shadow: "#7c3aed", Anima: "#ec4899", Animus: "#f59e0b",
  Self: "#8B5CF6", Trickster: "#10b981", Sage: "#3b82f6", Mother: "#f43f5e",
  Child: "#fbbf24", Persona: "#94a3b8",
};

function colorFor(archetype: string | null): string {
  if (!archetype) return "#8B5CF6";
  for (const key of Object.keys(ARCHETYPE_COLORS)) {
    if (archetype.toLowerCase().includes(key.toLowerCase())) return ARCHETYPE_COLORS[key];
  }
  return "#8B5CF6";
}

export default function Connections() {
  const { data, isLoading } = useQuery<ConnectionsGraph>({ queryKey: ["dreams-connections"], queryFn: fetchConnections });
  const [, setLocation] = useLocation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const nodesRef = useRef<SimNode[]>([]);
  const edgesRef = useRef<SimEdge[]>([]);
  const [hovered, setHovered] = useState<SimNode | null>(null);
  const [size, setSize] = useState({ w: 800, h: 600 });

  useEffect(() => {
    function update() {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      setSize({ w: rect.width, h: Math.max(500, Math.min(800, rect.width * 0.7)) });
    }
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Init nodes when data arrives
  useEffect(() => {
    if (!data) return;
    const cx = size.w / 2;
    const cy = size.h / 2;
    nodesRef.current = data.nodes.map((n, i) => {
      const angle = (i / data.nodes.length) * Math.PI * 2;
      const radius = Math.min(size.w, size.h) * 0.35;
      return {
        id: n.id,
        title: n.title,
        imageUrl: n.imageUrl,
        archetype: n.archetype,
        mood: n.mood,
        x: cx + Math.cos(angle) * radius,
        y: cy + Math.sin(angle) * radius,
        vx: 0,
        vy: 0,
        r: 6 + Math.min(8, n.symbolCount * 0.6),
      };
    });
    edgesRef.current = data.edges;
  }, [data, size.w, size.h]);

  // Force simulation + render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = size.w * dpr;
    canvas.height = size.h * dpr;
    canvas.style.width = `${size.w}px`;
    canvas.style.height = `${size.h}px`;
    ctx.scale(dpr, dpr);

    let raf: number;
    const cx = size.w / 2;
    const cy = size.h / 2;

    function step() {
      const nodes = nodesRef.current;
      const edges = edgesRef.current;
      // Repulsion
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          let d2 = dx * dx + dy * dy;
          if (d2 < 1) d2 = 1;
          const force = 1500 / d2;
          const d = Math.sqrt(d2);
          const fx = (dx / d) * force;
          const fy = (dy / d) * force;
          a.vx -= fx; a.vy -= fy;
          b.vx += fx; b.vy += fy;
        }
      }
      // Attraction along edges
      const nodeMap = new Map(nodes.map((n) => [n.id, n]));
      for (const e of edges) {
        const a = nodeMap.get(e.source);
        const b = nodeMap.get(e.target);
        if (!a || !b) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        const target = 90 - Math.min(60, e.weight * 10);
        const force = (d - target) * 0.005 * Math.min(3, e.weight);
        const fx = (dx / d) * force;
        const fy = (dy / d) * force;
        a.vx += fx; a.vy += fy;
        b.vx -= fx; b.vy -= fy;
      }
      // Gravity to center
      for (const n of nodes) {
        n.vx += (cx - n.x) * 0.002;
        n.vy += (cy - n.y) * 0.002;
        n.vx *= 0.85;
        n.vy *= 0.85;
        n.x += n.vx;
        n.y += n.vy;
        // bounds
        n.x = Math.max(n.r + 4, Math.min(size.w - n.r - 4, n.x));
        n.y = Math.max(n.r + 4, Math.min(size.h - n.r - 4, n.y));
      }

      // Render
      if (!ctx) return;
      ctx.clearRect(0, 0, size.w, size.h);

      // edges
      for (const e of edges) {
        const a = nodeMap.get(e.source);
        const b = nodeMap.get(e.target);
        if (!a || !b) continue;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(139,92,246,${Math.min(0.5, e.weight * 0.12)})`;
        ctx.lineWidth = Math.min(3, 0.5 + e.weight * 0.4);
        ctx.stroke();
      }

      // nodes
      for (const n of nodes) {
        const isHover = hovered?.id === n.id;
        const color = colorFor(n.archetype);
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + (isHover ? 4 : 0), 0, Math.PI * 2);
        const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 2);
        grad.addColorStop(0, color);
        grad.addColorStop(1, color + "00");
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = isHover ? 24 : 12;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "rgba(255,255,255,0.7)";
        ctx.lineWidth = isHover ? 2 : 1;
        ctx.stroke();
      }

      raf = requestAnimationFrame(step);
    }

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [size, hovered]);

  function nodeAtPoint(x: number, y: number): SimNode | null {
    const nodes = nodesRef.current;
    for (let i = nodes.length - 1; i >= 0; i--) {
      const n = nodes[i];
      const dx = x - n.x;
      const dy = y - n.y;
      if (dx * dx + dy * dy <= (n.r + 4) * (n.r + 4)) return n;
    }
    return null;
  }

  function handleMove(e: React.MouseEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const n = nodeAtPoint(x, y);
    setHovered(n);
    e.currentTarget.style.cursor = n ? "pointer" : "default";
  }

  function handleClick(e: React.MouseEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const n = nodeAtPoint(e.clientX - rect.left, e.clientY - rect.top);
    if (n) setLocation(`/journal/${n.id}`);
  }

  const stats = useMemo(() => {
    if (!data) return { nodes: 0, edges: 0 };
    return { nodes: data.nodes.length, edges: data.edges.length };
  }, [data]);

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground/60 font-medium mb-1 flex items-center gap-2">
            <Network className="h-3 w-3" /> Subconscious Network
          </p>
          <h1 className="text-3xl font-serif font-medium tracking-tight text-foreground">Dream Connections</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {stats.nodes} dream{stats.nodes !== 1 ? "s" : ""} linked by {stats.edges} shared symbol{stats.edges !== 1 ? "s" : ""} & archetype{stats.edges !== 1 ? "s" : ""}
          </p>
        </div>

        <div ref={containerRef} className="relative rounded-3xl overflow-hidden border border-white/8" style={{ background: "rgba(10,9,20,0.6)", minHeight: 500 }}>
          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center"><Loader2 className="h-8 w-8 text-primary animate-spin" /></div>
          ) : !data || data.nodes.length === 0 ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
              <Network className="h-14 w-14 text-primary/30 mb-4" />
              <h3 className="font-serif text-xl font-medium mb-2">No connections yet</h3>
              <p className="text-muted-foreground text-sm max-w-sm">Analyze a few dreams and the network will reveal shared symbols and archetypes between them.</p>
            </div>
          ) : (
            <>
              <canvas
                ref={canvasRef}
                onMouseMove={handleMove}
                onClick={handleClick}
                onMouseLeave={() => setHovered(null)}
                data-testid="connections-canvas"
              />
              {hovered && (
                <div
                  className="absolute pointer-events-none px-3 py-2 rounded-xl bg-black/90 backdrop-blur-md border border-white/10 text-sm shadow-2xl"
                  style={{
                    left: Math.min(size.w - 220, hovered.x + 16),
                    top: Math.max(8, hovered.y - 40),
                  }}
                >
                  <div className="font-medium text-foreground mb-0.5 max-w-[200px] truncate">{hovered.title}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-2">
                    {hovered.archetype && <span style={{ color: colorFor(hovered.archetype) }}>{hovered.archetype}</span>}
                    {hovered.mood && <span>· {hovered.mood}</span>}
                  </div>
                </div>
              )}
              <div className="absolute bottom-3 right-3 text-xs text-muted-foreground/60 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-sm">
                <Sparkles className="h-3 w-3" /> Hover · Click to open
              </div>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
