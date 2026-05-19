-- ============================================================
-- ScolarPay CI — Données de démonstration (seed)
-- ============================================================

-- École de test
INSERT INTO ecoles (id, nom, ville, telephone, email)
VALUES (
    'aaaaaaaa-0000-0000-0000-000000000001',
    'Groupe Scolaire Excellence',
    'Abidjan',
    '+22507000001',
    'admin@excellence-ci.com'
);

-- Administrateur
INSERT INTO utilisateurs (ecole_id, nom, prenoms, telephone, email, role, mot_de_passe)
VALUES (
    'aaaaaaaa-0000-0000-0000-000000000001',
    'KOUAME', 'Aya Christelle',
    '+22507000002',
    'aya.kouame@excellence-ci.com',
    'admin',
    '$2b$12$DEMO_HASH_REMPLACER_PAR_VRAI_HASH'
);

-- Classe CM2
INSERT INTO classes (ecole_id, nom, niveau, annee_scolaire, montant_scolarite)
VALUES (
    'aaaaaaaa-0000-0000-0000-000000000001',
    'CM2 A', 'Primaire', '2025-2026', 180000
);
