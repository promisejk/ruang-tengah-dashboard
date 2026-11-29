import PageHeader from "../components/PageHeader.jsx";
import Card from "../components/Card.jsx";
import EmptyState from "../components/EmptyState.jsx";

// Pages planned for later phases: real header, proper empty state.
export default function PlaceholderPage({ page }) {
  return (
    <>
      <PageHeader icon={page.icon} title={page.label} subtitle={page.subtitle} />
      <Card>
        <EmptyState icon={page.icon} title={page.empty.title} hint={page.empty.hint} />
      </Card>
    </>
  );
}
