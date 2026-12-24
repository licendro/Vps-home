# Chemins de travail (variables d'environnement) :
#   ORION_VEH_WORK : dossier de travail (carte texel -> 3D, livrées PNG, rendus)
#   ORION_VEH_XML  : XML CodeWalker du mod NK extrait (conv yft2xml / ytd2xml), un sous-dossier par fichier
#   ORION_VEH_CONV : convertisseur CodeWalker (modes ydr / ytd / ytyp / yft / yft2xml / ytd2xml)
import os
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
WORK = os.environ.get('ORION_VEH_WORK', HERE + 'work/')
NKXML = os.environ.get('ORION_VEH_XML', WORK + 'xml/')
CONV = os.environ.get('ORION_VEH_CONV', 'conv')
os.makedirs(WORK, exist_ok=True)
