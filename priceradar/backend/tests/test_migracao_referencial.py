"""Banco de uma versão anterior mantém o preço de referência após o rename."""
import asyncio
import sys
from pathlib import Path

from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from database.connection import _renomear_referencial  # noqa: E402


def test_renomeia_tabela_e_coluna_preservando_dados():
    async def corpo():
        engine = create_async_engine("sqlite+aiosqlite:///:memory:")
        async with engine.begin() as conn:
            await conn.execute(text("CREATE TABLE referencial_antigo (preco_m2 FLOAT)"))
            await conn.execute(text("INSERT INTO referencial_antigo VALUES (6800)"))
            await conn.execute(text("CREATE TABLE empreendimentos (variacao_antiga_pct FLOAT)"))
            await conn.execute(text("INSERT INTO empreendimentos VALUES (-3.5)"))
            await _renomear_referencial(conn)
            await _renomear_referencial(conn)  # segunda subida não faz nada
            preco = (await conn.execute(text("SELECT preco_m2 FROM referencial_preco"))).scalar_one()
            variacao = (await conn.execute(text("SELECT variacao_ref_pct FROM empreendimentos"))).scalar_one()
        await engine.dispose()
        return preco, variacao

    assert asyncio.run(corpo()) == (6800, -3.5)
