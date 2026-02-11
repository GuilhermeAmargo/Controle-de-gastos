
-- =============================================
-- Sistema de Controle de Gastos Residenciais
-- Tabelas: pessoas, categorias, transacoes
-- =============================================

-- Enum para finalidade de categoria
CREATE TYPE public.finalidade_tipo AS ENUM ('despesa', 'receita', 'ambas');

-- Enum para tipo de transação
CREATE TYPE public.transacao_tipo AS ENUM ('despesa', 'receita');

-- Tabela de Pessoas
-- Campos: id (UUID auto), nome (max 200), idade (inteiro positivo)
CREATE TABLE public.pessoas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nome TEXT NOT NULL CHECK (char_length(nome) <= 200),
  idade INTEGER NOT NULL CHECK (idade > 0),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de Categorias
-- Campos: id (UUID auto), descricao (max 400), finalidade (despesa/receita/ambas)
CREATE TABLE public.categorias (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  descricao TEXT NOT NULL CHECK (char_length(descricao) <= 400),
  finalidade finalidade_tipo NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de Transações
-- Campos: id (UUID auto), descricao (max 400), valor (positivo), tipo, categoria_id, pessoa_id
-- A exclusão de pessoa apaga transações em cascata (ON DELETE CASCADE)
CREATE TABLE public.transacoes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  descricao TEXT NOT NULL CHECK (char_length(descricao) <= 400),
  valor NUMERIC(15,2) NOT NULL CHECK (valor > 0),
  tipo transacao_tipo NOT NULL,
  categoria_id UUID NOT NULL REFERENCES public.categorias(id),
  pessoa_id UUID NOT NULL REFERENCES public.pessoas(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- RLS: acesso público (sem autenticação requerida)
ALTER TABLE public.pessoas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transacoes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Acesso público pessoas" ON public.pessoas FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Acesso público categorias" ON public.categorias FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Acesso público transacoes" ON public.transacoes FOR ALL USING (true) WITH CHECK (true);

-- Função de validação: menores de 18 só podem ter transações do tipo 'despesa'
-- E a categoria deve ser compatível com o tipo da transação
CREATE OR REPLACE FUNCTION public.validar_transacao()
RETURNS TRIGGER AS $$
DECLARE
  v_idade INTEGER;
  v_finalidade finalidade_tipo;
BEGIN
  -- Buscar idade da pessoa
  SELECT idade INTO v_idade FROM public.pessoas WHERE id = NEW.pessoa_id;
  
  -- Menores de 18: apenas despesas
  IF v_idade < 18 AND NEW.tipo = 'receita' THEN
    RAISE EXCEPTION 'Menores de 18 anos só podem registrar despesas.';
  END IF;
  
  -- Validar compatibilidade categoria x tipo
  SELECT finalidade INTO v_finalidade FROM public.categorias WHERE id = NEW.categoria_id;
  
  IF v_finalidade != 'ambas' AND v_finalidade::text != NEW.tipo::text THEN
    RAISE EXCEPTION 'A categoria selecionada não é compatível com o tipo da transação.';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER trigger_validar_transacao
BEFORE INSERT OR UPDATE ON public.transacoes
FOR EACH ROW
EXECUTE FUNCTION public.validar_transacao();
