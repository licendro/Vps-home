"""Catalogue : chaque module ajoute ses modèles à LISTE."""
import importlib, pkgutil
LISTE = []


def arme(num, nom, titre, **k):
    def deco(f):
        LISTE.append(dict(num=num, nom=nom, titre=titre, f=f, **k))
        return f
    return deco


for _m in sorted(m.name for m in pkgutil.iter_modules(__path__)):
    importlib.import_module('armes.' + _m)
