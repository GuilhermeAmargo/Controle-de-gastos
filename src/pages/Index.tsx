/**
 * Index - Página de redirecionamento.
 * Redireciona automaticamente para a página de Pessoas ao acessar a raiz.
 */
import { Navigate } from "react-router-dom";

const Index = () => <Navigate to="/pessoas" replace />;

export default Index;
