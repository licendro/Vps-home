"""Geometrie partagee (plans + Blender) du Casino-Vaisseau des Flots : plan en double lobe."""
import math
from shapely.geometry import Point, Polygon, box
from shapely import affinity

LA, LB = (40.0, 0.0), (128.0, 0.0)          # centres des lobes (ouest = A, est = B)

def ell(c, rx, ry):
    return affinity.scale(Point(c).buffer(1, 96), rx, ry)

def base():
    g = ell(LA, 44, 27).union(ell(LB, 37, 23)).union(box(40, -13, 128, 13))
    return g.buffer(9, 48).buffer(-9, 48)

# niveaux : retrait par rapport a la forme de base, cote du plancher, hauteur
LEVELS = [
    dict(id='N1', name='Accueil, caisses centrales & salle de paris hippiques (racebook)', d=3, z=5.0, h=6.0),
    dict(id='N2', name='Espaces jeux de table (vides) & bureaux administratifs', d=4.5, z=11.0, h=6.0),
    dict(id='N3', name='Espaces VIP & grosses mises', d=7.5, z=17.0, h=6.0),
    dict(id='N4', name='Hotel, suites prestige & dortoirs du personnel', d=11.5, z=23.0, h=5.0),
]
DECK = dict(d=-9, z=5.0)                     # grande plateforme sur pilotis
ROOF_Z = 28.5

def outline(d):
    return base().buffer(-d, 48)

def wedge(c, a0, a1, R=200):
    pts = [c] + [(c[0] + R * math.cos(math.radians(a0 + (a1 - a0) * k / 40)),
                  c[1] + R * math.sin(math.radians(a0 + (a1 - a0) * k / 40))) for k in range(41)]
    return Polygon(pts)

def ring(inn, w):
    return inn.difference(inn.buffer(-w, 32))

CORES = [dict(n='A', c=(64, 0), r=(60, 68, -4.5, 4.5)), dict(n='B', c=(104, 0), r=(100, 108, -4.5, 4.5)),
         dict(n='C', c=(150, 0), r=(147, 153, -3.5, 3.5))]
