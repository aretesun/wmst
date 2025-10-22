
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="text-center p-4 border-b border-slate-700 shadow-lg bg-slate-900/50 backdrop-blur-sm">
      <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-sky-400 text-transparent bg-clip-text">
        어떤 약 먹어?
      </h1>
      <p className="text-sm text-slate-400 mt-1">AI 헬스 정보 어시스턴트</p>
    </header>
  );
};

export default Header;
