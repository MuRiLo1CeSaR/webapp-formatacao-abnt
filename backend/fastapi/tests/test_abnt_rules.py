"""Testes das regras de negocio ABNT (app/core/abnt_rules.py)."""

import pytest

from app.core.abnt_rules import (
    ABNT_MARGINS_DEFAULT,
    expected_margins,
    is_short_citation,
    is_block_citation,
)


def test_expected_margens_retorna_padrao_nbr_14724():
    assert expected_margins() == {
        "top": 3.0,
        "bottom": 2.0,
        "left": 3.0,
        "right": 2.0,
    }
    assert expected_margins() == ABNT_MARGINS_DEFAULT


@pytest.mark.parametrize(
    "linhas,esperado",
    [
        (1, True),
        (2, True),
        (3, True),
        (4, False),
        (10, False),
    ],
)
def test_is_short_citation(linhas, esperado):
    assert is_short_citation(linhas) is esperado


@pytest.mark.parametrize(
    "linhas,esperado",
    [
        (3, False),
        (4, True),
        (5, True),
        (100, True),
    ],
)
def test_is_block_citation(linhas, esperado):
    assert is_block_citation(linhas) is esperado
