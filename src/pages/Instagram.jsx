import PageHeader from "../components/PageHeader.jsx";

export default function Instagram({ page }) {
  return <PageHeader icon={page.icon} title={page.label} subtitle={page.subtitle} />;
}
