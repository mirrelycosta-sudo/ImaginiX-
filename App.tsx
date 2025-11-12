import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Chatbot from './components/Chatbot';
import ImageGenerator from './components/ImageGenerator';
import ImageEditor from './components/ImageEditor';
import ImageAnalyzer from './components/ImageAnalyzer';
import QuickText from './components/QuickText';
import AuthForm from './components/AuthForm'; // Novo
import AdminPanel from './components/AdminPanel'; // Novo
import { AuthProvider } from './contexts/AuthContext'; // Novo
import ProtectedRoute from './components/ProtectedRoute'; // Novo
// Removendo o import de js-base64 aqui, pois será importado diretamente no authService.ts
// import { decode, encode } from 'js-base64';

// Removendo o HACK global de btoa e atob, pois authService.ts agora importa `encode` diretamente.
// if (typeof window !== 'undefined') {
//   (window as any).btoa = (str: string) => encode(str);
//   (window as any).atob = (str: string) => decode(str);
// }


const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider> {/* Envolve toda a aplicação com o provedor de autenticação */}
        <Layout>
          <Routes>
            <Route path="/login" element={<AuthForm />} />
            <Route path="/register" element={<AuthForm isRegister={true} />} /> {/* Pode ter um prop para indicar registro */}

            {/* Rotas acessíveis por todos, mesmo não logados ou não aprovados */}
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />

            {/* Rotas protegidas que exigem login. A verificação de `isApproved` é feita dentro de cada componente. */}
            <Route
              path="/chatbot"
              element={
                <ProtectedRoute>
                  <Chatbot />
                </ProtectedRoute>
              }
            />
            <Route
              path="/generate-image"
              element={
                <ProtectedRoute>
                  <ImageGenerator />
                </ProtectedRoute>
              }
            />
            <Route
              path="/edit-image"
              element={
                <ProtectedRoute>
                  <ImageEditor />
                </ProtectedRoute>
              }
            />
            <Route
              path="/analyze-image"
              element={
                <ProtectedRoute>
                  <ImageAnalyzer />
                </ProtectedRoute>
              }
            />
            <Route
              path="/quick-text"
              element={
                <ProtectedRoute>
                  <QuickText />
                </ProtectedRoute>
              }
            />

            {/* Rota protegida que exige ser administrador */}
            <Route
              path="/admin-panel"
              element={
                <ProtectedRoute requiresAdmin>
                  <AdminPanel />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Layout>
      </AuthProvider>
    </Router>
  );
};

export default App;