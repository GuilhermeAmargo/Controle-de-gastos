/**
 * ResumoPessoasPage - Consulta de totais por pessoa.
 * 
 * Exibe uma tabela com todas as pessoas cadastradas mostrando:
 * - Total de receitas por pessoa
 * - Total de despesas por pessoa
 * - Saldo (receita - despesa) por pessoa
 * 
 * Ao final, exibe os totais gerais consolidados de todas as pessoas.
 */
import { useMemo } from "react";
import { usePessoas } from "@/hooks/usePessoas";
import { useTransacoes } from "@/hooks/useTransacoes";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter,
} from "@/components/ui/table";

const ResumoPessoasPage = () => {
  const { pessoas, isLoading: loadingPessoas } = usePessoas();
  const { transacoes, isLoading: loadingTransacoes } = useTransacoes();

  /** Formata valor em Reais */
  const fmt = (v: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

  /**
   * Calcula totais por pessoa:
   * Para cada pessoa, soma todas as receitas e despesas das suas transações.
   */
  const resumo = useMemo(() => {
    return pessoas.map((p) => {
      const trans = transacoes.filter((t) => t.pessoa_id === p.id);
      const receitas = trans
        .filter((t) => t.tipo === "receita")
        .reduce((sum, t) => sum + Number(t.valor), 0);
      const despesas = trans
        .filter((t) => t.tipo === "despesa")
        .reduce((sum, t) => sum + Number(t.valor), 0);
      return { ...p, receitas, despesas, saldo: receitas - despesas };
    });
  }, [pessoas, transacoes]);

  /** Total geral de todas as pessoas */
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

  const isLoading = loadingPessoas || loadingTransacoes;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Totais por Pessoa</h2>
        <p className="text-muted-foreground text-sm">
          Resumo financeiro de cada pessoa com receitas, despesas e saldo.
        </p>
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Pessoa</TableHead>
              <TableHead className="text-right">Receitas</TableHead>
              <TableHead className="text-right">Despesas</TableHead>
              <TableHead className="text-right">Saldo</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  Carregando...
                </TableCell>
              </TableRow>
            ) : resumo.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  Nenhuma pessoa cadastrada.
                </TableCell>
              </TableRow>
            ) : (
              resumo.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.nome}</TableCell>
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
          {/* Rodapé com totais gerais */}
          {resumo.length > 0 && (
            <TableFooter>
              <TableRow className="font-bold">
                <TableCell>Total Geral</TableCell>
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

export default ResumoPessoasPage;
