'use client';

import { useState } from 'react';

const SYSTEM_PROMPT = `You are an expert in AI agent memory systems and context window optimization. Generate a comprehensive AI agent memory and context window optimization guide in markdown format including:

1. **Memory Architecture Overview** - Types of memory (episodic, semantic, working), storage backends
2. **Context Window Strategy** - How to efficiently use limited context: summarization, compression, hierarchical memory
3. **Retrieval-Augmented Memory** - Vector store selection (Pinecone, Weaviate, FAISS), embedding strategies, chunk sizing
4. **Memory Types & Tradeoffs** - Short-term vs long-term vs persistent memory; what to store and what to discard
5. **Context Management Techniques** - Sliding windows, importance-weighted retention, forget policies
6. **Multi-Agent Memory** - Shared vs private memory, consistency protocols, conflict resolution
7. **Implementation Stack** - Recommended tools (LangChain LCEL, LlamaIndex, MemGPT, etc.)
8. **Performance Benchmarks** - Memory lookup latency, context utilization efficiency
9. **Failure Handling** - Memory corruption, context overflow, retrieval failure modes
10. **Optimization Recipes** - Practical techniques for maximizing effective context

Include concrete configurations, code patterns, and tool recommendations.`;

function buildUserPrompt(f: { agentType: string; memoryBackend: string; contextStrategy: string; retrievalMethod: string }): string {
  return `Generate an AI agent memory and context window optimization plan:\n\n**Agent Type:** ${f.agentType}\n**Memory Backend:** ${f.memoryBackend}\n**Context Strategy:** ${f.contextStrategy}\n**Retrieval Method:** ${f.retrievalMethod}`;
}

async function callDeepSeek(prompt: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY || '';
  const res = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify({ model: 'deepseek-chat', messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: prompt }], temperature: 0.7, max_tokens: 2000 }),
  });
  if (!res.ok) throw new Error(`API ${res.status}`);
  const d = await res.json();
  return d.choices?.[0]?.message?.content || '';
}

export default function AgentMemoryPage() {
  const [f, setF] = useState({ agentType: 'Conversational AI / Chatbot', memoryBackend: 'Vector Store (Pinecone / FAISS)', contextStrategy: 'Hierarchical Summarization + Sliding Window', retrievalMethod: 'Semantic Search (Embeddings)' });
  const [out, setOut] = useState('');
  const [load, setLoad] = useState(false);
  const [err, setErr] = useState('');

  const gen = async () => { setLoad(true); setErr(''); setOut(''); try { setOut(await callDeepSeek(buildUserPrompt(f))); } catch (e: unknown) { setErr(e instanceof Error ? e.message : 'Err'); } finally { setLoad(false); } };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2"><span className="text-3xl">🧠</span><h1 className="text-3xl font-bold tracking-tight">AI Agent Memory & Context Window Optimizer</h1></div>
          <p className="text-gray-400 text-sm">Generate AI agent memory architectures and context window optimization strategies</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-semibold text-orange-400 mb-4">Memory Configuration</h2>
            {[
              { l: 'Agent Type', k: 'agentType', o: ['Conversational AI / Chatbot', 'Coding Assistant / Dev Tool', 'Research Agent / Analyst', 'Autonomous Task Agent (AutoGPT-style)', 'Multi-Modal Agent', 'Robotics / Embodied Agent'] },
              { l: 'Memory Backend', k: 'memoryBackend', o: ['Vector Store (Pinecone / FAISS)', 'Knowledge Graph (Neo4j)', 'Key-Value Store (Redis)', 'Hybrid (Vector + KG)', 'In-context Learning Only', 'Disk-based Persistent Storage'] },
              { l: 'Context Strategy', k: 'contextStrategy', o: ['Hierarchical Summarization + Sliding Window', 'Full History (if < context limit)', 'Importance-Weighted Retention', 'Recency-Only (sliding window)', 'Semantic Cluster Sampling', 'Mixture of Experts Memory Routing'] },
              { l: 'Retrieval Method', k: 'retrievalMethod', o: ['Semantic Search (Embeddings)', 'BM25 / Keyword Search', 'Hybrid (Dense + Sparse)', 'Knowledge Graph Traversal', 'MMR (Maximal Marginal Relevance)', 'Self-Retrieval (LLM decides what to recall)'] },
            ].map(({ l, k, o }) => (
              <div key={k}>
                <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">{l}</label>
                <select value={(f as Record<string,string>)[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors">
                  {o.map((x: string) => <option key={x}>{x}</option>)}
                </select>
              </div>
            ))}
            <button onClick={gen} disabled={load} className="w-full bg-orange-600 hover:bg-orange-500 disabled:bg-orange-800 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors text-sm mt-2">
              {load ? <span className="flex items-center justify-center gap-2"><span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />Generating...</span> : '🧠 Generate Memory Plan'}
            </button>
            {err && <div className="bg-red-900/30 border border-red-800 rounded-lg p-3 text-red-300 text-xs"><strong>Error:</strong> {err}</div>}
          </div>
          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-semibold text-orange-400">Memory Plan</h2>{out && <button onClick={() => navigator.clipboard.writeText(out)} className="text-xs text-gray-400 hover:text-white border border-gray-700 hover:border-gray-500 px-3 py-1.5 rounded-lg transition-colors">📋 Copy</button>}</div>
            <div className="flex-1 bg-gray-950 rounded-xl p-5 border border-gray-800 overflow-auto">
              {out ? (
                <div className="text-sm leading-relaxed text-gray-200 whitespace-pre-wrap">
                  {out.split('\n').map((line, i) => {
                    if (line.startsWith('# ')) return <h1 key={i} className="text-2xl font-bold text-white mt-6 mb-3">{line.slice(2)}</h1>;
                    if (line.startsWith('## ')) return <h2 key={i} className="text-xl font-semibold text-orange-300 mt-5 mb-2">{line.slice(3)}</h2>;
                    if (line.startsWith('### ')) return <h3 key={i} className="text-lg font-semibold text-orange-200 mt-4 mb-2">{line.slice(4)}</h3>;
                    if (line.startsWith('- ')) return <li key={i} className="ml-4 text-gray-300">{line.slice(2)}</li>;
                    if (line.match(/^\d+\.\s/)) return <li key={i} className="ml-4 text-gray-300 list-decimal">{line.replace(/^\d+\.\s/, '')}</li>;
                    if (line.trim() === '') return <br key={i} />;
                    return <p key={i} className="text-gray-300">{line}</p>;
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-500 text-center py-16"><span className="text-5xl mb-4 opacity-20">🧠</span><p className="text-sm">Configure and click<br /><strong className="text-gray-400">Generate</strong></p></div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
