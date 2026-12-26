import LegalPageLayout, { Section, Pending } from './legal-page-layout';
import { LEGAL_ENTITY, LEGAL_LAST_UPDATED } from '@/lib/legal-config';

export default function ConfidentialitePage() {
  return (
    <LegalPageLayout title="Politique de confidentialité" updatedAt={LEGAL_LAST_UPDATED}>
      <Section title="1. Responsable du traitement">
        <p>
          Le responsable du traitement des données personnelles collectées sur Studiolib est{' '}
          <Pending>{LEGAL_ENTITY.fullName}</Pending>, entreprise individuelle (voir Mentions
          légales). Pour toute question relative à vos données, vous pouvez nous contacter à{' '}
          <Pending>{LEGAL_ENTITY.email}</Pending>.
        </p>
      </Section>

      <Section title="2. Données collectées">
        <p>Selon votre usage de la plateforme, nous collectons :</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Données de compte : nom, e-mail, mot de passe (haché, jamais stocké en clair), téléphone (facultatif), rôle (artiste ou studio).</li>
          <li>Données de profil (facultatives) : photo, biographie, ville, genre musical, liens vers vos réseaux (Instagram, Spotify, SoundCloud, YouTube, site web).</li>
          <li>Pour un studio : informations de la fiche établissement (adresse, équipement, tarifs, SIRET en cas de vérification).</li>
          <li>Contenus que vous déposez : morceaux audio, pochettes, textes, commentaires, messages, posts du forum.</li>
          <li>Données de réservation : studio, date, créneau, montant, statut, avis laissés après une session.</li>
          <li>Données techniques liées à la notification push, si vous l&apos;activez (jeton d&apos;abonnement du navigateur), gérées directement par votre navigateur sans prestataire tiers de suivi.</li>
        </ul>
        <p>
          Nous ne collectons aucune donnée de carte bancaire : les paiements sont traités
          directement par notre prestataire Stripe (voir section 5).
        </p>
      </Section>

      <Section title="3. Finalités et bases légales">
        <ul className="list-disc pl-5 space-y-1">
          <li>Création et gestion de votre compte, authentification — exécution du contrat (CGU).</li>
          <li>Mise en relation studios/artistes, gestion des réservations et de la facturation — exécution du contrat.</li>
          <li>Affichage des fiches publiques (artiste, studio, Onelib) que vous choisissez de rendre publiques — exécution du contrat / consentement selon le niveau de visibilité choisi.</li>
          <li>Notifications relatives à vos réservations et messages — exécution du contrat.</li>
          <li>Amélioration du service et sécurité (lutte contre la fraude) — intérêt légitime.</li>
          <li>Obligations comptables (facturation) — obligation légale.</li>
        </ul>
      </Section>

      <Section title="4. Destinataires des données">
        <p>
          Vos données ne sont jamais vendues. Elles sont accessibles par l&apos;équipe Studiolib
          dans la limite de ce qui est nécessaire au fonctionnement du service, et par les
          utilisateurs avec qui vous interagissez dans la limite de ce que vous rendez visible
          (ex. un studio voit les réservations faites chez lui, un collaborateur crédité sur
          Onelib voit l&apos;accord de répartition).
        </p>
      </Section>

      <Section title="5. Sous-traitants et prestataires">
        <p>Les traitements suivants sont, ou seront, confiés à des prestataires externes :</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Paiement : Stripe (traitement des paiements et reversement aux studios/artistes).</li>
          <li>E-mails transactionnels : <Pending>prestataire à confirmer (ex. Resend)</Pending>.</li>
          <li>Hébergement : <Pending>{LEGAL_ENTITY.hostName}</Pending>.</li>
        </ul>
        <p>
          Cette liste sera mise à jour au fil de l&apos;intégration effective de chaque
          prestataire ; tant qu&apos;un service n&apos;est pas encore actif, aucune donnée ne lui est
          transmise.
        </p>
      </Section>

      <Section title="6. Durée de conservation">
        <p>
          Vos données sont conservées le temps de l&apos;utilisation de votre compte. En cas de
          clôture, les données nécessaires au respect de nos obligations légales et
          comptables (notamment les factures) sont conservées pendant la durée légale
          applicable, les autres données étant supprimées ou anonymisées dans un délai
          raisonnable.
        </p>
      </Section>

      <Section title="7. Cookies">
        <p>
          Studiolib utilise un unique cookie strictement nécessaire au fonctionnement du
          service : un cookie de session, qui permet de vous garder connecté. Ce cookie est
          exempté de recueil du consentement au titre de la réglementation applicable (cookie
          strictement nécessaire à la fourniture du service demandé). Studiolib n&apos;utilise à
          ce jour aucun cookie publicitaire ni de mesure d&apos;audience tiers. Si cela devait
          évoluer, cette politique serait mise à jour et votre consentement recueilli le cas
          échéant.
        </p>
      </Section>

      <Section title="8. Vos droits">
        <p>
          Conformément au Règlement Général sur la Protection des Données (RGPD) et à la loi
          Informatique et Libertés, vous disposez d&apos;un droit d&apos;accès, de rectification,
          d&apos;effacement, de limitation, d&apos;opposition et de portabilité sur vos données.
          Plusieurs de ces actions sont directement disponibles depuis votre espace Réglages
          (modification du profil, changement de mot de passe). Pour toute autre demande,
          contactez-nous à <Pending>{LEGAL_ENTITY.email}</Pending>. Vous disposez également du
          droit d&apos;introduire une réclamation auprès de la CNIL (www.cnil.fr).
        </p>
      </Section>

      <Section title="9. Sécurité">
        <p>
          Votre mot de passe est haché avant stockage : nous n&apos;avons jamais accès à sa
          valeur en clair. Nous mettons en œuvre des mesures techniques et
          organisationnelles raisonnables pour protéger vos données contre l&apos;accès non
          autorisé, la perte ou la divulgation.
        </p>
      </Section>

      <Section title="10. Transferts hors Union européenne">
        <p>
          Nos prestataires (notamment Stripe) peuvent être amenés à traiter des données en
          dehors de l&apos;Union européenne, dans le cadre de garanties appropriées prévues par
          le RGPD (clauses contractuelles types ou décision d&apos;adéquation).
        </p>
      </Section>

      <Section title="11. Modification de cette politique">
        <p>
          Cette politique peut être amenée à évoluer, notamment lors de l&apos;intégration
          effective de nouveaux prestataires. La date de dernière mise à jour figure en haut
          de cette page.
        </p>
      </Section>
    </LegalPageLayout>
  );
}
