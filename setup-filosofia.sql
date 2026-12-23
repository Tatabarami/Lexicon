-- Lexicon 12.3: somente o registro inicial do workspace Filosofia da Percepção.
-- Requer a tabela lexicon_workspace_data instalada no passo Italiano.
begin;
do $$
begin
  if to_regclass('public.lexicon_workspace_data') is null then
    raise exception 'Instale primeiro a tabela lexicon_workspace_data da versão 11.1 Beta 2.';
  end if;
  if not exists (select 1 from auth.users where id='7e2ef3a8-4ada-4632-a70e-ced046059007'::uuid) then
    raise exception 'UID do administrador não encontrado.';
  end if;
  if not exists (select 1 from pg_class where oid='public.lexicon_workspace_data'::regclass and relrowsecurity) then
    raise exception 'Ative e confira as políticas RLS da versão 11.1 antes de continuar.';
  end if;
end
$$;
insert into public.lexicon_workspace_data(user_id,workspace_id,data,schema_version,revision)
values ('7e2ef3a8-4ada-4632-a70e-ced046059007'::uuid,'filosofia',
 '{"confidence":{},"importance":{},"interest":{},"learning":{"notes":{},"types":{},"reviews":[],"ratings":[]},"overrides":[],"progress":{},"selected":[]}'::jsonb,3,1)
on conflict(user_id,workspace_id) do nothing;
commit;
select workspace_id,schema_version,revision,updated_at
from public.lexicon_workspace_data
where user_id='7e2ef3a8-4ada-4632-a70e-ced046059007'::uuid and workspace_id='filosofia';
