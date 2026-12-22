import uuid
from datetime import datetime

from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import relationship

from database.connection import Base


class BuscaSalva(Base):
    __tablename__ = "buscas"

    id               = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    cidade           = Column(String, nullable=False, index=True)
    preco_min        = Column(Float, nullable=False)
    preco_max        = Column(Float, nullable=False)
    quartos          = Column(Integer, nullable=True)
    bairro           = Column(String, nullable=True)
    # Filtros que mudam o resultado precisam estar aqui: sem eles o cache
    # devolveria uma busca "só torre" para quem pediu sem filtro, e vice-versa.
    banheiros        = Column(Integer, nullable=True)
    tipo_edificacao  = Column(String, nullable=True)
    total_encontrado = Column(Integer, default=0)
    preco_m2_medio   = Column(Float, nullable=True)
    preco_m2_mediana = Column(Float, nullable=True)
    criado_em        = Column(DateTime, default=datetime.utcnow)
    usuario          = Column(String, nullable=True)

    empreendimentos = relationship("EmpreendimentoDB", back_populates="busca", cascade="all, delete-orphan")


class EmpreendimentoDB(Base):
    __tablename__ = "empreendimentos"

    id                  = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    busca_id            = Column(String, ForeignKey("buscas.id"), nullable=False, index=True)
    nome_anuncio        = Column(String, nullable=False)
    nome_empreendimento = Column(String, nullable=True)
    construtora         = Column(String, nullable=True, index=True)
    cidade              = Column(String, nullable=False, index=True)
    bairro              = Column(String, nullable=True)
    endereco            = Column(String, nullable=True)
    cep                 = Column(String, nullable=True)
    eh_lancamento       = Column(Boolean, nullable=True)
    # Indexado: o dossiê do empreendimento busca no histórico inteiro por ele.
    grupo_id            = Column(String, nullable=True, index=True)
    tipo_edificacao     = Column(String, nullable=True, index=True)
    latitude            = Column(Float, nullable=True)
    longitude           = Column(Float, nullable=True)
    origem_coordenada   = Column(String, nullable=True)
    portal              = Column(String, nullable=False)
    preco               = Column(Float, nullable=False)
    area_m2             = Column(Float, nullable=False)
    preco_m2            = Column(Float, nullable=False, index=True)
    variacao_ref_pct    = Column(Float, nullable=True)
    quartos             = Column(Integer, nullable=True)
    banheiros           = Column(Integer, nullable=True)
    vagas               = Column(Integer, nullable=True)
    descricao           = Column(Text, nullable=True)
    url_anuncio         = Column(String, nullable=False)
    data_coleta         = Column(DateTime, default=datetime.utcnow)
    rf_score            = Column(Float, nullable=True)
    # Lista de URLs serializada em JSON — SQLite não tem tipo array.
    fotos               = Column(Text, nullable=True)

    busca = relationship("BuscaSalva", back_populates="empreendimentos")


class ReferencialPreco(Base):
    __tablename__ = "referencial_preco"

    id            = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    cidade        = Column(String, nullable=False, index=True)
    produto       = Column(String, nullable=False)
    quartos       = Column(Integer, nullable=True)
    preco_m2      = Column(Float, nullable=False)
    atualizado_em = Column(DateTime, default=datetime.utcnow)


class CacheIdentidade(Base):
    """Cache durável de dados usados somente para identificar empreendimentos.

    ``payload`` nunca participa da tabela de anúncios nem do cálculo de preço.
    O cache único atende tanto listagens/detalhes oficiais quanto o detalhe de
    um anúncio; ``tipo`` e ``chave`` formam a identidade lógica da entrada.
    """
    __tablename__ = "cache_identidade"
    __table_args__ = (UniqueConstraint("tipo", "chave", name="uq_cache_identidade_tipo_chave"),)

    id         = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    tipo       = Column(String, nullable=False, index=True)
    chave      = Column(String, nullable=False, index=True)
    fonte      = Column(String, nullable=False)
    url        = Column(Text, nullable=True)
    payload    = Column(Text, nullable=False)
    lido_em    = Column(DateTime, default=datetime.utcnow, nullable=False)
    expira_em  = Column(DateTime, nullable=False, index=True)
