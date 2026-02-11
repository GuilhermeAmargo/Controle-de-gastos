/**
 * App - Componente raiz da aplicação.
 * 
 * Configura:
 * - React Query para gerenciamento de estado servidor
 * - React Router com layout de sidebar e rotas para cada seção
 * - Providers de UI (tooltips, toasts)
 */
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AppLayout from "@/components/AppLayout";
import Index from "./pages/Index";
import PessoasPage from "./pages/PessoasPage";
import CategoriasPage from "./pages/CategoriasPage";
import TransacoesPage from "./pages/TransacoesPage";
import ResumoPessoasPage from "./pages/ResumoPessoasPage";
import ResumoCategoriasPage from "./pages/ResumoCategoriasPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Rota raiz redireciona para /pessoas */}
          <Route path="/" element={<Index />} />
          {/* Layout principal com sidebar */}
          <Route element={<AppLayout />}>
            <Route path="/pessoas" element={<PessoasPage />} />
            <Route path="/categorias" element={<CategoriasPage />} />
            <Route path="/transacoes" element={<TransacoesPage />} />
            <Route path="/resumo-pessoas" element={<ResumoPessoasPage />} />
            <Route path="/resumo-categorias" element={<ResumoCategoriasPage />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
