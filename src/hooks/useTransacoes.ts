/**
 * useTransacoes - Hook para gerenciar transações financeiras.
 * 
 * Regras de negócio implementadas no banco (trigger):
 * - Menores de 18 anos: apenas despesas são permitidas.
 * - A categoria deve ser compatível com o tipo da transação.
 *   Ex: categoria com finalidade "receita" não aceita transação tipo "despesa".
 */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

/** Tipo de transação: despesa ou receita */
export type TipoTransacao = "despesa" | "receita";

/** Tipo representando uma transação com dados relacionais */
export interface Transacao {
  id: string;
  descricao: string;
  valor: number;
  tipo: TipoTransacao;
  categoria_id: string;
  pessoa_id: string;
  created_at: string;
  // Dados de join
  pessoas?: { nome: string; idade: number };
  categorias?: { descricao: string; finalidade: string };
}

/** Dados necessários para criar uma transação */
export interface TransacaoInput {
  descricao: string;
  valor: number;
  tipo: TipoTransacao;
  categoria_id: string;
  pessoa_id: string;
}

export function useTransacoes() {
  const queryClient = useQueryClient();

  /** Busca todas as transações com dados da pessoa e categoria */
  const query = useQuery({
    queryKey: ["transacoes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("transacoes")
        .select("*, pessoas(nome, idade), categorias(descricao, finalidade)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Transacao[];
    },
  });

  /** Cria uma nova transação (validações ocorrem no trigger do DB) */
  const createMutation = useMutation({
    mutationFn: async (input: TransacaoInput) => {
      const { error } = await supabase.from("transacoes").insert(input);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transacoes"] });
      toast.success("Transação registrada com sucesso!");
    },
    onError: (e: Error) => {
      // Traduz mensagens do trigger para o usuário
      if (e.message.includes("Menores de 18")) {
        toast.error("Menores de 18 anos só podem registrar despesas.");
      } else if (e.message.includes("não é compatível")) {
        toast.error("A categoria não é compatível com o tipo da transação.");
      } else {
        toast.error(e.message);
      }
    },
  });

  return {
    transacoes: query.data ?? [],
    isLoading: query.isLoading,
    create: createMutation.mutateAsync,
  };
}
