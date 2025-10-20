import React, { useState, useCallback } from 'react';
import { AppState, QuizQuestion, SubscriptionPlan } from './types';
import Header from './components/Header';
import FileUpload from './components/FileUpload';
import SummaryView from './components/SummaryView';
import QuizView from './components/QuizView';
import StoreView from './components/StoreView';
import LoginView from './components/LoginView';
import { summarizeText, generateQuizQuestions } from './services/geminiService';
import { SparklesIcon } from './components/icons/SparklesIcon';
import LoadingSpinner from './components/LoadingSpinner';


const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [appState, setAppState] = useState<AppState>(AppState.UPLOAD);
  const [coins, setCoins] = useState<number>(15); // Start with some free coins
  const [pdfText, setPdfText] = useState<string>('');
  const [summary, setSummary] = useState<string>('');
  const [quiz, setQuiz] = useState<QuizQuestion[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    // Reset state on logout
    setAppState(AppState.UPLOAD);
    setCoins(15);
    setPdfText('');
    setSummary('');
    setQuiz([]);
    setError(null);
  };

  const handleFileToText = async (file: File) => {
    setError(null);
    // In a real app, use a library like pdf.js to extract text.
    // For this demo, we'll simulate it by reading the file as text.
    // This will only work for .txt files, but demonstrates the flow.
    if (file.size > 5000000) { // 5MB limit
      setError("حجم فایل نباید بیشتر از 5 مگابایت باشد.");
      return;
    }
    const text = await file.text();
    setPdfText(text);
    
    // Estimate cost
    const estimatedCost = 5;
    if (coins < estimatedCost) {
      setError(`برای خلاصه‌سازی حداقل به ${estimatedCost} سکه نیاز دارید. لطفا حساب خود را شارژ کنید.`);
      setAppState(AppState.STORE);
      return;
    }

    setAppState(AppState.SUMMARIZING);

    try {
      const generatedSummary = await summarizeText(text);
      setSummary(generatedSummary);
      setCoins(prev => prev - estimatedCost);
      setAppState(AppState.SUMMARY_REVIEW);
    } catch (e) {
      setError("خطایی در هنگام خلاصه‌سازی رخ داد. لطفا دوباره تلاش کنید.");
      setAppState(AppState.UPLOAD);
    }
  };

  const handleAcceptSummary = async () => {
    setError(null);
    const estimatedCost = 10;
    if (coins < estimatedCost) {
      setError(`برای ساخت آزمون به ${estimatedCost} سکه نیاز دارید. لطفا حساب خود را شارژ کنید.`);
      setAppState(AppState.STORE);
      return;
    }

    setAppState(AppState.GENERATING_QUIZ);
    try {
      const questions = await generateQuizQuestions(pdfText, 10);
      setQuiz(questions);
      setCoins(prev => prev - estimatedCost);
      setAppState(AppState.QUIZ);
    } catch (e) {
      setError("خطایی در هنگام ساخت آزمون رخ داد. لطفا دوباره تلاش کنید.");
      console.error(e);
      setAppState(AppState.SUMMARY_REVIEW);
    }
  };

  const handleRejectSummary = () => {
    setAppState(AppState.UPLOAD);
    setPdfText('');
    setSummary('');
  };

  const handleQuizFinish = () => {
    setAppState(AppState.UPLOAD);
    setPdfText('');
    setSummary('');
    setQuiz([]);
  };
  
  const handlePurchase = (plan: SubscriptionPlan) => {
    setCoins(prev => prev + plan.coins);
    setAppState(AppState.UPLOAD); // Go back to main screen after purchase
  };


  const renderContent = () => {
    switch (appState) {
      case AppState.UPLOAD:
        return <FileUpload onFileSelect={handleFileToText} />;
      case AppState.SUMMARIZING:
        return <div className="text-center p-8">
            <LoadingSpinner />
            <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">در حال خلاصه‌سازی متن... این فرآیند ممکن است چند لحظه طول بکشد.</p>
        </div>;
      case AppState.SUMMARY_REVIEW:
        return <SummaryView summary={summary} onAccept={handleAcceptSummary} onReject={handleRejectSummary} />;
      case AppState.GENERATING_QUIZ:
        return <div className="text-center p-8">
             <LoadingSpinner />
            <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">هوش مصنوعی در حال طرح سوالات آزمون است...</p>
        </div>;
      case AppState.QUIZ:
        return <QuizView questions={quiz} onFinish={handleQuizFinish} />;
      case AppState.STORE:
        return <StoreView onPurchase={handlePurchase} />;
      default:
        return <FileUpload onFileSelect={handleFileToText} />;
    }
  };

  if (!isAuthenticated) {
    return <LoginView onLoginClick={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200">
      <Header 
        coins={coins} 
        onStoreClick={() => setAppState(AppState.STORE)} 
        onHomeClick={() => setAppState(AppState.UPLOAD)}
        onLogoutClick={handleLogout}
      />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
            {error && (
                <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded-md" role="alert">
                    <p className="font-bold">خطا</p>
                    <p>{error}</p>
                </div>
            )}
            {renderContent()}
        </div>
      </main>
      <footer className="text-center py-6 border-t border-slate-200 dark:border-slate-700">
          <div className="flex justify-center items-center gap-2 text-slate-500">
            <SparklesIcon className="w-5 h-5" />
            <span>قدرت گرفته از هوش مصنوعی Gemini</span>
          </div>
      </footer>
    </div>
  );
};

export default App;