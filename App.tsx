
import React from 'react';
import Header from './components/Header';
import ChatInterface from './components/ChatInterface';

const App: React.FC = () => {
  return (
    <div className="flex flex-col h-screen bg-slate-900 text-slate-200 font-sans">
      <Header />
      <main className="flex-grow overflow-hidden">
        <ChatInterface />
      </main>
      <footer className="text-center p-2 text-xs text-slate-500">
        <p>본 서비스에서 제공되는 정보는 참조용이며, 의학적 진단이나 처방을 대체할 수 없습니다. 약 복용 전 반드시 전문가와 상담하세요.</p>
      </footer>
    </div>
  );
};

export default App;
