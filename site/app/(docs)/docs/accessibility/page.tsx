import Link from "next/link";
import { DocPageShell } from "@/app/components/doc-page-shell";
import { Bullets, C, docLinkClass, GuideHeader, GuideSection, P } from "@/app/components/doc-guide";
import { getDocNav } from "@/app/utils/doc-nav";

export default function AccessibilityPage() {
  const { previousHref, nextHref } = getDocNav("/docs/accessibility");

  return (
    <DocPageShell>
      <GuideHeader
        title="Accessibility"
        description="Keyboard support, focus handling and reduced motion."
        previousHref={previousHref}
        nextHref={nextHref}
      >
        <P>Keyboard support, focus handling, labels and reduced motion.</P>
      </GuideHeader>

      <GuideSection id="principles" title="Principles">
        <Bullets>
          <li>
            Built on Mantine – buttons are buttons, inputs are inputs, menus and dialogs come from Mantine, so focus,
            keyboard and roles work out of the box.
          </li>
          <li>
            Visible focus rings for keyboard users only, via <C>:focus-visible</C> – see{" "}
            <Link href="/design-system/focus" className={docLinkClass}>
              Focus
            </Link>
            .
          </li>
          <li>
            Icon-only buttons ship with an <C>aria-label</C>, and most components take every word of
            their interface through a <C>labels</C> prop, so a translated app is translated for
            screen readers too. SubagentTool, ActionRow and the empty TodoTool placeholder still
            have fixed English text.
          </li>
          <li>
            The transcript is a <C>role=&quot;log&quot;</C>; status changes – a finished run, a copied message, a
            picked model – are announced politely through <C>aria-live</C> regions and <C>role=&quot;status&quot;</C>.
          </li>
          <li>
            Running, failed and done come with a label or an icon next to the color. One exception:
            the severity dot of a ContextBreakdown suggestion is color only, so state the urgency in
            its title.
          </li>
          <li>
            Folded content is <C>inert</C> while it is closed, so it can&apos;t be focused or read until it opens.
          </li>
        </Bullets>
      </GuideSection>

      <GuideSection id="keyboard" title="Keyboard">
        <P>
          Each component page lists its keyboard interactions. As a rule, Tab moves focus, Enter and Space activate,
          arrows move through menus and lists, and Escape closes or clears. In the composer, Enter sends and
          Shift+Enter starts a new line; Enter never sends while an input method is still composing a word.
        </P>
      </GuideSection>

      <GuideSection id="contrast" title="Contrast">
        <P>
          Every accent the theme customizer offers is checked by a test in both color schemes: text on the fill and
          on its hover at least 4.5:1, tinted text on the background at least 4.5:1, and the fill against the
          background at least 3:1. Pick your own primary color with the same thresholds in mind.
        </P>
      </GuideSection>

      <GuideSection id="reduced-motion" title="Reduced motion">
        <P>
          Inside <C>AiKitProvider</C>, <C>prefers-reduced-motion</C> makes Mantine transitions –
          modals, collapsing sections, segmented indicators, menus and popovers – instant, and stops
          the kit&apos;s own appear, shimmer and glow animations without losing any change of state.
          Outside the provider, Mantine transitions follow your own theme&apos;s{" "}
          <C>respectReducedMotion</C>.
        </P>
        <P>
          Not covered yet: the spinners of BashTool and PlanTool, Mantine&apos;s Loader, 150ms chevron
          turns in disclosures and a few hover fades. Each component&apos;s Motion section says what
          keeps moving. See also{" "}
          <Link href="/design-system/motion" className={docLinkClass}>
            Motion
          </Link>
          .
        </P>
      </GuideSection>
    </DocPageShell>
  );
}
