import './App.css'
import { CommentTree } from './components/CommentTree'

import { LucideProvider } from 'lucide-react'
import { useAuthContext } from './context/AuthContext';
import { Login } from './components/Login';
import { NavBar } from './components/NavBar';
import { useState } from 'react';
import { Register } from './components/Register';

type PageView = 'login' | 'register'

function App() {
  const { token } = useAuthContext();
  const [pageView, setPageView] = useState<PageView>('login');

  if (!token) {
    switch (pageView) {
      case 'login':
        return <Login onSwitchToRegister={() => setPageView('register')}/>;
      case 'register':
        return <Register onSwitchToLogin={() => setPageView('login')}/>;
    }
  }

  return (
    <LucideProvider size={16}>
      <div>
        <NavBar/>
        <CommentTree />
      </div>
    </LucideProvider>
  )
}

export default App
