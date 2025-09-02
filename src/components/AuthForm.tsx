import React, { useState } from 'react';
import { Church, Mail, User, LogIn, UserPlus, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

interface AuthFormProps {
  onClose?: () => void;
}

export const AuthForm: React.FC<AuthFormProps> = ({ onClose }) => {
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [formData, setFormData] = useState({
    ime: '',
    email: localStorage.getItem('rememberedEmail') || ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [rememberEmail, setRememberEmail] = useState(!!localStorage.getItem('rememberedEmail'));

  const { register, login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    try {
      let result;
      if (mode === 'register') {
        result = await register(formData.ime, formData.email);
      } else {
        result = await login(formData.email);
      }

      setMessage({
        type: result.success ? 'success' : 'error',
        text: result.message
      });

      if (result.success) {
        // Затвори форму након кратке паузе да корисник види поруку
        // Сачувај email ако је корисник то желео
        if (rememberEmail) {
          localStorage.setItem('rememberedEmail', formData.email);
        } else {
          localStorage.removeItem('rememberedEmail');
        }
        
        setTimeout(() => {
          onClose?.();
        }, 500);
      } else {
        // Ако није успешно, остани на форми да корисник види грешку
        console.log('Регистрација неуспешна:', result.message);
      }
    } catch (error) {
      console.error('Грешка при submit-у:', error);
      setMessage({
        type: 'error',
        text: 'Дошло је до неочекиване грешке'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const suggestedEmails = [
    'milenko@pobedonosac.rs',
    'radoje@pobedonosac.rs',
    'darjan@pobedonosac.rs',
    'sasa@pobedonosac.rs',
    'milorad@pobedonosac.rs',
    'dusan@pobedonosac.rs',
    'uros@pobedonosac.rs',
    'samoilo@pobedonosac.rs'
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="p-6">
          {onClose && (
            <div className="flex justify-end mb-4">
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
          )}

          <div className="text-center mb-6">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <Church className="text-blue-600" size={32} />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Црквена општина Бор
            </h2>
            <p className="text-gray-600">
              {mode === 'register' ? 'Регистрација свештеника' : 'Пријава свештеника'}
            </p>
          </div>

          {message && (
            <div className={`mb-4 p-3 rounded-md ${
              message.type === 'success' 
                ? 'bg-green-50 border border-green-200 text-green-800' 
                : 'bg-red-50 border border-red-200 text-red-800'
            }`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Име и презиме
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    value={formData.ime}
                    onChange={(e) => setFormData(prev => ({ ...prev, ime: e.target.value }))}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="нпр. о. Миленко Петровић"
                    required
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email адреса
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="ime@pobedonosac.rs"
                  required
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Користите email адресу са доменом @pobedonosac.rs
              </p>
              
              {/* Remember Email Checkbox */}
              <div className="flex items-center mt-2">
                <input
                  type="checkbox"
                  id="rememberEmail"
                  checked={rememberEmail}
                  onChange={(e) => setRememberEmail(e.target.checked)}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                />
                <label htmlFor="rememberEmail" className="ml-2 text-sm text-gray-600">
                  Запамти email адресу
                </label>
              </div>
            </div>

            {mode === 'register' && (
              <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                <p className="text-sm text-blue-800 mb-2 font-medium">Предлог email адреса:</p>
                <div className="grid grid-cols-1 gap-1">
                  {suggestedEmails.slice(0, 4).map(email => (
                    <button
                      key={email}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, email }))}
                      className="text-xs text-blue-600 hover:text-blue-800 text-left hover:underline"
                    >
                      {email}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  {mode === 'register' ? <UserPlus size={20} /> : <LogIn size={20} />}
                  {mode === 'register' ? 'Региструј се' : 'Пријави се'}
                </>
              )}
            </button>
          </form>

          <div className="mt-4 text-center">
            <button
              onClick={() => {
                setMode(mode === 'register' ? 'login' : 'register');
                setMessage(null);
                // Задржи email ако је запамћен
                setFormData({ 
                  ime: '', 
                  email: localStorage.getItem('rememberedEmail') || '' 
                });
              }}
              className="text-blue-600 hover:text-blue-800 text-sm"
            >
              {mode === 'register' 
                ? 'Већ имате налог? Пријавите се' 
                : 'Немате налог? Региструјте се'
              }
            </button>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="text-xs text-gray-500 text-center">
              <p className="mb-1">
                <strong>Напомена:</strong> Апликација ће бити хостована на
              </p>
              <p className="font-mono text-blue-600">pobedonosac.rs</p>
              <p className="mt-1">
                Email адресе ће бити креиране на том домену
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};