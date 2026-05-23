import { useState } from "react";
import ReactMarkdown from "react-markdown";
import toast from "react-hot-toast";
import { Newspaper, Search, BookOpen, TrendingUp, Loader2, Copy, Clock, ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";

const MODES = [
  { id: "daily", name: "Daily Briefing", icon: Newspaper, desc: "Start your day informed" },
  { id: "research", name: "Research", icon: BookOpen, desc: "Deep dive on any topic" },
  { id: "industry", name: "Industry", icon: TrendingUp, desc: "Market & industry analysis" },
  { id: "summarize", name: "Summarize", icon: Search, desc: "Condense any content" },
];

export default function Home() {
  const [mode, setMode] = useState("daily");
  const [topic, setTopic] = useState("");
  const [content, setContent] = useState("");
  const [audience, setAudience] = useState("professional");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleGenerate = async () => {
    if (mode === "summarize") {
      if (!content.trim()) { toast.error("Paste content to summarize"); return; }
    } else {
      if (!topic.trim()) { toast.error("Enter a topic"); return; }
    }
    setLoading(true); setResult(null);

    try {
      let endpoint = "/api/briefing/";
      let body: any = {};

      if (mode === "summarize") {
        endpoint += "summarize";
        body = { content, length: "medium", format: "bullets" };
      } else if (mode === "daily" || mode === "research" || mode === "industry") {
        endpoint += "generate";
        body = { topic, briefing_type: mode, audience };
      }

      const res = await fetch(endpoint, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error((await res.json()).detail);
      setResult(await res.json());
      toast.success("Briefing generated");
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  const trendIcon = (t: string) => {
    if (t === "up") return <ArrowUpRight className="w-3 h-3 text-emerald-400" />;
    if (t === "down") return <ArrowDownRight className="w-3 h-3 text-red-400" />;
    return <Minus className="w-3 h-3 text-gray-400" />;
  };

  return (
    <div className="min-h-screen">
      <header className="border-b border-sky-500/20 backdrop-blur-xl bg-black/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-500 flex items-center justify-center">
              <Newspaper className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold gradient-text">MiMo Briefing</h1>
              <p className="text-xs text-sky-400">AI Daily Briefing & Research Assistant</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-sky-500">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            MiMo V2.5
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {MODES.map((m) => {
            const Icon = m.icon;
            return (
              <button key={m.id} onClick={() => { setMode(m.id); setResult(null); }}
                className={`p-4 rounded-xl border text-left transition-all ${mode === m.id ? "border-sky-500 bg-sky-500/20 shadow-lg shadow-sky-500/10" : "border-sky-500/20 hover:border-sky-500/40"}`}>
                <Icon className={`w-5 h-5 mb-2 ${mode === m.id ? "text-sky-300" : "text-sky-500"}`} />
                <div className="text-sm font-medium text-sky-200">{m.name}</div>
                <div className="text-xs text-sky-500 mt-1">{m.desc}</div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            {mode === "summarize" ? (
              <div>
                <label className="block text-sm font-medium text-sky-300 mb-2">Content to Summarize</label>
                <textarea className="input-field min-h-[200px] resize-none"
                  placeholder="Paste article, report, or any text..."
                  value={content} onChange={(e) => setContent(e.target.value)} />
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-medium text-sky-300 mb-2">Topic</label>
                  <input className="input-field"
                    placeholder={mode === "industry" ? "e.g., Artificial Intelligence in Healthcare" : "What do you want to know about?"}
                    value={topic} onChange={(e) => setTopic(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleGenerate()} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-sky-300 mb-2">Audience</label>
                  <div className="flex gap-2">
                    {["professional", "executive", "technical", "general"].map((a) => (
                      <button key={a} onClick={() => setAudience(a)}
                        className={`px-3 py-1.5 rounded-xl text-xs capitalize transition-all ${audience === a ? "bg-sky-500/20 text-sky-300 border border-sky-500/40" : "text-sky-400 hover:bg-sky-500/10"}`}>
                        {a}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <button onClick={handleGenerate} disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2">
              {loading ? (<><Loader2 className="w-5 h-5 animate-spin" />Generating...</>) : (
                <><Newspaper className="w-5 h-5" />Generate Briefing</>
              )}
            </button>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-sky-200">Briefing</h2>
            <div className="glass-card p-6 min-h-[400px] max-h-[700px] overflow-y-auto">
              {loading ? (
                <div className="flex flex-col items-center justify-center h-64 gap-4">
                  <div className="w-16 h-16 rounded-full border-2 border-sky-500/30 border-t-sky-500 animate-spin" />
                  <p className="text-sky-400 text-sm">MiMo preparing your briefing...</p>
                </div>
              ) : result ? (
                <div className="space-y-4">
                  {result.title && <h3 className="text-lg font-bold text-sky-200">{result.title}</h3>}
                  {result.executive_summary && (
                    <div className="p-4 rounded-xl bg-sky-500/10 border border-sky-500/20">
                      <p className="text-sm text-sky-200">{result.executive_summary}</p>
                    </div>
                  )}

                  {/* Top Stories */}
                  {result.top_stories && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-sky-300">Top Stories</h4>
                      {result.top_stories.map((s: any, i: number) => (
                        <div key={i} className="p-3 rounded-xl border border-sky-500/20 bg-sky-500/5">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-sky-200">{s.headline}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${s.importance === "high" ? "bg-red-500/20 text-red-300" : "bg-yellow-500/20 text-yellow-300"}`}>{s.importance}</span>
                          </div>
                          <p className="text-xs text-sky-300/80">{s.summary}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Key Metrics */}
                  {result.key_metrics && (
                    <div className="grid grid-cols-2 gap-2">
                      {result.key_metrics.map((m: any, i: number) => (
                        <div key={i} className="p-3 rounded-xl bg-sky-500/5 border border-sky-500/20">
                          <div className="text-xs text-sky-400">{m.metric}</div>
                          <div className="text-lg font-bold text-sky-200">{m.value}</div>
                          <div className="flex items-center gap-1 text-xs">
                            {trendIcon(m.trend)}
                            <span className={m.trend === "up" ? "text-emerald-400" : m.trend === "down" ? "text-red-400" : "text-gray-400"}>{m.change}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Key Findings (research) */}
                  {result.key_findings && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-sky-300">Key Findings</h4>
                      {result.key_findings.map((f: any, i: number) => (
                        <div key={i} className="p-3 rounded-xl border border-sky-500/20">
                          <p className="text-sm text-sky-200">{f.finding}</p>
                          <p className="text-xs text-sky-400 mt-1">{f.significance}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Trends (industry) */}
                  {result.trends && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-sky-300">Trends</h4>
                      {result.trends.map((t: any, i: number) => (
                        <div key={i} className="p-3 rounded-xl border border-sky-500/20">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm text-sky-200">{t.trend}</span>
                            <span className="text-xs text-sky-500">{t.timeline}</span>
                          </div>
                          <p className="text-xs text-sky-300/80">{t.description}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Summary (summarize mode) */}
                  {result.summary && (
                    <div className="space-y-3">
                      <p className="text-sm text-sky-200">{result.summary}</p>
                      {result.key_points && (
                        <ul className="text-sm text-sky-300/80 space-y-1">
                          {result.key_points.map((p: string, i: number) => <li key={i} className="flex items-start gap-2"><span className="text-sky-500">\u2022</span>{p}</li>)}
                        </ul>
                      )}
                      {result.one_sentence_summary && (
                        <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/20">
                          <p className="text-sm text-sky-200 italic">{result.one_sentence_summary}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Action Items */}
                  {result.action_items && (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                      <h4 className="text-xs font-medium text-emerald-400 mb-2">Action Items</h4>
                      <ul className="text-xs text-emerald-300/80 space-y-1">
                        {result.action_items.map((a: string, i: number) => <li key={i}>{a}</li>)}
                      </ul>
                    </div>
                  )}

                  {/* Watch List */}
                  {result.watch_list && (
                    <div className="p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
                      <h4 className="text-xs font-medium text-yellow-400 mb-2">Watch List</h4>
                      <ul className="text-xs text-yellow-300/80 space-y-1">
                        {result.watch_list.map((w: string, i: number) => <li key={i}>{w}</li>)}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 gap-4 text-sky-500">
                  <Newspaper className="w-12 h-12 opacity-30" />
                  <p className="text-sm">Select a briefing type and enter a topic</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-sky-500/10 mt-16 py-6">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between text-xs text-sky-600">
          <span>MiMo Briefing v1.0.0</span>
          <span>Powered by Xiaomi MiMo V2.5</span>
        </div>
      </footer>
    </div>
  );
}
