import os

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

# Relativo ao diretório de trabalho por padrão — é o que o `.bat` espera, já que
# ele entra em `backend/` antes de subir o uvicorn. Fora daqui o disco pode ser
# efêmero: em container, aponte `DATABASE_URL` para dentro do volume, senão o
# histórico e o preço de referência somem a cada restart.
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./priceradar.db")

engine = create_async_engine(DATABASE_URL, echo=False)
AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


async def get_db():
    async with AsyncSessionLocal() as session:
        yield session


async def init_db():
    async with engine.begin() as conn:
        from database import models_db  # noqa: F401 — garante que os modelos sejam registrados
        # Antes do create_all: senão ele criaria a tabela nova vazia ao lado da antiga.
        await _renomear_referencial(conn)
        await conn.run_sync(Base.metadata.create_all)
        await _migrar_colunas(conn)


async def _renomear_referencial(conn):
    """Bancos de versões anteriores usavam outro sufixo na tabela e na coluna do
    preço de referência; renomear preserva o que foi digitado à mão."""
    result = await conn.execute(text("SELECT name FROM sqlite_master WHERE type = 'table'"))
    tabelas = {row[0] for row in result.fetchall()}
    if "referencial_preco" not in tabelas:
        for antiga in sorted(t for t in tabelas if t.startswith("referencial_")):
            await conn.execute(text(f'ALTER TABLE "{antiga}" RENAME TO referencial_preco'))
            break

    result = await conn.execute(text("PRAGMA table_info(empreendimentos)"))
    colunas = {row[1] for row in result.fetchall()}
    if colunas and "variacao_ref_pct" not in colunas:
        for antiga in sorted(c for c in colunas if c.startswith("variacao_") and c.endswith("_pct")):
            await conn.execute(text(f'ALTER TABLE empreendimentos RENAME COLUMN "{antiga}" TO variacao_ref_pct'))
            break


async def _migrar_colunas(conn):
    """Migração leve: adiciona colunas novas a tabelas já existentes (SQLite)."""
    result = await conn.execute(text("PRAGMA table_info(buscas)"))
    colunas = {row[1] for row in result.fetchall()}
    if "bairro" not in colunas:
        await conn.execute(text("ALTER TABLE buscas ADD COLUMN bairro VARCHAR"))
    if "preco_m2_mediana" not in colunas:
        await conn.execute(text("ALTER TABLE buscas ADD COLUMN preco_m2_mediana FLOAT"))
    if "banheiros" not in colunas:
        await conn.execute(text("ALTER TABLE buscas ADD COLUMN banheiros INTEGER"))
    if "tipo_edificacao" not in colunas:
        await conn.execute(text("ALTER TABLE buscas ADD COLUMN tipo_edificacao VARCHAR"))

    result = await conn.execute(text("PRAGMA table_info(empreendimentos)"))
    colunas_emp = {row[1] for row in result.fetchall()}
    if "rf_score" not in colunas_emp:
        await conn.execute(text("ALTER TABLE empreendimentos ADD COLUMN rf_score FLOAT"))
    if "endereco" not in colunas_emp:
        await conn.execute(text("ALTER TABLE empreendimentos ADD COLUMN endereco VARCHAR"))
    if "tipo_edificacao" not in colunas_emp:
        await conn.execute(text("ALTER TABLE empreendimentos ADD COLUMN tipo_edificacao VARCHAR"))
    if "latitude" not in colunas_emp:
        await conn.execute(text("ALTER TABLE empreendimentos ADD COLUMN latitude FLOAT"))
    if "longitude" not in colunas_emp:
        await conn.execute(text("ALTER TABLE empreendimentos ADD COLUMN longitude FLOAT"))
    if "origem_coordenada" not in colunas_emp:
        await conn.execute(text("ALTER TABLE empreendimentos ADD COLUMN origem_coordenada VARCHAR"))
    if "fotos" not in colunas_emp:
        await conn.execute(text("ALTER TABLE empreendimentos ADD COLUMN fotos TEXT"))
    if "cep" not in colunas_emp:
        await conn.execute(text("ALTER TABLE empreendimentos ADD COLUMN cep VARCHAR"))
    if "eh_lancamento" not in colunas_emp:
        await conn.execute(text("ALTER TABLE empreendimentos ADD COLUMN eh_lancamento BOOLEAN"))
    if "grupo_id" not in colunas_emp:
        await conn.execute(text("ALTER TABLE empreendimentos ADD COLUMN grupo_id VARCHAR"))
    # create_all não cria índice em tabela que já existia.
    await conn.execute(text(
        "CREATE INDEX IF NOT EXISTS ix_empreendimentos_grupo_id ON empreendimentos (grupo_id)"
    ))
