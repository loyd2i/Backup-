import LegalPageLayout, { Section, Pending } from './legal-page-layout';
import { LEGAL_ENTITY, LEGAL_LAST_UPDATED } from '@/lib/legal-config';

export default function CguPage() {
  return (
    <LegalPageLayout title="Conditions Générales d'Utilisation" updatedAt={LEGAL_LAST_UPDATED}>
      <Section title="1. Objet">
        <p>
          Les présentes Conditions Générales d&apos;Utilisation (CGU) régissent l&apos;accès et
          l&apos;usage du site et de l&apos;application Studiolib, édités par{' '}
          <Pending>{LEGAL_ENTITY.fullName}</Pending> (voir Mentions légales). Studiolib est une
          plateforme indépendante mettant en relation des studios d&apos;enregistrement et des
          artistes, et proposant des outils de réservation, de collaboration à distance
          (E-Studio), de gestion de créations musicales, de distribution (Onelib) et une
          marketplace entre utilisateurs. L&apos;inscription ou l&apos;utilisation du site vaut
          acceptation sans réserve des présentes CGU.
        </p>
      </Section>

      <Section title="2. Inscription et compte">
        <p>
          L&apos;inscription est ouverte à toute personne physique majeure ou personne morale
          (studio) disposant de la capacité juridique de contracter. L&apos;utilisateur s&apos;engage à
          fournir des informations exactes et à maintenir son mot de passe confidentiel : il
          est seul responsable de toute activité réalisée depuis son compte, sauf usage
          frauduleux signalé sans délai à Studiolib.
        </p>
        <p>
          Studiolib distingue deux types de comptes aux fonctionnalités différentes : compte
          « artiste » et compte « studio » (propriétaire d&apos;un ou plusieurs studios
          référencés sur la plateforme).
        </p>
      </Section>

      <Section title="3. Réservations studio et E-Studio">
        <p>
          La réservation d&apos;un créneau (en présentiel ou à distance via E-Studio) constitue un
          engagement entre l&apos;artiste et le studio concerné. Studiolib met à disposition
          l&apos;outil de réservation, le calendrier de disponibilités et, le cas échéant,
          l&apos;encaissement pour le compte du studio, sans être partie à la prestation
          elle-même (voir Mentions légales, Responsabilité). Les conditions d&apos;annulation et
          de remboursement applicables sont détaillées dans les Conditions Générales de Vente.
        </p>
      </Section>

      <Section title="4. Créations, contenus et licences">
        <p>
          Les morceaux, textes et fichiers déposés dans l&apos;espace « Créations » restent la
          propriété exclusive de leur auteur. L&apos;utilisateur choisit leur niveau de
          visibilité (privé, accessible par lien, ou public) et peut le modifier ou supprimer
          son contenu à tout moment, sous réserve des engagements déjà pris (par exemple une
          répartition de royalties verrouillée au moment d&apos;une demande de distribution, voir
          ci-dessous).
        </p>
        <p>
          L&apos;utilisateur garantit disposer de tous les droits nécessaires sur les contenus
          qu&apos;il publie (y compris lorsqu&apos;il crédite des collaborateurs) et s&apos;engage à ne
          déposer aucun contenu portant atteinte aux droits d&apos;un tiers, à la loi, ou à
          l&apos;ordre public.
        </p>
      </Section>

      <Section title="5. Onelib (distribution et crédits)">
        <p>
          Onelib permet de créer une fiche publique (« smart link ») pour un morceau ou un
          album, de créditer les collaborateurs avec une répartition en pourcentage, et de
          demander une distribution vers les plateformes de streaming moyennant le forfait
          indiqué au moment de la demande. Cette demande est traitée manuellement par
          l&apos;équipe Studiolib : elle ne constitue pas une mise en ligne immédiate ni
          automatique.
        </p>
        <p>
          La répartition des crédits et pourcentages saisie par l&apos;utilisateur est verrouillée
          au moment de la demande de distribution et ne peut plus être modifiée ensuite, afin
          de garantir que l&apos;accord affiché publiquement corresponde à celui formalisé entre
          les contributeurs. Studiolib ne vérifie pas l&apos;exactitude des accords de répartition
          entre contributeurs : l&apos;utilisateur qui crédite des collaborateurs est seul
          responsable de l&apos;exactitude et du consentement de ces derniers.
        </p>
      </Section>

      <Section title="6. Marketplace">
        <p>
          La marketplace permet à un utilisateur de proposer à la vente des sample packs ou
          instrumentales dont il détient les droits, et à un autre utilisateur de les acheter
          contre un accès permanent au fichier. Studiolib prélève une commission sur chaque
          vente, précisée dans les Conditions Générales de Vente. Le vendeur garantit disposer
          des droits nécessaires sur les éléments vendus.
        </p>
      </Section>

      <Section title="7. Points fidélité">
        <p>
          Les points affichés sur le profil de l&apos;utilisateur sont un habillage ludique sans
          valeur monétaire, calculés sur la base des frais de service déjà réglés par
          l&apos;utilisateur. Ils ne sont ni échangeables entre utilisateurs, ni convertibles en
          argent par un tiers, ni remboursables.
        </p>
      </Section>

      <Section title="8. Parrainage">
        <p>
          Un studio peut afficher librement sur sa fiche publique une offre de parrainage de
          son choix (par exemple une réduction pour un filleul actif). Studiolib ne garantit
          ni ne finance aucune récompense de parrainage : chaque studio est seul responsable
          d&apos;honorer l&apos;offre qu&apos;il a lui-même affichée.
        </p>
      </Section>

      <Section title="9. Forum">
        <p>
          Le forum est un espace d&apos;échange communautaire entre utilisateurs. Chacun reste
          responsable des propos qu&apos;il y tient. Studiolib se réserve le droit de modérer,
          modifier ou supprimer tout contenu contraire aux présentes CGU ou à la loi, et de
          suspendre un compte en cas de manquement répété.
        </p>
      </Section>

      <Section title="10. Suspension et résiliation">
        <p>
          Studiolib peut suspendre ou résilier un compte en cas de manquement grave ou répété
          aux présentes CGU (fraude, contenu illicite, usurpation d&apos;identité, non-respect
          des engagements de réservation), après notification lorsque les circonstances le
          permettent. L&apos;utilisateur peut à tout moment demander la clôture de son compte.
        </p>
      </Section>

      <Section title="11. Limitation de responsabilité">
        <p>
          Studiolib met en œuvre des moyens raisonnables pour assurer la disponibilité et la
          sécurité du service, sans garantie de résultat. Studiolib ne saurait être tenu
          responsable des dommages résultant d&apos;une interruption de service, d&apos;une
          indisponibilité temporaire, ou d&apos;un usage non conforme du service par
          l&apos;utilisateur ou un tiers.
        </p>
      </Section>

      <Section title="12. Modification des CGU">
        <p>
          Studiolib peut modifier les présentes CGU à tout moment ; la version applicable est
          celle en vigueur au moment de l&apos;utilisation du site. Les utilisateurs seront
          informés de toute modification substantielle.
        </p>
      </Section>

      <Section title="13. Droit applicable et litiges">
        <p>
          Les présentes CGU sont soumises au droit français. En cas de litige, et après
          tentative de résolution amiable (voir Mentions légales, Médiation), les tribunaux
          français compétents seront seuls saisis.
        </p>
      </Section>
    </LegalPageLayout>
  );
}
