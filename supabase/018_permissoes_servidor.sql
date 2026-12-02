-- =====================================================================
-- Suspen Store: permissões da chave secreta do servidor (02/12/2026)
-- A chave secreta (SUPABASE_SECRET_KEY) entra como o papel service_role. Neste projeto ele não tinha permissão nas
-- tabelas criadas pelos SQL (erro "permission denied for table fornecedores" ao calcular o frete). Sem isso o
-- servidor também não consegue criar pedidos nem confirmar pagamentos.
-- Pode rodar de novo sem problema.
-- =====================================================================

grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Tabelas e sequências criadas daqui pra frente também
alter default privileges in schema public grant select, insert, update, delete on tables to service_role;
alter default privileges in schema public grant usage, select on sequences to service_role;
