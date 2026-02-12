
import React, { useState, useEffect, useCallback } from 'react';
import { fetchLatestResults, getWeeklyAnalysisAndSuggestions } from './services/geminiService';
import { DrawResult, Suggestion, WeeklyAnalysis, GroundingSource } from './types';
import { getAnimalByNumber } from './constants';

const App: React.FC = () => {
  const [results, setResults] = useState<DrawResult[]>([]);
  const [sources, setSources] = useState<GroundingSource[]>([]);
  const [analysis, setAnalysis] = useState<WeeklyAnalysis | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'today' | 'analysis' | 'tips'>('today');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { results: fetchedResults, sources: fetchedSources } = await fetchLatestResults();
      
      if (!fetchedResults || fetchedResults.length === 0) {
        setError("Não conseguimos encontrar resultados recentes de São Paulo. Isso pode acontecer se os sites de resultados estiverem fora do ar ou se as extrações de hoje ainda não começaram.");
        setResults([]);
        setSources([]);
      } else {
        setResults(fetchedResults);
        setSources(fetchedSources);
        const { analysis: fetchedAnalysis, suggestions: fetchedSuggestions } = await getWeeklyAnalysisAndSuggestions(fetchedResults);
        setAnalysis(fetchedAnalysis);
        setSuggestions(fetchedSuggestions);
      }
    } catch (err) {
      setError("Erro ao conectar com o serviço de busca. Verifique sua conexão e tente novamente.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="min-h-screen flex flex-col pb-20 md:pb-0 bg-slate-50">
      {/* Dynamic Header */}
      <header className="bg-gradient-to-r from-emerald-950 to-emerald-800 text-white p-5 shadow-2xl sticky top-0 z-50 border-b border-emerald-700/50">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex flex-col">
            <div className="flex items-center gap-3">
              <div className="bg-yellow-400 p-1.5 rounded-lg shadow-inner">
                <i className="fa-solid fa-paw text-emerald-950 text-xl"></i>
              </div>
              <h1 className="text-2xl font-black tracking-tighter uppercase italic">SP Bicho</h1>
            </div>
            <span className="text-[10px] text-emerald-300 font-black uppercase tracking-[0.25em] mt-1 ml-1">Monitor de Resultados</span>
          </div>
          <button 
            onClick={loadData}
            disabled={loading}
            className="w-12 h-12 flex items-center justify-center bg-white/10 rounded-2xl hover:bg-white/20 transition-all disabled:opacity-50 backdrop-blur-md border border-white/20 shadow-xl group"
          >
            <i className={`fa-solid fa-sync text-lg ${loading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-700'}`}></i>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 md:p-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-[65vh] gap-8">
            <div className="relative">
               <div className="animate-spin rounded-full h-24 w-24 border-t-4 border-b-4 border-emerald-900 shadow-2xl"></div>
               <i className="fa-solid fa-search absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-emerald-900/40 text-2xl"></i>
            </div>
            <div className="text-center">
              <p className="text-emerald-950 font-black text-xl uppercase tracking-widest mb-2">Escaneando São Paulo...</p>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Aguarde, buscando em múltiplas fontes</p>
            </div>
          </div>
        ) : error && results.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[65vh] text-center p-10 bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 mx-4">
            <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mb-8 shadow-inner">
              <i className="fa-solid fa-search-minus text-4xl text-red-400"></i>
            </div>
            <h3 className="text-2xl font-black text-slate-800 uppercase mb-4 tracking-tighter">Nenhum Registro Encontrado</h3>
            <p className="text-slate-500 max-w-sm text-sm font-semibold mb-10 leading-relaxed italic">
              "{error}"
            </p>
            <button 
              onClick={loadData}
              className="bg-emerald-900 text-white px-10 py-4 rounded-[1.5rem] font-black uppercase text-xs tracking-widest hover:bg-emerald-800 transition-all shadow-2xl shadow-emerald-900/20 active:scale-95"
            >
              Tentar Novamente
            </button>
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-5 duration-700">
            {activeTab === 'today' && (
              <section className="space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-2 bg-yellow-400 rounded-full"></div>
                    <div>
                      <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Resultados de SP</h2>
                      <p className="text-emerald-700 text-[10px] font-black uppercase tracking-widest">Exibindo extrações mais recentes</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 bg-emerald-100 text-emerald-900 px-5 py-2.5 rounded-2xl font-black text-xs border border-emerald-200 shadow-sm">
                    <i className="fa-solid fa-clock"></i>
                    Atualizado em {new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {results.map((res, idx) => (
                    <div key={idx} className="bg-white rounded-[2.5rem] shadow-xl overflow-hidden border border-slate-100 flex flex-col hover:border-emerald-300 transition-all group hover:-translate-y-1">
                      <div className="bg-slate-50/50 px-8 py-6 border-b border-slate-100 flex justify-between items-center group-hover:bg-emerald-50 transition-colors">
                        <div className="flex flex-col">
                          <span className="font-black text-emerald-950 uppercase tracking-tighter text-2xl">{res.drawName}</span>
                          <span className="text-[10px] text-emerald-600 font-black uppercase tracking-widest opacity-70">Loterias SP</span>
                        </div>
                        <div className="bg-white px-4 py-2 rounded-xl text-[11px] font-mono font-black text-emerald-800 border border-emerald-100 shadow-sm">
                          {res.date}
                        </div>
                      </div>
                      <div className="p-8 space-y-4">
                        {res.prizes.map((num, pIdx) => (
                          <div key={pIdx} className={`flex items-center justify-between p-4 rounded-3xl transition-all ${pIdx === 0 ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 shadow-lg scale-105' : 'hover:bg-slate-50 border border-transparent'}`}>
                            <div className="flex items-center gap-4">
                              <span className={`text-[10px] font-black w-7 h-7 flex items-center justify-center rounded-xl shadow-sm ${pIdx === 0 ? 'bg-yellow-400 text-yellow-950' : 'bg-slate-100 text-slate-400'}`}>
                                {pIdx + 1}º
                              </span>
                              <span className={`font-mono text-3xl font-black tracking-tighter ${pIdx === 0 ? 'text-emerald-950' : 'text-slate-700'}`}>
                                {num.padStart(4, '0')}
                              </span>
                            </div>
                            <div className="flex flex-col items-end">
                              <span className={`text-sm font-black uppercase tracking-tight ${pIdx === 0 ? 'text-orange-700' : 'text-emerald-800'}`}>
                                {getAnimalByNumber(num)}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[9px] text-slate-400 font-black uppercase">Grupo</span>
                                <span className="text-xs text-slate-800 font-black">{Math.ceil(parseInt(num.slice(-2) === '00' ? '100' : num.slice(-2)) / 4) || 25}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {sources.length > 0 && (
                  <div className="mt-16 p-8 bg-emerald-900 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                      <i className="fa-solid fa-globe text-9xl text-white"></i>
                    </div>
                    <p className="text-[11px] text-emerald-400 mb-6 uppercase font-black tracking-[0.4em] flex items-center gap-3">
                      <i className="fa-solid fa-satellite-dish animate-pulse"></i>
                      Fontes dos Resultados Encontradas:
                    </p>
                    <div className="flex flex-wrap gap-3 relative z-10">
                      {sources.map((source, sIdx) => (
                        <a key={sIdx} href={source.uri} target="_blank" rel="noopener noreferrer" className="text-[10px] bg-emerald-800/50 text-emerald-100 px-5 py-3 rounded-2xl border border-emerald-700 hover:bg-emerald-100 hover:text-emerald-950 transition-all flex items-center gap-3 font-black uppercase shadow-lg">
                          <i className="fa-solid fa-link text-xs"></i>
                          {source.title.substring(0, 30)}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {activeTab === 'analysis' && analysis && (
              <section className="space-y-10">
                <div className="flex items-center gap-5">
                  <h2 className="text-4xl font-black text-emerald-950 uppercase italic tracking-tighter">Raio-X</h2>
                  <div className="h-[3px] flex-1 bg-gradient-to-r from-emerald-950/30 to-transparent rounded-full"></div>
                </div>
                
                <div className="bg-white p-10 rounded-[3.5rem] shadow-2xl border border-slate-100 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-50 rounded-full blur-3xl opacity-60"></div>
                  <div className="relative z-10 flex flex-col md:flex-row gap-10 items-center">
                    <div className="bg-emerald-950 p-8 rounded-[2.5rem] shadow-2xl border border-emerald-800 rotate-3 group hover:rotate-0 transition-transform duration-500">
                      <i className="fa-solid fa-brain text-5xl text-yellow-400"></i>
                    </div>
                    <div>
                      <h3 className="font-black text-emerald-900 uppercase tracking-[0.3em] text-xs mb-4">Análise Baseada nos Dados</h3>
                      <p className="text-slate-700 text-2xl leading-snug font-bold italic">"{analysis.summary}"</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-slate-50 relative group">
                    <div className="absolute top-0 left-0 w-full h-3 bg-orange-400 rounded-t-[3rem]"></div>
                    <h3 className="font-black text-slate-900 mb-10 flex items-center gap-4 uppercase tracking-widest text-sm">
                      <i className="fa-solid fa-fire text-orange-500"></i>
                      Animais Frequentes (SP)
                    </h3>
                    <div className="space-y-8">
                      {analysis.mostFrequentAnimals.map((item, iIdx) => (
                        <div key={iIdx} className="space-y-3">
                          <div className="flex justify-between items-center px-2">
                            <span className="font-black text-emerald-950 uppercase text-xs tracking-widest">{item.name}</span>
                            <span className="text-[10px] font-black text-orange-600 bg-orange-50 px-3 py-1 rounded-full">{item.count} Vezes</span>
                          </div>
                          <div className="h-4 bg-slate-100 rounded-full overflow-hidden p-1 shadow-inner">
                            <div 
                              className="h-full bg-gradient-to-r from-orange-400 to-red-500 rounded-full transition-all duration-1000 shadow-md" 
                              style={{ width: `${Math.min(100, (item.count / 10) * 100)}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-slate-50 relative">
                    <div className="absolute top-0 left-0 w-full h-3 bg-blue-500 rounded-t-[3rem]"></div>
                    <h3 className="font-black text-slate-900 mb-10 flex items-center gap-4 uppercase tracking-widest text-sm">
                      <i className="fa-solid fa-hourglass-half text-blue-500"></i>
                      Animais Atrasados
                    </h3>
                    <div className="flex flex-wrap gap-4">
                      {analysis.latelyMissingAnimals.map((animal, aIdx) => (
                        <div key={aIdx} className="bg-blue-50 text-blue-900 px-6 py-4 rounded-[1.5rem] text-xs font-black uppercase border border-blue-100 shadow-sm hover:scale-110 transition-transform cursor-default flex items-center gap-2">
                          <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                          {animal}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {activeTab === 'tips' && (
              <section className="space-y-10">
                <div className="flex items-center gap-5">
                  <h2 className="text-4xl font-black text-emerald-950 uppercase italic tracking-tighter">Sugestões</h2>
                  <div className="h-[3px] flex-1 bg-gradient-to-r from-emerald-950/30 to-transparent rounded-full"></div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                  {suggestions.map((tip, tIdx) => (
                    <div key={tIdx} className="bg-white rounded-[3.5rem] shadow-2xl border border-slate-100 p-12 flex flex-col items-center text-center relative overflow-hidden group hover:shadow-emerald-900/10 transition-all duration-500 hover:-translate-y-2">
                      <div className="absolute top-0 left-0 w-full h-4 bg-emerald-950"></div>
                      <div className="absolute -bottom-16 -right-16 p-16 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity pointer-events-none">
                        <i className="fa-solid fa-clover text-[15rem] text-emerald-950 rotate-12"></i>
                      </div>
                      
                      <span className="text-[11px] font-black uppercase tracking-[0.4em] text-emerald-700 mb-8 bg-emerald-50 px-8 py-3 rounded-full border border-emerald-100 shadow-inner">
                        {tip.type}
                      </span>
                      
                      <div className="text-6xl font-mono font-black text-slate-900 mb-6 tracking-tighter bg-slate-50 w-full py-10 rounded-[2.5rem] border border-slate-100 shadow-inner relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-b from-white/80 to-transparent pointer-events-none"></div>
                        {tip.value}
                      </div>
                      
                      {tip.animal && (
                        <div className="bg-emerald-950 text-white px-8 py-3 rounded-2xl text-[11px] font-black uppercase mb-10 shadow-2xl shadow-emerald-900/40 tracking-[0.2em]">
                          {tip.animal}
                        </div>
                      )}
                      
                      <div className="text-xs text-slate-500 leading-relaxed font-bold italic px-4 opacity-70">
                        "{tip.reasoning}"
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      {/* Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-2xl border-t border-slate-100 p-5 flex justify-around md:hidden z-50 shadow-[0_-20px_40px_-15px_rgba(0,0,0,0.15)] rounded-t-[3rem]">
        <button 
          onClick={() => setActiveTab('today')}
          className={`flex flex-col items-center gap-2 px-8 py-3 rounded-3xl transition-all duration-500 ${activeTab === 'today' ? 'text-emerald-950 bg-emerald-100 shadow-lg font-black scale-110' : 'text-slate-300 font-bold opacity-60'}`}
        >
          <i className="fa-solid fa-th-list text-xl"></i>
          <span className="text-[8px] uppercase font-black tracking-widest">Painel</span>
        </button>
        <button 
          onClick={() => setActiveTab('analysis')}
          className={`flex flex-col items-center gap-2 px-8 py-3 rounded-3xl transition-all duration-500 ${activeTab === 'analysis' ? 'text-emerald-950 bg-emerald-100 shadow-lg font-black scale-110' : 'text-slate-300 font-bold opacity-60'}`}
        >
          <i className="fa-solid fa-chart-bar text-xl"></i>
          <span className="text-[8px] uppercase font-black tracking-widest">Estatística</span>
        </button>
        <button 
          onClick={() => setActiveTab('tips')}
          className={`flex flex-col items-center gap-2 px-8 py-3 rounded-3xl transition-all duration-500 ${activeTab === 'tips' ? 'text-emerald-950 bg-emerald-100 shadow-lg font-black scale-110' : 'text-slate-300 font-bold opacity-60'}`}
        >
          <i className="fa-solid fa-magic text-xl"></i>
          <span className="text-[8px] uppercase font-black tracking-widest">Sugestões</span>
        </button>
      </nav>

      <footer className="text-center p-16 text-slate-300 text-[10px] mt-auto font-black uppercase tracking-[0.5em]">
        <p>© {new Date().getFullYear()} Bicho SP Inteligente • Scanner de Resultados Ativo</p>
      </footer>
    </div>
  );
};

export default App;
