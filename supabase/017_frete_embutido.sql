-- =====================================================================
-- Suspen Store: frete embutido no preço (ideia do João, 02/12/2026)
-- Cada kit tem um valor de frete já embutido no preço (R$ por unidade). O site dá frete grátis até esse valor:
-- se o SEDEX couber, sai grátis por SEDEX; se não, grátis pelo mais barato e o cliente paga só o que passar.
-- Também grava o peso e a caixa dos kits rosca slim (Gilberto, 17/11/2026: 14 kg, 20 x 30 x 40 cm) e liga os
-- kits ao fornecedor Formula, se ele já estiver cadastrado em /admin/fornecedores (nome começando com "Formula").
-- Pode rodar de novo sem problema.
-- =====================================================================

alter table public.produtos add column if not exists frete_embutido numeric(10,2)
  check (frete_embutido is null or frete_embutido >= 0);

-- Kits rosca slim completos: R$ 80 de frete embutido, peso e caixa
update public.produtos
set frete_embutido = 80, peso_kg = 14, altura_cm = 20, largura_cm = 30, comprimento_cm = 40
where slug like 'kit-rosca-slim-%';

-- Fornecedor: todos os kits rosca slim saem da Formula (Guarulhos)
update public.produtos p
set fornecedor_id = f.id
from public.fornecedores f
where p.slug like 'kit-rosca-slim-%' and f.nome ilike 'formula%';

-- Confere: deve listar os kits com 80, 14 kg e o fornecedor preenchido
select p.nome, p.frete_embutido, p.peso_kg, f.nome as fornecedor
from public.produtos p left join public.fornecedores f on f.id = p.fornecedor_id
where p.slug like 'kit-rosca-slim-%'
order by p.nome;
