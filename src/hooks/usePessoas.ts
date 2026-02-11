/**
 * usePessoas - Hook para gerenciar operações CRUD de pessoas.
 * Fornece funções para listar, criar, editar e deletar pessoas.
 * A exclusão de pessoa remove em cascata todas as transações associadas (via DB).
 */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

/** Tipo representando uma pessoa cadastrada */
export interface Pessoa {
  id: string;
  nome: string;
  idade: number;
  created_at: string;
}

/** Dados necessários para criar/editar uma pessoa */
export interface PessoaInput {
  nome: string;
  idade: number;
}

export function usePessoas() {
  const queryClient = useQueryClient();

  /** Busca todas as pessoas ordenadas por nome */
  const query = useQuery({
    queryKey: ["pessoas"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pessoas")
        .select("*")
        .order("nome");
      if (error) throw error;
      return data as Pessoa[];
    },
  });

  /** Cria uma nova pessoa */
  const createMutation = useMutation({
    mutationFn: async (input: PessoaInput) => {
      const { error } = await supabase.from("pessoas").insert(input);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pessoas"] });
      toast.success("Pessoa cadastrada com sucesso!");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  /** Atualiza uma pessoa existente */
  const updateMutation = useMutation({
    mutationFn: async ({ id, ...input }: PessoaInput & { id: string }) => {
      const { error } = await supabase.from("pessoas").update(input).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pessoas"] });
      toast.success("Pessoa atualizada com sucesso!");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  /** Deleta uma pessoa e todas as suas transações (cascade no DB) */
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("pessoas").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pessoas"] });
      queryClient.invalidateQueries({ queryKey: ["transacoes"] });
      toast.success("Pessoa e suas transações foram removidas.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return {
    pessoas: query.data ?? [],
    isLoading: query.isLoading,
    create: createMutation.mutateAsync,
    update: updateMutation.mutateAsync,
    remove: deleteMutation.mutateAsync,
  };
}
