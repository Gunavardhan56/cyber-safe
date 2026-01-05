import { Shield, Lock } from 'lucide-react';

const Splash = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-green-50">
      <div className="text-center fade-in">
        <div className="relative inline-block mb-6">
          <div className="absolute inset-0 bg-blue-500 blur-3xl opacity-20 animate-pulse"></div>
          <div className="relative bg-white rounded-3xl p-6 shadow-2xl border border-blue-100">
            <Shield className="w-16 h-16 text-blue-600 mx-auto" strokeWidth={1.5} />
            <Lock className="w-6 h-6 text-green-600 absolute -bottom-1 -right-1" />
          </div>
        </div>
        
        <h1 className="text-4xl font-bold text-gray-900 mb-3 tracking-tight">
          CyberSafe Bridge
        </h1>
        
        <p className="text-lg text-gray-600 max-w-md mx-auto leading-relaxed">
          Report cyber incidents clearly.<br/>
          Get guided support. Stay calm.
        </p>
        
        <div className="mt-8 flex items-center justify-center gap-2">
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
      </div>
    </div>
  );
};

export default Splash;
