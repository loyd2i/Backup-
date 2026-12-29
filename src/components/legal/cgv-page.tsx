import LegalPageLayout, { Section } from './legal-page-layout';
import { LEGAL_ENTITY, LEGAL_LAST_UPDATED } from '@/lib/legal-config';

export default function CgvPage() {
  return (
    <LegalPageLayout title="Conditions Générales de Vente" updatedAt={LEGAL_LAST_UPDATED}>
      <Section title="1. Champ d'application">
        <p>
          Les présentes Conditions Générales de Vente (CGV) s&apos;appliquent à toute
          transaction payante réalisée sur Studiolib : réservation de session studio
          (présentielle ou E-Studio), achat de jetons ou d&apos;abonnement de normalisation
          audio, demande de distribution Onelib, abonnement studio, et achat d&apos;un article
          sur la marketplace. Elles complètent les Conditions Générales d&apos;Utilisation.
        </p>
      </Section>

      <Section title="2. Paiement">
        <p>
          Les paiements sont traités par notre prestataire de paiement, Stripe, qui assure la
          collecte sécurisée des fonds et leur reversement aux studios et artistes concernés.
          Studiolib ne stocke aucune donnée de carte bancaire. Une réservation peut donner
          lieu à une pré-autorisation bancaire (empreinte, sans débit immédiat) jusqu&apos;à la
          réalisation de la session, moment où elle est débitée.
        </p>
      </Section>

      <Section title="3. Réservations studio et E-Studio">
        <ul className="list-disc pl-5 space-y-1">
          <li>Commission plateforme : 3 % du montant de la réservation, prélevée côté studio.</li>
          <li>Frais de service artiste : inférieurs à 5 % du montant de la réservation, prélevés en complément du tarif studio.</li>
          <li>Les tarifs horaires sont fixés librement par chaque studio et affichés avant réservation.</li>
        </ul>
        <p className="font-medium text-white mt-3">Politique d&apos;annulation</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Annulation par l&apos;artiste jusqu&apos;à 12h avant la session : possible, frais de service intégralement remboursés.</li>
          <li>Annulation par l&apos;artiste moins de 12h avant la session : l&apos;annulation n&apos;est plus possible depuis l&apos;application (le studio ne peut plus redistribuer le créneau) — contacter directement le studio en cas d&apos;imprévu.</li>
          <li>Annulation par le studio : frais de service systématiquement remboursés à l&apos;artiste, quel que soit le délai.</li>
        </ul>
        <p>
          Une réservation réglée au moyen d&apos;un pack d&apos;heures prépayées ne fait l&apos;objet
          d&apos;aucune nouvelle pré-autorisation ; en cas d&apos;annulation dans les conditions
          ci-dessus, les heures correspondantes sont recréditées sur le pack.
        </p>
      </Section>

      <Section title="4. Abonnement studio">
        <p>
          L&apos;abonnement studio est proposé au tarif de 15 €/mois, avec engagement annuel.
          Il s&apos;ajoute à la commission plateforme décrite ci-dessus et ne la remplace pas.
        </p>
      </Section>

      <Section title="5. Normalisation audio (jetons)">
        <ul className="list-disc pl-5 space-y-1">
          <li>3 jetons offerts à l&apos;inscription, cumulables, sans expiration.</li>
          <li>Jeton à l&apos;unité : 2 € pièce.</li>
          <li>Abonnement Artiste : 10 €/mois, 10 jetons/mois (cumulables si non utilisés).</li>
          <li>Abonnement Label : 39 €/mois, normalisations illimitées.</li>
        </ul>
      </Section>

      <Section title="6. Distribution Onelib">
        <p>
          La demande de distribution d&apos;une sortie (single, album, playlist) vers les
          plateformes de streaming est facturée au forfait fixe en vigueur au moment de la
          demande (de l&apos;ordre de 50 € par sortie). Ce forfait couvre le traitement manuel de
          la demande par l&apos;équipe Studiolib ; il est dû au moment de la demande et n&apos;est pas
          remboursable une fois le traitement engagé, y compris en cas d&apos;annulation
          ultérieure par l&apos;artiste.
        </p>
      </Section>

      <Section title="7. Marketplace">
        <p>
          Studiolib prélève une commission d&apos;environ 4 % sur chaque vente réalisée entre
          utilisateurs via la marketplace. L&apos;achat d&apos;un article (sample pack, instrumentale)
          donne un accès permanent au fichier à l&apos;acheteur ; il s&apos;agit d&apos;un contenu
          numérique fourni immédiatement après paiement.
        </p>
      </Section>

      <Section title="8. Droit de rétractation">
        <p>
          Conformément à l&apos;article L. 221-28 du Code de la consommation, le droit de
          rétractation ne peut être exercé pour les contrats de prestation de services
          pleinement exécutés avant la fin du délai de rétractation avec l&apos;accord du
          consommateur, ni pour la fourniture d&apos;un contenu numérique non fourni sur un
          support matériel dont l&apos;exécution a commencé après accord exprès du consommateur
          et renoncement à son droit de rétractation. En conséquence : une session studio
          réalisée à la date convenue, ainsi qu&apos;un service immédiatement rendu (jeton de
          normalisation consommé, traitement de distribution engagé, fichier marketplace
          téléchargé), ne peuvent plus faire l&apos;objet d&apos;une rétractation une fois exécutés.
          En dehors de ces cas, et pour toute réservation non encore honorée, les conditions
          d&apos;annulation applicables sont celles de la section 3 ci-dessus.
        </p>
      </Section>

      <Section title="9. Facturation">
        <p>
          Une facture est émise pour chaque session de studio réalisée, avec une numérotation
          séquentielle sans rupture conforme aux obligations légales. Elle est consultable
          depuis l&apos;espace du studio et de l&apos;artiste concernés.
        </p>
      </Section>

      <Section title="10. Réclamation">
        <p>
          Toute réclamation relative à une transaction peut être adressée à{' '}
          {LEGAL_ENTITY.email}. Pour un litige portant sur une session en
          studio physique, Studiolib peut fournir l&apos;horodatage exact de la réservation à
          titre de preuve ; voir aussi le mécanisme de signalement disponible après chaque
          session.
        </p>
      </Section>

      <Section title="11. Droit applicable">
        <p>
          Les présentes CGV sont soumises au droit français, dans les mêmes conditions que les
          Conditions Générales d&apos;Utilisation.
        </p>
      </Section>
    </LegalPageLayout>
  );
}
