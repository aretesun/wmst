import React, { useState, useRef, useEffect } from 'react';
import { getMedicationInfo } from '../services/geminiService';
import type { AiResponseData } from '../types';

// --- ICONS ---
const SparklesIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path fillRule="evenodd" d="M9 4.5a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 9 4.5Zm6.303 3.303a.75.75 0 0 0-1.06-1.06l-1.061 1.06a.75.75 0 0 0 1.06 1.06l1.06-1.06ZM12 1.5a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 12 1.5ZM17.25 9a.75.75 0 0 0 1.5 0h-1.5ZM21 12a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1 0-1.5h1.5A.75.75 0 0 1 21 12ZM15.303 15.303a.75.75 0 0 0 1.06-1.06l-1.06-1.061a.75.75 0 0 0-1.06 1.06l1.06 1.06ZM12 22.5a.75.75 0 0 1-.75-.75v-1.5a.75.75 0 0 1 1.5 0v1.5a.75.75 0 0 1-.75-.75ZM4.5 12a.75.75 0 0 0-1.5 0h1.5ZM3 12a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 0 1.5h-1.5A.75.75 0 0 1 3 12Zm1.697 4.303a.75.75 0 0 0 1.06 1.06l1.06-1.06a.75.75 0 1 0-1.06-1.06l-1.06 1.06Zm6.303 3.303a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5a.75.75 0 0 1 .75-.75Zm3.375-7.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Z" clipRule="evenodd" /></svg>);
const PillIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 mr-2 opacity-80"><path d="M10.75 4.75a.75.75 0 0 0-1.5 0v2.5h-2.5a.75.75 0 0 0 0 1.5h2.5v2.5a.75.75 0 0 0 1.5 0v-2.5h2.5a.75.75 0 0 0 0-1.5h-2.5v-2.5Z" /><path fillRule="evenodd" d="M.866 12.85A9.25 9.25 0 0 1 10 1.5a1.5 1.5 0 0 1 1.5 1.5v5.25a.75.75 0 0 1-1.5 0V3.34a7.75 7.75 0 0 0-7.375 6.642 7.64 7.64 0 0 0 .54 2.87.75.75 0 0 1-1.4.524 9.14 9.14 0 0 1-.539-3.525Z" clipRule="evenodd" /></svg>);
const LightbulbIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 mr-2 opacity-80"><path d="M10 2a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 10 2ZM10 15a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 10 15ZM10 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM15.657 5.404a.75.75 0 1 0-1.06-1.06l-1.061 1.06a.75.75 0 0 0 1.06 1.06l1.06-1.06ZM6.464 14.596a.75.75 0 1 0-1.06-1.06l-1.06 1.06a.75.75 0 0 0 1.06 1.06l1.06-1.06ZM18 10a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1 0-1.5h1.5A.75.75 0 0 1 18 10ZM5 10a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1 0-1.5h1.5A.75.75 0 0 1 5 10ZM14.596 6.464a.75.75 0 1 0-1.06-1.06l-1.06 1.06a.75.75 0 0 0 1.06 1.06l1.06-1.06ZM5.404 15.657a.75.75 0 1 0-1.06-1.06l-1.06 1.06a.75.75 0 0 0 1.06 1.06l1.06-1.06Z" /></svg>);
const BeakerIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 mr-2 opacity-80"><path fillRule="evenodd" d="M10 2a.75.75 0 0 1 .75.75v.518A12.984 12.984 0 0 1 12.83 6.326l.462.462c.266.266.454.58.568.924a2.5 2.5 0 1 1-4.72 0 1.99 1.99 0 0 1 .568-.924l.462-.462A12.984 12.984 0 0 1 9.25 3.268V2.75A.75.75 0 0 1 10 2ZM5.115 7.153a.75.75 0 0 1 .166-1.037 11.485 11.485 0 0 1 9.438 0 .75.75 0 0 1 .166 1.037l-.828 1.38c-.378.63-.94.967-1.536.967H7.495c-.596 0-1.158-.337-1.536-.967l-.828-1.38Z" clipRule="evenodd" /></svg>);
const WarningIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 mr-2"><path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495ZM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5Zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" /></svg>);
const NoSymbolIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 mr-2 opacity-80 text-rose-400"><path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22Z" clipRule="evenodd" /></svg>);
const AiIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-12 h-12 text-emerald-400 opacity-20"><path fillRule="evenodd" d="M8.25 6.75a3.75 3.75 0 1 1 7.5 0 3.75 3.75 0 0 1-7.5 0ZM15.75 9.75a.75.75 0 0 0 1.5 0V8.25a.75.75 0 0 0-1.5 0v1.5ZM4.5 9.75A.75.75 0 0 1 3 9.75V8.25a.75.75 0 0 1 1.5 0v1.5Z" clipRule="evenodd" /><path d="M5.25 12a.75.75 0 0 0-1.5 0v.75a.75.75 0 0 0 1.5 0v-.75Z" /><path d="M18 12.75a.75.75 0 0 1 .75-.75h.75a.75.75 0 0 1 0 1.5h-.75a.75.75 0 0 1-.75-.75Z" /><path fillRule="evenodd" d="M12 1.5c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 1.5 12 1.5ZM6.375 14.25a.75.75 0 0 0-1.5 0v.75c0 1.129.356 2.186 1.001 3.031a.75.75 0 1 0 1.2-0.918 4.126 4.126 0 0 1-.701-2.113v-.75ZM18.75 15v-.75a.75.75 0 0 0-1.5 0v.75c0 .769-.235 1.506-.701 2.113a.75.75 0 0 0 1.2 0.918c.645-.845 1.001-1.902 1.001-3.031Z" clipRule="evenodd" /></svg>);

// --- SUB-COMPONENTS ---

const LoadingState: React.FC = () => {
    const messages = [ "AI가 증상을 분석하고 있습니다...", "관련 의약품 정보를 찾고 있습니다...", "거의 다 됐습니다. 잠시만 기다려주세요..." ];
    const [message, setMessage] = useState(messages[0]);

    useEffect(() => {
        let index = 0;
        const intervalId = setInterval(() => {
            index = (index + 1) % messages.length;
            setMessage(messages[index]);
        }, 2500);
        return () => clearInterval(intervalId);
    }, []);

    return (
        <div className="text-center text-slate-400 flex flex-col items-center justify-center space-y-4 transition-opacity duration-300">
            <div className="relative w-16 h-16">
                <div className="absolute inset-0 border-4 border-emerald-500/20 rounded-full"></div>
                <div className="absolute inset-0 border-t-4 border-emerald-500 rounded-full animate-spin"></div>
            </div>
            <p className="font-medium text-slate-300">{message}</p>
        </div>
    );
};

const ResultDisplay: React.FC<{ data: AiResponseData }> = ({ data }) => {
    const isError = data.symptomSummary === "오류 발생";

    return (
        <div className="space-y-6 animate-fade-in overflow-y-auto max-h-[calc(100vh-400px)] p-1">
            {!isError && (
                <>
                    <div>
                        <h2 className="text-xl font-bold text-slate-200 mb-2">증상 요약</h2>
                        <p className="text-slate-400 bg-slate-700/50 p-3 rounded-lg">{data.symptomSummary}</p>
                    </div>
                    
                    {data.recommendations.map((rec, index) => (
                        <div key={index} className="bg-slate-700/50 p-4 rounded-lg border border-slate-600/50">
                            <h3 className="text-lg font-semibold text-emerald-400 mb-3">{rec.symptom} 완화</h3>
                            <div className="space-y-4 text-sm">
                                <div className="flex items-start">
                                <LightbulbIcon />
                                    <div>
                                        <h4 className="font-semibold text-slate-300">도움이 되는 성분</h4>
                                        <p className="text-slate-400">{rec.ingredient}</p>
                                    </div>
                                </div>
                                <div className="flex items-start">
                                <BeakerIcon />
                                    <div>
                                        <h4 className="font-semibold text-slate-300">어떻게 작용하나요?</h4>
                                        <p className="text-slate-400">{rec.mechanism}</p>
                                    </div>
                                </div>
                                <div className="flex items-start">
                                    <PillIcon />
                                    <div>
                                        <h4 className="font-semibold text-slate-300">관련 제품 예시 (성분 함량)</h4>
                                        <ul className="list-disc list-inside text-slate-400 space-y-1 mt-1">
                                            {rec.productDetails.map(p => <li key={p.name}><span className="font-medium text-slate-300">{p.name}</span>: {p.strength}</li>)}
                                        </ul>
                                    </div>
                                </div>
                                {rec.interactions && rec.interactions.length > 0 && (
                                     <div className="flex items-start pt-2 border-t border-slate-600/50">
                                        <NoSymbolIcon />
                                        <div>
                                            <h4 className="font-semibold text-rose-300">함께 복용 시 주의해야 할 성분</h4>
                                            <ul className="list-disc list-inside text-slate-400 space-y-1 mt-1">
                                                {rec.interactions.map((interaction, i) => <li key={i}>{interaction}</li>)}
                                            </ul>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </>
            )}

            {data.warnings && data.warnings.length > 0 && (
                 <div className="bg-amber-900/30 border border-amber-600/50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold text-amber-400 mb-3 flex items-center"><WarningIcon /> {isError ? '오류 안내' : '가장 중요한 주의사항'}</h3>
                    <ul className="space-y-2 text-amber-200/80 list-disc list-inside text-sm">
                        {data.warnings.map((warn, index) => <li key={index}>{warn}</li>)}
                    </ul>
                </div>
            )}
        </div>
    );
};

const InitialState: React.FC = () => (
    <div className="text-center text-slate-500 flex flex-col items-center justify-center h-full">
        <AiIcon />
        <p className="mt-4 font-medium text-slate-400">AI가 증상을 분석하고 약품 정보를 알려드려요.</p>
        <p className="text-sm">위 입력창에 증상을 설명해주세요.</p>
    </div>
);

// --- MAIN COMPONENT ---
const ChatInterface: React.FC = () => {
    const [symptoms, setSymptoms] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<AiResponseData | null>(null);
    const [error, setError] = useState<string | null>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const resultRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            textarea.style.height = `${textarea.scrollHeight}px`;
        }
    }, [symptoms]);
    
    useEffect(() => {
        if(isLoading || result || error) {
            resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, [isLoading, result, error]);

    const handleExampleClick = (exampleText: string) => {
        setSymptoms(exampleText);
        textareaRef.current?.focus();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!symptoms.trim() || isLoading) return;

        setIsLoading(true);
        setResult(null);
        setError(null);

        try {
            const data = await getMedicationInfo(symptoms);
            setResult(data);
        } catch (err) {
            setError('알 수 없는 오류가 발생했습니다. 네트워크 연결을 확인하고 잠시 후 다시 시도해주세요.');
            setResult(null);
        } finally {
            setIsLoading(false);
        }
    };
    
    const exampleSymptoms = ['목이 아프고 열이 나요.', '두통이랑 콧물이 심해요.', '근육통이랑 오한이 있어요.'];

    return (
        <div className="flex flex-col h-full max-w-4xl mx-auto p-4 md:p-6 space-y-6">
            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl">
                <form onSubmit={handleSubmit}>
                    <label htmlFor="symptom-input" className="block text-lg font-medium text-slate-300 mb-3">어떤 증상이 있으신가요?</label>
                    <textarea
                        id="symptom-input"
                        ref={textareaRef}
                        value={symptoms}
                        onChange={(e) => setSymptoms(e.target.value)}
                        placeholder="예: 목이 칼칼하고, 열이 38도 정도 나고, 온몸이 쑤셔요."
                        className="w-full bg-slate-700/50 rounded-lg p-3 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none transition-all duration-200"
                        rows={2}
                        disabled={isLoading}
                    />
                    <div className="mt-3 flex flex-wrap gap-2">
                        {exampleSymptoms.map(ex => (
                            <button type="button" key={ex} onClick={() => handleExampleClick(ex)} className="bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm px-3 py-1.5 rounded-full transition-colors disabled:opacity-50" disabled={isLoading}>
                                {ex}
                            </button>
                        ))}
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading || !symptoms.trim()}
                        className="mt-4 w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-[1.02] disabled:scale-100"
                    >
                        <SparklesIcon />
                        AI 분석 요청하기
                    </button>
                </form>
            </div>

            <div ref={resultRef} className="flex-grow bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl min-h-[350px] flex flex-col justify-center">
                {isLoading && <LoadingState />}
                {!isLoading && error && <div className="text-center text-red-400 p-4 bg-red-900/20 rounded-lg">{error}</div>}
                {!isLoading && !error && result && <ResultDisplay data={result} />}
                {!isLoading && !error && !result && <InitialState />}
            </div>
        </div>
    );
};

export default ChatInterface;
