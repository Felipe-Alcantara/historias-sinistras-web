"""Testes dos scripts que escrevem no baralho.

Uso direto: ``python -m pytest scripts``.
"""

from __future__ import annotations

import json

import pytest

import comum
from aplicar_revisao import validar_campos
from gerar_historias import CONTRATO, _validar
from mesclar_lote import mesclar


@pytest.fixture(autouse=True)
def pasta_de_dados_temporaria(tmp_path, monkeypatch):
    """Vale para todos os testes: nenhum pode gravar em `src/dados`."""
    monkeypatch.setattr(comum, "PASTA_DADOS", tmp_path / "dados")


def test_mesclador_recusa_so_a_carta_com_aviso_fora_da_lista(tmp_path):
    farol = {
        "id": "t-1",
        "titulo": "O farol",
        "situacao": "Um faroleiro apaga a luz e dorme tranquilo.",
        "solucao": "O navio esperado já tinha atracado naquela tarde.",
        "avisosConteudo": ["luto"],
    }
    padaria = {
        "id": "t-2",
        "titulo": "A padaria",
        "situacao": "Uma cliente compra pão todo dia e nunca come.",
        "solucao": "Ela alimenta os patos do parque vizinho.",
    }
    recusada = {**padaria, "id": "t-3", "titulo": "Outra", "avisosConteudo": ["sangue"]}
    lote = tmp_path / "lote.json"
    lote.write_text(
        json.dumps([{**carta, "colecao": "real"} for carta in (farol, recusada, padaria)]), encoding="utf-8"
    )

    resultado = mesclar("comica", lote)

    assert resultado.resumo() == "2 adicionada(s), 1 inválida(s)"
    assert "sangue" in resultado.invalidas[0]
    # A igualdade também garante que a chave `colecao` do lote não foi gravada.
    assert comum.ler_colecao("comica") == [farol, padaria]


def test_revisao_recusa_aviso_fora_da_lista():
    assert validar_campos({"avisosConteudo": ["luto"]}) == []
    assert validar_campos({"avisosConteudo": ["luto", "sangue"]}) == ["aviso(s) fora da lista fechada: sangue."]


def test_aviso_e_comparado_pelo_texto_exato():
    assert comum.avisos_fora_da_lista(["luto", "Luto"]) == ["Luto"]


def test_gerador_nao_devolve_a_chave_colecao():
    bruta = {"titulo": "T", "situacao": "S", "solucao": "V", "colecao": "real"}

    validada = _validar(bruta)

    assert validada is not None
    assert "colecao" not in validada


def test_prompt_do_gerador_traz_a_lista_fechada_de_avisos():
    assert ", ".join(comum.AVISOS_DE_CONTEUDO) in CONTRATO
