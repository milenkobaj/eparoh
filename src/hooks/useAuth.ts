import { useState, useEffect } from 'react';

export interface User {
  id: string;
  ime: string;
  email: string;
  role: 'priest' | 'admin';
  active: boolean;
  registeredAt: string;
}

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Учитај корисника из localStorage
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error('Грешка при учитавању корисника:', error);
        localStorage.removeItem('currentUser');
      }
    }
    setIsLoading(false);
  }, []);

  const register = async (ime: string, email: string): Promise<{ success: boolean; message: string }> => {
    try {
      // Провери да ли је email са правим доменом
      if (!email.endsWith('@pobedonosac.rs')) {
        return {
          success: false,
          message: 'Молимо користите email адресу са доменом @pobedonosac.rs'
        };
      }

      // Провери да ли корисник већ постоји
      const existingUsers = getRegisteredUsers();
      const userExists = existingUsers.some(u => u.email === email);
      
      if (userExists) {
        return {
          success: false,
          message: 'Корисник са овим email-ом већ постоји'
        };
      }

      // Креирај новог корисника
      const newUser: User = {
        id: Date.now().toString(),
        ime,
        email,
        role: email === 'milenko@pobedonosac.rs' ? 'admin' : 'priest',
        active: true,
        registeredAt: new Date().toISOString()
      };

      // Сачувај у листу регистрованих корисника
      const updatedUsers = [...existingUsers, newUser];
      localStorage.setItem('registeredUsers', JSON.stringify(updatedUsers));

      // Аутоматски пријави корисника
      setUser(newUser);
      localStorage.setItem('currentUser', JSON.stringify(newUser));
      
      console.log('Корисник успешно регистрован:', newUser);

      return {
        success: true,
        message: 'Успешно сте се регистровали!'
      };
    } catch (error) {
      console.error('Грешка при регистрацији:', error);
      return {
        success: false,
        message: 'Дошло је до грешке при регистрацији'
      };
    }
  };

  const login = async (email: string): Promise<{ success: boolean; message: string }> => {
    try {
      const registeredUsers = getRegisteredUsers();
      const foundUser = registeredUsers.find(u => u.email === email && u.active);

      if (!foundUser) {
        return {
          success: false,
          message: 'Корисник није пронађен или није активан'
        };
      }

      setUser(foundUser);
      localStorage.setItem('currentUser', JSON.stringify(foundUser));

      return {
        success: true,
        message: 'Успешно сте се пријавили!'
      };
    } catch (error) {
      console.error('Грешка при пријави:', error);
      return {
        success: false,
        message: 'Дошло је до грешке при пријави'
      };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('currentUser');
  };

  const getRegisteredUsers = (): User[] => {
    try {
      const users = localStorage.getItem('registeredUsers');
      return users ? JSON.parse(users) : [];
    } catch (error) {
      console.error('Грешка при учитавању корисника:', error);
      return [];
    }
  };

  return {
    user,
    isLoading,
    register,
    login,
    logout,
    getRegisteredUsers,
    isAuthenticated: !!user
  };
};