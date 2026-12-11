"""jetlab: the Jet Engine Academy's own small library.

You start it in Foundations and every later module adds to it.
Import what you need:

    from jetlab import units, atmosphere, gasdyn, numerics
    from jetlab.checks import check
"""
from . import units, atmosphere, gasdyn, numerics, checks  # noqa: F401
from .checks import check  # noqa: F401

__version__ = "0.1.0"
