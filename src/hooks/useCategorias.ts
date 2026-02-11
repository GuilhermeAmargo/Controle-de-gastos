/**
 * useCategorias - Hook para gerenciar operações de categorias.
 * Categorias possuem uma finalidade (despesa/receita/ambas) que restringe
 * quais tipos de transação podem utilizá-las.
 */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

/** Finalidade possível de uma categoria */
export type Finalidade = "despesa" | "receita" | "ambas";

/** Tipo representando uma categoria cadastrada */
export interface Categoria {
  id: string;
  descricao: string;
  finalidade: Finalidade;
  created_at: string;
}

/** Dados necessários para criar uma categoria */
export interface CategoriaInput {
  descricao: string;
  finalidade: Finalidade;
}

export function useCategorias() {
  const queryClient = useQueryClient();

  /** Busca todas as categorias ordenadas por descrição */
  const query = useQuery({
    queryKey: ["categorias"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categorias")
        .select("*")
        .order("descricao");
      if (error) throw error;
      return data as Categoria[];
    },
  });

  /** Cria uma nova categoria */
  const createMutation = useMutation({
    mutationFn: async (input: CategoriaInput) => {
      const { error } = await supabase.from("categorias").insert(input);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categorias"] });
      toast.success("Categoria criada com sucesso!");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return {
    categorias: query.data ?? [],
    isLoading: query.isLoading,
    create: createMutation.mutateAsync,
  };
}
