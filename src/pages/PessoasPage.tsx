/**
 * PessoasPage - Página de cadastro de pessoas.
 * 
 * Funcionalidades:
 * - Listagem de todas as pessoas cadastradas em tabela
 * - Criação de nova pessoa (nome max 200 chars, idade > 0)
 * - Edição de pessoa existente
 * - Exclusão de pessoa (remove todas as transações em cascata via DB)
 */
import { useState } from "react";
import { usePessoas, PessoaInput } from "@/hooks/usePessoas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Pencil, Trash2 } from "lucide-react";

const PessoasPage = () => {
  const { pessoas, isLoading, create, update, remove } = usePessoas();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<PessoaInput>({ nome: "", idade: 0 });

  /** Abre o dialog para criar nova pessoa */
  const handleNew = () => {
    setEditingId(null);
    setForm({ nome: "", idade: 0 });
    setOpen(true);
  };

  /** Abre o dialog para editar pessoa existente */
  const handleEdit = (p: { id: string; nome: string; idade: number }) => {
    setEditingId(p.id);
    setForm({ nome: p.nome, idade: p.idade });
    setOpen(true);
  };

  /** Salva criação ou edição */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await update({ id: editingId, ...form });
    } else {
      await create(form);
    }
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho da página */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Pessoas</h2>
          <p className="text-muted-foreground text-sm">
            Gerencie as pessoas do sistema. Ao excluir, todas as transações serão removidas.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleNew}>
              <Plus className="h-4 w-4 mr-2" /> Nova Pessoa
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingId ? "Editar Pessoa" : "Nova Pessoa"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="nome">Nome (máx. 200 caracteres)</Label>
                <Input
                  id="nome"
                  maxLength={200}
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="idade">Idade</Label>
                <Input
                  id="idade"
                  type="number"
                  min={1}
                  value={form.idade || ""}
                  onChange={(e) =>
                    setForm({ ...form, idade: parseInt(e.target.value) || 0 })
                  }
                  required
                />
              </div>
              <Button type="submit" className="w-full">
                {editingId ? "Salvar Alterações" : "Cadastrar"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabela de pessoas */}
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead className="w-24">Idade</TableHead>
              <TableHead className="w-32 text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={3} className="text-center text-muted-foreground">
                  Carregando...
                </TableCell>
              </TableRow>
            ) : pessoas.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="text-center text-muted-foreground">
                  Nenhuma pessoa cadastrada.
                </TableCell>
              </TableRow>
            ) : (
              pessoas.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.nome}</TableCell>
                  <TableCell>{p.idade}</TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(p)}
                      title="Editar"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => remove(p.id)}
                      title="Excluir"
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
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

export default PessoasPage;
