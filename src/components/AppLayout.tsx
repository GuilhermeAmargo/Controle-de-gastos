/**
 * AppLayout - Layout principal da aplicação
 * Contém a sidebar de navegação lateral e o container principal de conteúdo.
 * A sidebar permite navegar entre as seções: Pessoas, Categorias, Transações e Resumos.
 */
import { NavLink, Outlet } from "react-router-dom";
import { Users, Tag, ArrowLeftRight, BarChart3, PieChart } from "lucide-react";

/** Links de navegação com ícone, label e rota */
const navItems = [
  { to: "/pessoas", label: "Pessoas", icon: Users },
  { to: "/categorias", label: "Categorias", icon: Tag },
  { to: "/transacoes", label: "Transações", icon: ArrowLeftRight },
  { to: "/resumo-pessoas", label: "Totais por Pessoa", icon: BarChart3 },
  { to: "/resumo-categorias", label: "Totais por Categoria", icon: PieChart },
];

const AppLayout = () => {
  return (
    <div className="flex min-h-screen">
      {/* Sidebar de navegação */}
      <aside className="w-64 bg-sidebar text-sidebar-foreground flex flex-col shrink-0">
        {/* Logo / Título do sistema */}
        <div className="p-6 border-b border-sidebar-border">
          <h1 className="text-lg font-bold text-sidebar-primary-foreground tracking-tight">
            💰 Controle de Gastos
          </h1>
          <p className="text-xs text-sidebar-foreground/60 mt-1">
            Gerenciamento Residencial
          </p>
        </div>

        {/* Links de navegação */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
                }`
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Conteúdo principal */}
      <main className="flex-1 p-8 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;
