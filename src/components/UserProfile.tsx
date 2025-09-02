import React, { useState } from 'react';
import { User, LogOut, Settings, Shield } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export const UserProfile: React.FC = () => {
  const { user, logout, getRegisteredUsers } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showUsersList, setShowUsersList] = useState(false);

  if (!user) return null;

  const registeredUsers = getRegisteredUsers();

  const handleLogout = () => {
    logout();
    setShowDropdown(false);
    // Принудно освежи страницу да би се вратио на login
    window.location.reload();
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center gap-2 bg-white border border-gray-300 rounded-md px-3 py-2 hover:bg-gray-50 transition-colors"
      >
        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
          <User className="text-blue-600" size={16} />
        </div>
        <div className="text-left">
          <div className="text-sm font-medium text-gray-800">{user.ime}</div>
          <div className="text-xs text-gray-500">{user.email}</div>
        </div>
        {user.role === 'admin' && (
          <Shield className="text-orange-500" size={16} title="Администратор" />
        )}
      </button>

      {showDropdown && (
        <div className="absolute right-0 mt-2 w-64 bg-white border border-gray-200 rounded-md shadow-lg z-50">
          <div className="p-3 border-b border-gray-200">
            <div className="font-medium text-gray-800">{user.ime}</div>
            <div className="text-sm text-gray-500">{user.email}</div>
            <div className="text-xs text-gray-400 mt-1">
              {user.role === 'admin' ? 'Администратор' : 'Свештеник'}
            </div>
          </div>

          <div className="py-2">
            {user.role === 'admin' && (
              <button
                onClick={() => {
                  setShowUsersList(true);
                  setShowDropdown(false);
                }}
                className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
              >
                <Settings size={16} />
                Управљај корисницима ({registeredUsers.length})
              </button>
            )}
            
            <button
              onClick={handleLogout}
              className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
            >
              <LogOut size={16} />
              Одјави се
            </button>
          </div>
        </div>
      )}

      {/* Users List Modal */}
      {showUsersList && user.role === 'admin' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-800">
                  Регистровани корисници
                </h3>
                <button
                  onClick={() => setShowUsersList(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
            </div>
            
            <div className="p-4 max-h-96 overflow-y-auto">
              {registeredUsers.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  Нема регистрованих корисника
                </p>
              ) : (
                <div className="space-y-3">
                  {registeredUsers.map(regUser => (
                    <div key={regUser.id} className="border border-gray-200 rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-gray-800 flex items-center gap-2">
                            {regUser.ime}
                            {regUser.role === 'admin' && (
                              <Shield className="text-orange-500" size={14} />
                            )}
                          </div>
                          <div className="text-sm text-gray-500">{regUser.email}</div>
                          <div className="text-xs text-gray-400">
                            Регистрован: {new Date(regUser.registeredAt).toLocaleDateString('sr-RS')}
                          </div>
                        </div>
                        <div className={`px-2 py-1 rounded text-xs font-medium ${
                          regUser.active 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {regUser.active ? 'Активан' : 'Неактиван'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};