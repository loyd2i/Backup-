import LegalPageLayout, { Section, Pending } from './legal-page-layout';
import { LEGAL_ENTITY, LEGAL_LAST_UPDATED } from '@/lib/legal-config';

export default function MentionsLegalesPage() {
  return (
    <LegalPageLayout title="Mentions légales" updatedAt={LEGAL_LAST_UPDATED}>
      <Section title="Éditeur du site">
        <p>
          Le site Studiolib est édité par <Pending>{LEGAL_ENTITY.fullName}</Pending>, entreprise
          individuelle (auto-entrepreneur), immatriculée sous le numéro SIRET{' '}
          <Pending>{LEGAL_ENTITY.siret}</Pending>, dont le siège est situé{' '}
          <Pending>{LEGAL_ENTITY.address}</Pending>.
        </p>
        <p>{LEGAL_ENTITY.vatStatus}.</p>
        <p>
          Contact : <Pending>{LEGAL_ENTITY.email}</Pending>
          {LEGAL_ENTITY.phone && <> — <Pending>{LEGAL_ENTITY.phone}</Pending></>}
        </p>
      </Section>

      <Section title="Directeur de la publication">
        <p>
          <Pending>{LEGAL_ENTITY.fullName}</Pending>, en qualité d&apos;exploitant individuel de
          Studiolib.
        </p>
      </Section>

      <Section title="Hébergement">
        <p>
          Le site est hébergé par <Pending>{LEGAL_ENTITY.hostName}</Pending>,{' '}
          <Pending>{LEGAL_ENTITY.hostAddress}</Pending>.
        </p>
      </Section>

      <Section title="Propriété intellectuelle">
        <p>
          L&apos;ensemble des éléments techniques du site Studiolib (structure, interface,
          code, charte graphique, logo) est la propriété de l&apos;éditeur, sauf mention
          contraire. Toute reproduction non autorisée de ces éléments est susceptible de
          constituer une contrefaçon.
        </p>
        <p>
          Les morceaux, textes, pochettes et autres contenus mis en ligne par les
          utilisateurs (artistes, studios) restent leur propriété exclusive. En les
          publiant sur Studiolib, l&apos;utilisateur accorde à la plateforme une autorisation
          limitée d&apos;hébergement, d&apos;affichage et de diffusion strictement nécessaire au
          fonctionnement du service (lecture en ligne, pages publiques, génération d&apos;images
          de partage, QR codes), sans transfert de propriété ni cession de droits à des
          tiers. Voir les Conditions Générales d&apos;Utilisation pour le détail.
        </p>
      </Section>

      <Section title="Responsabilité">
        <p>
          Studiolib met en relation des studios d&apos;enregistrement indépendants et des
          artistes, et propose des outils de production, de collaboration à distance et de
          distribution. Studiolib n&apos;est ni le loueur, ni le prestataire des séances
          réalisées en studio physique : la relation contractuelle de prestation (location de
          salle, prestation d&apos;ingénierie du son) se noue directement entre l&apos;artiste et le
          studio. Studiolib fournit l&apos;outil de réservation, la mise en relation et, le cas
          échéant, l&apos;encaissement pour le compte du studio.
        </p>
      </Section>

      <Section title="Données personnelles">
        <p>
          Le traitement des données personnelles des utilisateurs est détaillé dans la{' '}
          <a href="/confidentialite" className="text-[#818cf8] hover:underline">
            Politique de confidentialité
          </a>.
        </p>
      </Section>

      <Section title="Médiation de la consommation">
        <p>
          Conformément à l&apos;article L. 616-1 du Code de la consommation, tout consommateur a
          le droit de recourir gratuitement à un médiateur de la consommation en vue de la
          résolution amiable d&apos;un litige l&apos;opposant à un professionnel.{' '}
          <Pending>Médiateur à désigner avant mise en ligne.</Pending>
        </p>
      </Section>
    </LegalPageLayout>
  );
}
