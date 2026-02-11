/**
 * ResumoCategoriasPage - Consulta de totais por categoria (opcional).
 * 
 * Exibe uma tabela com todas as categorias cadastradas mostrando:
 * - Total de receitas por categoria
 * - Total de despesas por categoria
 * - Saldo (receita - despesa) por categoria
 * 
 * Ao final, exibe os totais gerais consolidados de todas as categorias.
 */
import { useMemo } from "react";
import { useCategorias } from "@/hooks/useCategorias";
import { useTransacoes } from "@/hooks/useTransacoes";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter,
} from "@/components/ui/table";

const ResumoCategoriasPage = () => {
  const { categorias, isLoading: loadingCat } = useCategorias();
  const { transacoes, isLoading: loadingTrans } = useTransacoes();

  const fmt = (v: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

  /**
   * Calcula totais por categoria:
   * Para cada categoria, soma receitas e despesas das transações associadas.
   */
  const resumo = useMemo(() => {
    return categorias.map((c) => {
      const trans = transacoes.filter((t) => t.categoria_id === c.id);
      const receitas = trans
        .filter((t) => t.tipo === "receita")
        .reduce((sum, t) => sum + Number(t.valor), 0);
      const despesas = trans
        .filter((t) => t.tipo === "despesa")
        .reduce((sum, t) => sum + Number(t.valor), 0);
      return { ...c, receitas, despesas, saldo: receitas - despesas };
    });
  }, [categorias, transacoes]);

  const totais = useMemo(() => {
    return resumo.reduce(
      (acc, r) => ({
        receitas: acc.receitas + r.receitas,
        despesas: acc.despesas + r.despesas,
        saldo: acc.saldo + r.saldo,
      }),
      { receitas: 0, despesas: 0, saldo: 0 }
    );
  }, [resumo]);

  const isLoading = loadingCat || loadingTrans;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Totais por Categoria</h2>
        <p className="text-muted-foreground text-sm">
          Resumo financeiro agrupado por categoria.
        </p>
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Categoria</TableHead>
              <TableHead className="w-28">Finalidade</TableHead>
              <TableHead className="text-right">Receitas</TableHead>
              <TableHead className="text-right">Despesas</TableHead>
              <TableHead className="text-right">Saldo</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  Carregando...
                </TableCell>
              </TableRow>
            ) : resumo.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  Nenhuma categoria cadastrada.
                </TableCell>
              </TableRow>
            ) : (
              resumo.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.descricao}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="text-xs">
                      {r.finalidade === "ambas"
                        ? "Ambas"
                        : r.finalidade === "receita"
                        ? "Receita"
                        : "Despesa"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono text-receita">
                    {fmt(r.receitas)}
                  </TableCell>
                  <TableCell className="text-right font-mono text-despesa">
                    {fmt(r.despesas)}
                  </TableCell>
                  <TableCell
                    className={`text-right font-mono font-semibold ${
                      r.saldo >= 0 ? "text-receita" : "text-despesa"
                    }`}
                  >
                    {fmt(r.saldo)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
          {resumo.length > 0 && (
            <TableFooter>
              <TableRow className="font-bold">
                <TableCell colSpan={2}>Total Geral</TableCell>
                <TableCell className="text-right font-mono text-receita">
                  {fmt(totais.receitas)}
                </TableCell>
                <TableCell className="text-right font-mono text-despesa">
                  {fmt(totais.despesas)}
                </TableCell>
                <TableCell
                  className={`text-right font-mono ${
                    totais.saldo >= 0 ? "text-receita" : "text-despesa"
                  }`}
                >
                  {fmt(totais.saldo)}
                </TableCell>
              </TableRow>
            </TableFooter>
          )}
        </Table>
      </div>
    </div>
  );
};

export default ResumoCategoriasPage;
