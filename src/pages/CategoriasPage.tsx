/**
 * CategoriasPage - Página de cadastro de categorias.
 * 
 * Funcionalidades:
 * - Listagem de todas as categorias com suas finalidades
 * - Criação de nova categoria com finalidade (despesa/receita/ambas)
 * 
 * A finalidade da categoria restringe em quais tipos de transação ela pode ser usada.
 */
import { useState } from "react";
import { useCategorias, CategoriaInput, Finalidade } from "@/hooks/useCategorias";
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

/** Mapeia finalidade para cor do badge */
const finalidadeBadge: Record<Finalidade, { label: string; className: string }> = {
  despesa: { label: "Despesa", className: "bg-despesa text-despesa-foreground" },
  receita: { label: "Receita", className: "bg-receita text-receita-foreground" },
  ambas: { label: "Ambas", className: "bg-primary text-primary-foreground" },
};

const CategoriasPage = () => {
  const { categorias, isLoading, create } = useCategorias();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<CategoriaInput>({
    descricao: "",
    finalidade: "ambas",
  });

  /** Salva nova categoria */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await create(form);
    setForm({ descricao: "", finalidade: "ambas" });
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Categorias</h2>
          <p className="text-muted-foreground text-sm">
            Categorize receitas e despesas. A finalidade restringe o uso em transações.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" /> Nova Categoria
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nova Categoria</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="descricao">Descrição (máx. 400 caracteres)</Label>
                <Input
                  id="descricao"
                  maxLength={400}
                  value={form.descricao}
                  onChange={(e) =>
                    setForm({ ...form, descricao: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <Label>Finalidade</Label>
                <Select
                  value={form.finalidade}
                  onValueChange={(v) =>
                    setForm({ ...form, finalidade: v as Finalidade })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="despesa">Despesa</SelectItem>
                    <SelectItem value="receita">Receita</SelectItem>
                    <SelectItem value="ambas">Ambas</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full">
                Cadastrar
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabela de categorias */}
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Descrição</TableHead>
              <TableHead className="w-32">Finalidade</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={2} className="text-center text-muted-foreground">
                  Carregando...
                </TableCell>
              </TableRow>
            ) : categorias.length === 0 ? (
              <TableRow>
                <TableCell colSpan={2} className="text-center text-muted-foreground">
                  Nenhuma categoria cadastrada.
                </TableCell>
              </TableRow>
            ) : (
              categorias.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.descricao}</TableCell>
                  <TableCell>
                    <Badge className={finalidadeBadge[c.finalidade].className}>
                      {finalidadeBadge[c.finalidade].label}
                    </Badge>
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

export default CategoriasPage;
