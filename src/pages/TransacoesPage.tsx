/**
 * TransacoesPage - Página de cadastro de transações financeiras.
 * 
 * Funcionalidades:
 * - Listagem de transações com pessoa, categoria, tipo e valor
 * - Criação de nova transação com validações:
 *   1. Menores de 18 só podem ter despesas (validado no DB trigger)
 *   2. Categoria deve ser compatível com o tipo da transação
 *   3. Filtro dinâmico de categorias baseado no tipo selecionado
 *   4. Valor deve ser positivo, descrição máx 400 chars
 */
import { useState, useMemo } from "react";
import { useTransacoes, TransacaoInput, TipoTransacao } from "@/hooks/useTransacoes";
import { usePessoas } from "@/hooks/usePessoas";
import { useCategorias } from "@/hooks/useCategorias";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";

const TransacoesPage = () => {
  const { transacoes, isLoading, create } = useTransacoes();
  const { pessoas } = usePessoas();
  const { categorias } = useCategorias();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<TransacaoInput>({
    descricao: "",
    valor: 0,
    tipo: "despesa",
    categoria_id: "",
    pessoa_id: "",
  });

  /**
   * Filtra categorias compatíveis com o tipo da transação selecionado.
   * - Se tipo = "despesa", mostra categorias com finalidade "despesa" ou "ambas"
   * - Se tipo = "receita", mostra categorias com finalidade "receita" ou "ambas"
   */
  const categoriasDisponiveis = useMemo(() => {
    return categorias.filter(
      (c) => c.finalidade === "ambas" || c.finalidade === form.tipo
    );
  }, [categorias, form.tipo]);

  /**
   * Verifica se a pessoa selecionada é menor de idade.
   * Usado para exibir aviso visual no formulário.
   */
  const pessoaSelecionada = pessoas.find((p) => p.id === form.pessoa_id);
  const isMenor = pessoaSelecionada ? pessoaSelecionada.idade < 18 : false;

  /** Salva nova transação */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await create(form);
    setForm({ descricao: "", valor: 0, tipo: "despesa", categoria_id: "", pessoa_id: "" });
    setOpen(false);
  };

  /** Formata valor em Reais */
  const formatCurrency = (v: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Transações</h2>
          <p className="text-muted-foreground text-sm">
            Registre receitas e despesas. Menores de 18 só podem ter despesas.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" /> Nova Transação
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Nova Transação</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Pessoa */}
              <div>
                <Label>Pessoa</Label>
                <Select
                  value={form.pessoa_id}
                  onValueChange={(v) => setForm({ ...form, pessoa_id: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a pessoa" />
                  </SelectTrigger>
                  <SelectContent>
                    {pessoas.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.nome} ({p.idade} anos)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {/* Aviso para menores de idade */}
                {isMenor && (
                  <p className="text-xs text-despesa mt-1">
                    ⚠ Menor de 18 anos — apenas despesas serão aceitas.
                  </p>
                )}
              </div>

              {/* Tipo (despesa/receita) */}
              <div>
                <Label>Tipo</Label>
                <Select
                  value={form.tipo}
                  onValueChange={(v) =>
                    setForm({ ...form, tipo: v as TipoTransacao, categoria_id: "" })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="despesa">Despesa</SelectItem>
                    {/* Desabilita receita para menores */}
                    <SelectItem value="receita" disabled={isMenor}>
                      Receita {isMenor && "(bloqueado)"}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Categoria (filtrada por tipo) */}
              <div>
                <Label>Categoria</Label>
                <Select
                  value={form.categoria_id}
                  onValueChange={(v) => setForm({ ...form, categoria_id: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    {categoriasDisponiveis.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.descricao}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Descrição */}
              <div>
                <Label htmlFor="descricao">Descrição (máx. 400 caracteres)</Label>
                <Input
                  id="descricao"
                  maxLength={400}
                  value={form.descricao}
                  onChange={(e) => setForm({ ...form, descricao: e.target.value })}
                  required
                />
              </div>

              {/* Valor */}
              <div>
                <Label htmlFor="valor">Valor (R$)</Label>
                <Input
                  id="valor"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={form.valor || ""}
                  onChange={(e) =>
                    setForm({ ...form, valor: parseFloat(e.target.value) || 0 })
                  }
                  required
                />
              </div>

              <Button type="submit" className="w-full">
                Registrar Transação
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabela de transações */}
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Descrição</TableHead>
              <TableHead>Pessoa</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead className="w-28">Tipo</TableHead>
              <TableHead className="w-36 text-right">Valor</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  Carregando...
                </TableCell>
              </TableRow>
            ) : transacoes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  Nenhuma transação registrada.
                </TableCell>
              </TableRow>
            ) : (
              transacoes.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium">{t.descricao}</TableCell>
                  <TableCell>{t.pessoas?.nome}</TableCell>
                  <TableCell>{t.categorias?.descricao}</TableCell>
                  <TableCell>
                    <Badge
                      className={
                        t.tipo === "receita"
                          ? "bg-receita text-receita-foreground"
                          : "bg-despesa text-despesa-foreground"
                      }
                    >
                      {t.tipo === "receita" ? "Receita" : "Despesa"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {formatCurrency(t.valor)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default TransacoesPage;
