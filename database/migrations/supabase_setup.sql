-- ================================================================
-- SCOLARYPAY CI — Script de création de la base de données
-- Copiez-collez tout ce script dans l'éditeur SQL de Supabase
-- ================================================================

-- Extension pour le chiffrement des mots de passe
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ================================================================
-- TABLE : ecoles
-- ================================================================
CREATE TABLE IF NOT EXISTS ecoles (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nom         VARCHAR(200) NOT NULL,
    ville       VARCHAR(100) NOT NULL DEFAULT 'Abidjan',
    telephone   VARCHAR(20),
    email       VARCHAR(150) UNIQUE,
    logo_url    TEXT,
    actif       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ================================================================
-- TABLE : utilisateurs
-- ================================================================
CREATE TABLE IF NOT EXISTS utilisateurs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ecole_id        UUID REFERENCES ecoles(id) ON DELETE CASCADE,
    nom             VARCHAR(100) NOT NULL,
    prenoms         VARCHAR(150) NOT NULL,
    telephone       VARCHAR(20) NOT NULL UNIQUE,
    email           VARCHAR(150) UNIQUE,
    role            VARCHAR(20) NOT NULL CHECK (role IN ('super_admin', 'admin', 'comptable', 'parent')),
    mot_de_passe    TEXT NOT NULL,
    est_actif       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_utilisateurs_ecole ON utilisateurs(ecole_id);
CREATE INDEX IF NOT EXISTS idx_utilisateurs_role  ON utilisateurs(role);

-- ================================================================
-- TABLE : classes
-- ================================================================
CREATE TABLE IF NOT EXISTS classes (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ecole_id            UUID NOT NULL REFERENCES ecoles(id) ON DELETE CASCADE,
    nom                 VARCHAR(100) NOT NULL,
    niveau              VARCHAR(50)  NOT NULL,
    annee_scolaire      VARCHAR(9)   NOT NULL,
    montant_scolarite   NUMERIC(12, 0) NOT NULL DEFAULT 0,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (ecole_id, nom, annee_scolaire)
);

CREATE INDEX IF NOT EXISTS idx_classes_ecole ON classes(ecole_id);

-- ================================================================
-- TABLE : eleves
-- ================================================================
CREATE TABLE IF NOT EXISTS eleves (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ecole_id        UUID NOT NULL REFERENCES ecoles(id) ON DELETE CASCADE,
    classe_id       UUID NOT NULL REFERENCES classes(id),
    parent_id       UUID REFERENCES utilisateurs(id),
    matricule       VARCHAR(50) UNIQUE,
    nom             VARCHAR(100) NOT NULL,
    prenoms         VARCHAR(150) NOT NULL,
    date_naissance  DATE,
    sexe            CHAR(1) CHECK (sexe IN ('M', 'F')),
    photo_url       TEXT,
    statut          VARCHAR(20) NOT NULL DEFAULT 'actif'
                        CHECK (statut IN ('actif', 'transfere', 'exclu', 'diplome')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_eleves_ecole  ON eleves(ecole_id);
CREATE INDEX IF NOT EXISTS idx_eleves_classe ON eleves(classe_id);
CREATE INDEX IF NOT EXISTS idx_eleves_parent ON eleves(parent_id);

-- ================================================================
-- TABLE : tranches_paiement
-- ================================================================
CREATE TABLE IF NOT EXISTS tranches_paiement (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    classe_id       UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    nom             VARCHAR(50)    NOT NULL,
    montant         NUMERIC(12, 0) NOT NULL,
    date_echeance   DATE           NOT NULL,
    ordre           SMALLINT       NOT NULL DEFAULT 1,
    created_at      TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tranches_classe ON tranches_paiement(classe_id);

-- ================================================================
-- TABLE : transactions
-- ================================================================
CREATE TABLE IF NOT EXISTS transactions (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ecole_id            UUID NOT NULL REFERENCES ecoles(id),
    eleve_id            UUID NOT NULL REFERENCES eleves(id),
    tranche_id          UUID REFERENCES tranches_paiement(id),
    parent_id           UUID REFERENCES utilisateurs(id),

    montant             NUMERIC(12, 0) NOT NULL,
    montant_recu        NUMERIC(12, 0),

    mode_paiement       VARCHAR(30) NOT NULL CHECK (mode_paiement IN (
                            'mtn_money', 'orange_money', 'moov_money', 'especes', 'virement'
                        )),
    statut              VARCHAR(20) NOT NULL DEFAULT 'en_attente' CHECK (statut IN (
                            'en_attente', 'success', 'echec', 'annule', 'rembourse'
                        )),

    reference_interne   VARCHAR(100) UNIQUE NOT NULL,
    reference_operateur VARCHAR(200),
    operateur_payload   JSONB,

    telephone_payeur    VARCHAR(20),
    note                TEXT,
    recu_envoye         BOOLEAN NOT NULL DEFAULT FALSE,

    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_ecole  ON transactions(ecole_id);
CREATE INDEX IF NOT EXISTS idx_transactions_eleve  ON transactions(eleve_id);
CREATE INDEX IF NOT EXISTS idx_transactions_statut ON transactions(statut);
CREATE INDEX IF NOT EXISTS idx_transactions_date   ON transactions(created_at DESC);

-- ================================================================
-- TABLE : arrieres
-- ================================================================
CREATE TABLE IF NOT EXISTS arrieres (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ecole_id        UUID NOT NULL REFERENCES ecoles(id),
    eleve_id        UUID NOT NULL REFERENCES eleves(id),
    tranche_id      UUID NOT NULL REFERENCES tranches_paiement(id),
    montant_du      NUMERIC(12, 0) NOT NULL,
    montant_paye    NUMERIC(12, 0) NOT NULL DEFAULT 0,
    solde           NUMERIC(12, 0) GENERATED ALWAYS AS (montant_du - montant_paye) STORED,
    statut          VARCHAR(20) NOT NULL DEFAULT 'impaye'
                        CHECK (statut IN ('impaye', 'partiel', 'solde')),
    dernier_rappel  TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (eleve_id, tranche_id)
);

CREATE INDEX IF NOT EXISTS idx_arrieres_ecole  ON arrieres(ecole_id);
CREATE INDEX IF NOT EXISTS idx_arrieres_eleve  ON arrieres(eleve_id);
CREATE INDEX IF NOT EXISTS idx_arrieres_statut ON arrieres(statut);

-- ================================================================
-- TRIGGERS : mise à jour automatique du champ updated_at
-- ================================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_ecoles_updated_at       ON ecoles;
DROP TRIGGER IF EXISTS trg_utilisateurs_updated_at ON utilisateurs;
DROP TRIGGER IF EXISTS trg_eleves_updated_at       ON eleves;
DROP TRIGGER IF EXISTS trg_transactions_updated_at ON transactions;
DROP TRIGGER IF EXISTS trg_arrieres_updated_at     ON arrieres;

CREATE TRIGGER trg_ecoles_updated_at
    BEFORE UPDATE ON ecoles FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_utilisateurs_updated_at
    BEFORE UPDATE ON utilisateurs FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_eleves_updated_at
    BEFORE UPDATE ON eleves FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_transactions_updated_at
    BEFORE UPDATE ON transactions FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_arrieres_updated_at
    BEFORE UPDATE ON arrieres FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ================================================================
-- TRIGGER : mise à jour automatique des arriérés
-- ================================================================
CREATE OR REPLACE FUNCTION update_arrriere_on_payment()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.statut = 'success' AND OLD.statut != 'success' AND NEW.tranche_id IS NOT NULL THEN
        UPDATE arrieres
        SET
            montant_paye = montant_paye + NEW.montant,
            statut = CASE
                WHEN (montant_paye + NEW.montant) >= montant_du THEN 'solde'
                WHEN (montant_paye + NEW.montant) > 0           THEN 'partiel'
                ELSE 'impaye'
            END
        WHERE eleve_id = NEW.eleve_id
          AND tranche_id = NEW.tranche_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_transaction_update_arrriere ON transactions;

CREATE TRIGGER trg_transaction_update_arrriere
    AFTER UPDATE ON transactions
    FOR EACH ROW EXECUTE FUNCTION update_arrriere_on_payment();

-- ================================================================
-- ROW LEVEL SECURITY
-- (Le backend utilise la clé service_role qui contourne le RLS)
-- ================================================================
ALTER TABLE ecoles            ENABLE ROW LEVEL SECURITY;
ALTER TABLE utilisateurs      ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes           ENABLE ROW LEVEL SECURITY;
ALTER TABLE eleves            ENABLE ROW LEVEL SECURITY;
ALTER TABLE tranches_paiement ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions      ENABLE ROW LEVEL SECURITY;
ALTER TABLE arrieres          ENABLE ROW LEVEL SECURITY;

-- ================================================================
-- COMPTE ADMINISTRATEUR DE TEST
-- Identifiants : téléphone = +2250700000000 / mot de passe = Admin2026!
-- Changez le mot de passe après votre première connexion.
-- ================================================================
DO $$
DECLARE
    v_ecole_id UUID;
BEGIN
    -- Créer l'école de démo
    INSERT INTO ecoles (nom, ville, email, telephone)
    VALUES ('Mon École ScolarPay', 'Abidjan', 'contact@monecole.ci', '+2250700000000')
    ON CONFLICT (email) DO NOTHING
    RETURNING id INTO v_ecole_id;

    -- Si l'école existait déjà, récupérer son ID
    IF v_ecole_id IS NULL THEN
        SELECT id INTO v_ecole_id FROM ecoles WHERE email = 'contact@monecole.ci';
    END IF;

    -- Créer le compte directeur
    INSERT INTO utilisateurs (ecole_id, nom, prenoms, telephone, email, role, mot_de_passe)
    VALUES (
        v_ecole_id,
        'DIRECTEUR',
        'Admin',
        '+2250700000000',
        'contact@monecole.ci',
        'admin',
        crypt('Admin2026!', gen_salt('bf', 12))
    )
    ON CONFLICT (telephone) DO NOTHING;
END $$;

-- ================================================================
-- VERIFICATION : vérifiez que les tables ont bien été créées
-- ================================================================
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;
