-- ============================================================
-- ScolarPay CI — Schéma initial PostgreSQL
-- Migration : 001_initial_schema
-- ============================================================

-- Extension UUID (déjà active sur Supabase)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLE : ecoles
-- Une instance = une école cliente (modèle multi-tenant léger)
-- ============================================================
CREATE TABLE ecoles (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nom         VARCHAR(200) NOT NULL,
    ville       VARCHAR(100) NOT NULL DEFAULT 'Abidjan',
    telephone   VARCHAR(20),
    email       VARCHAR(150) UNIQUE,
    logo_url    TEXT,
    actif       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE : utilisateurs
-- Admins (directeurs, comptables) et Parents
-- ============================================================
CREATE TABLE utilisateurs (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ecole_id        UUID REFERENCES ecoles(id) ON DELETE CASCADE,
    nom             VARCHAR(100) NOT NULL,
    prenoms         VARCHAR(150) NOT NULL,
    telephone       VARCHAR(20) NOT NULL UNIQUE,
    email           VARCHAR(150) UNIQUE,
    role            VARCHAR(20) NOT NULL CHECK (role IN ('super_admin', 'admin', 'comptable', 'parent')),
    mot_de_passe    TEXT NOT NULL,           -- bcrypt hash
    est_actif       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_utilisateurs_ecole ON utilisateurs(ecole_id);
CREATE INDEX idx_utilisateurs_role  ON utilisateurs(role);

-- ============================================================
-- TABLE : classes
-- ============================================================
CREATE TABLE classes (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ecole_id        UUID NOT NULL REFERENCES ecoles(id) ON DELETE CASCADE,
    nom             VARCHAR(100) NOT NULL,       -- ex: "3ème A", "CM2 B"
    niveau          VARCHAR(50) NOT NULL,        -- ex: "Collège", "Primaire"
    annee_scolaire  VARCHAR(9) NOT NULL,         -- ex: "2025-2026"
    montant_scolarite NUMERIC(12, 0) NOT NULL DEFAULT 0,  -- en FCFA
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (ecole_id, nom, annee_scolaire)
);

CREATE INDEX idx_classes_ecole ON classes(ecole_id);

-- ============================================================
-- TABLE : eleves
-- ============================================================
CREATE TABLE eleves (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ecole_id        UUID NOT NULL REFERENCES ecoles(id) ON DELETE CASCADE,
    classe_id       UUID NOT NULL REFERENCES classes(id),
    parent_id       UUID REFERENCES utilisateurs(id),    -- peut être NULL au départ
    matricule       VARCHAR(50) UNIQUE,
    nom             VARCHAR(100) NOT NULL,
    prenoms         VARCHAR(150) NOT NULL,
    date_naissance  DATE,
    sexe            CHAR(1) CHECK (sexe IN ('M', 'F')),
    photo_url       TEXT,
    statut          VARCHAR(20) NOT NULL DEFAULT 'actif' CHECK (statut IN ('actif', 'transfere', 'exclu', 'diplome')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_eleves_ecole   ON eleves(ecole_id);
CREATE INDEX idx_eleves_classe  ON eleves(classe_id);
CREATE INDEX idx_eleves_parent  ON eleves(parent_id);

-- ============================================================
-- TABLE : tranches_paiement
-- Définit les échéances (ex : 3 tranches par année)
-- ============================================================
CREATE TABLE tranches_paiement (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    classe_id       UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    nom             VARCHAR(50) NOT NULL,            -- ex: "Tranche 1", "Inscription"
    montant         NUMERIC(12, 0) NOT NULL,         -- en FCFA
    date_echeance   DATE NOT NULL,
    ordre           SMALLINT NOT NULL DEFAULT 1,     -- pour l'affichage
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tranches_classe ON tranches_paiement(classe_id);

-- ============================================================
-- TABLE : transactions
-- Chaque paiement effectué (Mobile Money ou espèces)
-- ============================================================
CREATE TABLE transactions (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ecole_id            UUID NOT NULL REFERENCES ecoles(id),
    eleve_id            UUID NOT NULL REFERENCES eleves(id),
    tranche_id          UUID REFERENCES tranches_paiement(id),
    parent_id           UUID REFERENCES utilisateurs(id),

    -- Montants
    montant             NUMERIC(12, 0) NOT NULL,         -- en FCFA
    montant_recu        NUMERIC(12, 0),                  -- après frais opérateur

    -- Paiement
    mode_paiement       VARCHAR(30) NOT NULL CHECK (mode_paiement IN (
                            'mtn_money', 'orange_money', 'moov_money', 'especes', 'virement'
                        )),
    statut              VARCHAR(20) NOT NULL DEFAULT 'en_attente' CHECK (statut IN (
                            'en_attente', 'success', 'echec', 'annule', 'rembourse'
                        )),

    -- Référence opérateur (CinetPay / FedaPay)
    reference_interne   VARCHAR(100) UNIQUE NOT NULL,    -- généré par ScolarPay
    reference_operateur VARCHAR(200),                    -- retourné par l'opérateur
    operateur_payload   JSONB,                           -- réponse brute du webhook

    -- Métadonnées
    telephone_payeur    VARCHAR(20),
    note                TEXT,
    recu_envoye         BOOLEAN NOT NULL DEFAULT FALSE,

    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_transactions_ecole   ON transactions(ecole_id);
CREATE INDEX idx_transactions_eleve   ON transactions(eleve_id);
CREATE INDEX idx_transactions_statut  ON transactions(statut);
CREATE INDEX idx_transactions_date    ON transactions(created_at DESC);

-- ============================================================
-- TABLE : arrieres
-- Vue calculée des arriérés (mise à jour via trigger)
-- ============================================================
CREATE TABLE arrieres (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ecole_id        UUID NOT NULL REFERENCES ecoles(id),
    eleve_id        UUID NOT NULL REFERENCES eleves(id),
    tranche_id      UUID NOT NULL REFERENCES tranches_paiement(id),
    montant_du      NUMERIC(12, 0) NOT NULL,     -- montant attendu
    montant_paye    NUMERIC(12, 0) NOT NULL DEFAULT 0,
    solde           NUMERIC(12, 0) GENERATED ALWAYS AS (montant_du - montant_paye) STORED,
    statut          VARCHAR(20) NOT NULL DEFAULT 'impaye' CHECK (statut IN ('impaye', 'partiel', 'solde')),
    dernier_rappel  TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (eleve_id, tranche_id)
);

CREATE INDEX idx_arrieres_ecole   ON arrieres(ecole_id);
CREATE INDEX idx_arrieres_eleve   ON arrieres(eleve_id);
CREATE INDEX idx_arrieres_statut  ON arrieres(statut);

-- ============================================================
-- FUNCTION + TRIGGER : mise à jour automatique du champ updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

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

-- ============================================================
-- FUNCTION + TRIGGER : mise à jour automatique des arriérés
-- après chaque transaction confirmée
-- ============================================================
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

CREATE TRIGGER trg_transaction_update_arrriere
    AFTER UPDATE ON transactions
    FOR EACH ROW EXECUTE FUNCTION update_arrriere_on_payment();

-- ============================================================
-- ROW LEVEL SECURITY (Supabase)
-- ============================================================
ALTER TABLE ecoles          ENABLE ROW LEVEL SECURITY;
ALTER TABLE utilisateurs    ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes         ENABLE ROW LEVEL SECURITY;
ALTER TABLE eleves          ENABLE ROW LEVEL SECURITY;
ALTER TABLE tranches_paiement ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions    ENABLE ROW LEVEL SECURITY;
ALTER TABLE arrieres        ENABLE ROW LEVEL SECURITY;

-- Politique de base : chaque utilisateur accède uniquement aux données de son école
-- (à affiner selon le rôle via JWT claims dans Supabase)
CREATE POLICY "isolation_par_ecole_ecoles"
    ON ecoles FOR ALL USING (id = current_setting('app.ecole_id', TRUE)::UUID);

CREATE POLICY "isolation_par_ecole_utilisateurs"
    ON utilisateurs FOR ALL USING (ecole_id = current_setting('app.ecole_id', TRUE)::UUID);

CREATE POLICY "isolation_par_ecole_classes"
    ON classes FOR ALL USING (ecole_id = current_setting('app.ecole_id', TRUE)::UUID);

CREATE POLICY "isolation_par_ecole_eleves"
    ON eleves FOR ALL USING (ecole_id = current_setting('app.ecole_id', TRUE)::UUID);

CREATE POLICY "isolation_par_ecole_transactions"
    ON transactions FOR ALL USING (ecole_id = current_setting('app.ecole_id', TRUE)::UUID);

CREATE POLICY "isolation_par_ecole_arrieres"
    ON arrieres FOR ALL USING (ecole_id = current_setting('app.ecole_id', TRUE)::UUID);
